import crypto from 'node:crypto';
import { pool, withTransaction } from '../config/db.js';
import { AppError } from '../middlewares/errorHandler.js';
import { ROLES, hashPassword } from '../utils/authTokens.js';

export const AdminCrmModel = {
  async getDashboardAnalytics() {
    const [[leadCounts]] = await pool.query(`
      SELECT
        COUNT(*) AS totalLeads,
        SUM(status = 'new') AS newEnquiries,
        SUM(status = 'contacted') AS contactedLeads,
        SUM(status = 'qualified') AS qualifiedLeads,
        SUM(status = 'converted') AS convertedLeads
      FROM leads
      WHERE deleted_at IS NULL
    `);

    const [[studentCount]] = await pool.query(`
      SELECT COUNT(*) AS registeredStudents
      FROM student_profiles
      WHERE deleted_at IS NULL
    `);

    const [[appCounts]] = await pool.query(`
      SELECT
        COUNT(*) AS totalApplications,
        SUM(current_status NOT IN ('enrolled', 'rejected', 'withdrawn')) AS activeApplications,
        SUM(current_status IN ('enrolled', 'visa_approved')) AS completedApplications
      FROM student_applications
      WHERE deleted_at IS NULL
    `);

    const [[docCounts]] = await pool.query(`
      SELECT COUNT(*) AS pendingDocuments
      FROM application_documents
      WHERE deleted_at IS NULL AND verification_status IN ('pending', 'under_review', 'reupload_required')
    `);

    const [[apptCounts]] = await pool.query(`
      SELECT COUNT(*) AS upcomingAppointments
      FROM appointments
      WHERE scheduled_start >= NOW() AND status IN ('scheduled', 'rescheduled')
    `);

    const [[paymentSums]] = await pool.query(`
      SELECT
        COALESCE(SUM(CASE WHEN status = 'captured' THEN amount ELSE 0 END), 0) AS totalPayments,
        COALESCE((SELECT SUM(total_amount) FROM orders WHERE order_status = 'pending' AND deleted_at IS NULL), 0) AS pendingPayments,
        COALESCE((SELECT SUM(amount) FROM refunds WHERE status = 'processed'), 0) AS totalRefunds
      FROM payments
    `);

    const [monthlyEnquiryTrends] = await pool.query(`
      SELECT DATE_FORMAT(created_at, '%Y-%m') AS month, COUNT(*) AS count
      FROM leads
      WHERE deleted_at IS NULL
      GROUP BY DATE_FORMAT(created_at, '%Y-%m')
      ORDER BY month DESC
      LIMIT 12
    `);

    const [counsellorPerformance] = await pool.query(`
      SELECT u.id, u.full_name, u.email,
        (SELECT COUNT(*) FROM leads l WHERE l.assigned_staff_id = u.id AND l.deleted_at IS NULL) AS assignedLeads,
        (SELECT COUNT(*) FROM leads l WHERE l.assigned_staff_id = u.id AND l.status = 'converted' AND l.deleted_at IS NULL) AS convertedLeads,
        (SELECT COUNT(*) FROM student_applications sa WHERE sa.assigned_counsellor_id = u.id AND sa.deleted_at IS NULL) AS assignedApplications
      FROM users u
      INNER JOIN user_roles ur ON ur.user_id = u.id
      INNER JOIN roles r ON r.id = ur.role_id
      WHERE u.deleted_at IS NULL AND r.slug IN ('COUNSELLOR', 'APPLICATION_MANAGER', 'ADMIN')
      GROUP BY u.id
      ORDER BY assignedLeads DESC
    `);

    const totalApps = Number(appCounts.totalApplications || 0);
    const completedApps = Number(appCounts.completedApplications || 0);
    const applicationConversionRate =
      totalApps > 0 ? Number(((completedApps / totalApps) * 100).toFixed(2)) : 0;

    return {
      totalLeads: Number(leadCounts.totalLeads || 0),
      newEnquiries: Number(leadCounts.newEnquiries || 0),
      contactedLeads: Number(leadCounts.contactedLeads || 0),
      qualifiedLeads: Number(leadCounts.qualifiedLeads || 0),
      convertedLeads: Number(leadCounts.convertedLeads || 0),
      registeredStudents: Number(studentCount.registeredStudents || 0),
      activeApplications: Number(appCounts.activeApplications || 0),
      completedApplications: completedApps,
      pendingDocuments: Number(docCounts.pendingDocuments || 0),
      upcomingAppointments: Number(apptCounts.upcomingAppointments || 0),
      totalPayments: Number(paymentSums.totalPayments || 0),
      pendingPayments: Number(paymentSums.pendingPayments || 0),
      refunds: Number(paymentSums.totalRefunds || 0),
      applicationConversionRate,
      monthlyEnquiryTrends,
      counsellorPerformance
    };
  },

  async listLeads({ status, q } = {}) {
    const conditions = ['l.deleted_at IS NULL'];
    const params = [];
    if (status) {
      conditions.push('l.status = ?');
      params.push(status);
    }
    if (q) {
      conditions.push('(l.full_name LIKE ? OR l.email LIKE ? OR l.phone LIKE ?)');
      params.push(`%${q}%`, `%${q}%`, `%${q}%`);
    }

    const [rows] = await pool.query(
      `SELECT l.*, ls.name AS source_name, staff.full_name AS assigned_staff_name
       FROM leads l
       LEFT JOIN lead_sources ls ON ls.id = l.source_id
       LEFT JOIN users staff ON staff.id = l.assigned_staff_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY l.created_at DESC
       LIMIT 100`,
      params
    );
    return rows;
  },

  async getLeadDetail(leadId) {
    const [rows] = await pool.query(
      `SELECT l.*, ls.name AS source_name, staff.full_name AS assigned_staff_name
       FROM leads l
       LEFT JOIN lead_sources ls ON ls.id = l.source_id
       LEFT JOIN users staff ON staff.id = l.assigned_staff_id
       WHERE l.id = ? AND l.deleted_at IS NULL
       LIMIT 1`,
      [leadId]
    );
    if (!rows[0]) return null;

    const [activities] = await pool.query(
      `SELECT la.*, u.full_name AS actor_name
       FROM lead_activities la
       LEFT JOIN users u ON u.id = la.actor_user_id
       WHERE la.lead_id = ?
       ORDER BY la.created_at DESC`,
      [leadId]
    );
    const [followUps] = await pool.query(
      `SELECT fu.*, u.full_name AS assigned_to_name
       FROM follow_ups fu
       INNER JOIN users u ON u.id = fu.assigned_to_user_id
       WHERE fu.lead_id = ?
       ORDER BY fu.due_at ASC`,
      [leadId]
    );

    return { ...rows[0], activities, followUps };
  },

  async updateLead({ leadId, actorUserId, status, priority, assignedStaffId }) {
    return withTransaction(async (connection) => {
      const [rows] = await connection.query(
        `SELECT id, status, assigned_staff_id FROM leads WHERE id = ? AND deleted_at IS NULL LIMIT 1`,
        [leadId]
      );
      const current = rows[0];
      if (!current) throw new AppError('Lead not found', 404);

      await connection.query(
        `UPDATE leads SET
          status = COALESCE(?, status),
          priority = COALESCE(?, priority),
          assigned_staff_id = COALESCE(?, assigned_staff_id)
         WHERE id = ?`,
        [status ?? null, priority ?? null, assignedStaffId ?? null, leadId]
      );

      if (status && status !== current.status) {
        await connection.query(
          `INSERT INTO lead_activities (lead_id, actor_user_id, activity_type, summary)
           VALUES (?, ?, 'status_change', ?)`,
          [leadId, actorUserId, `Status changed from ${current.status} to ${status}`]
        );
      }

      if (assignedStaffId && assignedStaffId !== current.assigned_staff_id) {
        await connection.query(
          `INSERT INTO staff_assignments (staff_user_id, lead_id, assignment_role, assigned_by_user_id)
           VALUES (?, ?, 'primary_counsellor', ?)`,
          [assignedStaffId, leadId, actorUserId]
        );
      }
    });
  },

  async addLeadActivity({ leadId, actorUserId, activityType, summary }) {
    await pool.query(
      `INSERT INTO lead_activities (lead_id, actor_user_id, activity_type, summary)
       VALUES (?, ?, ?, ?)`,
      [leadId, actorUserId, activityType, summary]
    );
  },

  async addFollowUp({ leadId, assignedToUserId, dueAt, channel, notes }) {
    const [res] = await pool.query(
      `INSERT INTO follow_ups (lead_id, assigned_to_user_id, due_at, channel, notes)
       VALUES (?, ?, ?, ?, ?)`,
      [leadId, assignedToUserId, new Date(dueAt), channel || 'call', notes || null]
    );
    return res.insertId;
  },

  async convertLeadToStudent({ leadId, actorUserId }) {
    return withTransaction(async (connection) => {
      const [leadRows] = await connection.query(
        `SELECT * FROM leads WHERE id = ? AND deleted_at IS NULL FOR UPDATE`,
        [leadId]
      );
      const lead = leadRows[0];
      if (!lead) throw new AppError('Lead not found', 404);
      if (lead.converted_user_id) throw new AppError('Lead already converted to student', 400);

      const [existingUser] = await connection.query(
        `SELECT id FROM users WHERE email = ? AND deleted_at IS NULL LIMIT 1`,
        [lead.email]
      );

      let userId = existingUser[0]?.id;
      if (!userId) {
        const tempPasswordHash = await hashPassword(crypto.randomBytes(12).toString('hex'));
        const [userRes] = await connection.query(
          `INSERT INTO users (uuid, full_name, email, phone, password_hash, status, is_email_verified)
           VALUES (?, ?, ?, ?, ?, 'active', TRUE)`,
          [crypto.randomUUID(), lead.full_name, lead.email, lead.phone, tempPasswordHash]
        );
        userId = userRes.insertId;

        const [roleRows] = await connection.query(`SELECT id FROM roles WHERE slug = ? LIMIT 1`, [
          ROLES.STUDENT
        ]);
        if (roleRows[0]) {
          await connection.query(
            `INSERT INTO user_roles (user_id, role_id, assigned_by) VALUES (?, ?, ?)`,
            [userId, roleRows[0].id, actorUserId]
          );
        }

        const studentCode = `BLQ-${String(userId).padStart(6, '0')}`;
        await connection.query(
          `INSERT INTO student_profiles (user_id, student_code, current_city, current_state)
           VALUES (?, ?, ?, ?)`,
          [userId, studentCode, lead.city || null, lead.state || null]
        );
      }

      await connection.query(
        `UPDATE leads SET status = 'converted', converted_user_id = ? WHERE id = ?`,
        [userId, leadId]
      );
      await connection.query(
        `INSERT INTO lead_activities (lead_id, actor_user_id, activity_type, summary)
         VALUES (?, ?, 'status_change', 'Lead converted to student account')`,
        [leadId, actorUserId]
      );

      return { userId };
    });
  },

  async listApplications() {
    const [rows] = await pool.query(
      `SELECT sa.id, sa.application_number, sa.current_status, sa.submission_date, sa.created_at,
              u.full_name AS student_name, u.email AS student_email,
              uni.name AS university_name, co.title AS course_title,
              mgr.full_name AS assigned_counsellor_name
       FROM student_applications sa
       INNER JOIN student_profiles sp ON sp.id = sa.student_id
       INNER JOIN users u ON u.id = sp.user_id
       INNER JOIN universities uni ON uni.id = sa.university_id
       INNER JOIN courses co ON co.id = sa.course_id
       LEFT JOIN users mgr ON mgr.id = sa.assigned_counsellor_id
       WHERE sa.deleted_at IS NULL
       ORDER BY sa.updated_at DESC
       LIMIT 100`
    );
    return rows;
  },

  async updateApplicationStatus({ applicationId, actorUserId, newStatus, remarks }) {
    return withTransaction(async (connection) => {
      const [rows] = await connection.query(
        `SELECT id, current_status FROM student_applications WHERE id = ? AND deleted_at IS NULL LIMIT 1`,
        [applicationId]
      );
      const appRow = rows[0];
      if (!appRow) throw new AppError('Application not found', 404);

      await connection.query(`UPDATE student_applications SET current_status = ? WHERE id = ?`, [
        newStatus,
        applicationId
      ]);
      await connection.query(
        `INSERT INTO application_status_history (application_id, previous_status, new_status, changed_by_user_id, remarks)
         VALUES (?, ?, ?, ?, ?)`,
        [applicationId, appRow.current_status, newStatus, actorUserId, remarks || null]
      );
    });
  },

  async assignApplicationManager({ applicationId, managerUserId }) {
    const [res] = await pool.query(
      `UPDATE student_applications SET assigned_counsellor_id = ? WHERE id = ? AND deleted_at IS NULL`,
      [managerUserId, applicationId]
    );
    return res.affectedRows > 0;
  },

  async listDocuments() {
    const [rows] = await pool.query(
      `SELECT d.id, d.document_type, d.file_name, d.verification_status, d.created_at,
              u.full_name AS student_name, u.email AS student_email,
              sa.application_number
       FROM application_documents d
       INNER JOIN student_profiles sp ON sp.id = d.student_id
       INNER JOIN users u ON u.id = sp.user_id
       LEFT JOIN student_applications sa ON sa.id = d.application_id
       WHERE d.deleted_at IS NULL
       ORDER BY d.created_at DESC
       LIMIT 100`
    );
    return rows;
  },

  async reviewDocument({ documentId, reviewerUserId, decision, comments }) {
    return withTransaction(async (connection) => {
      const [rows] = await connection.query(
        `SELECT id, verification_status FROM application_documents WHERE id = ? AND deleted_at IS NULL LIMIT 1`,
        [documentId]
      );
      const doc = rows[0];
      if (!doc) throw new AppError('Document not found', 404);

      const newStatus = decision === 'comment_only' ? doc.verification_status : decision;
      await connection.query(
        `UPDATE application_documents SET verification_status = ? WHERE id = ?`,
        [newStatus, documentId]
      );
      await connection.query(
        `INSERT INTO document_reviews (document_id, reviewer_user_id, previous_status, decision, comments)
         VALUES (?, ?, ?, ?, ?)`,
        [documentId, reviewerUserId, doc.verification_status, decision, comments || null]
      );
    });
  },

  async listStudents() {
    const [rows] = await pool.query(
      `SELECT sp.id, sp.student_code, sp.current_city, sp.current_state, sp.profile_completion_pct,
              u.id AS user_id, u.full_name, u.email, u.phone, u.status, u.created_at
       FROM student_profiles sp
       INNER JOIN users u ON u.id = sp.user_id
       WHERE sp.deleted_at IS NULL AND u.deleted_at IS NULL
       ORDER BY sp.created_at DESC
       LIMIT 100`
    );
    return rows;
  },

  async listAppointments() {
    const [rows] = await pool.query(
      `SELECT a.*, c.full_name AS counsellor_name
       FROM appointments a
       LEFT JOIN users c ON c.id = a.counsellor_user_id
       ORDER BY a.scheduled_start DESC
       LIMIT 100`
    );
    return rows;
  },

  async listPayments() {
    const [rows] = await pool.query(
      `SELECT p.*, o.order_number, u.full_name, u.email
       FROM payments p
       INNER JOIN orders o ON o.id = p.order_id
       INNER JOIN users u ON u.id = p.user_id
       ORDER BY p.created_at DESC
       LIMIT 100`
    );
    return rows;
  },

  async listRefunds() {
    const [rows] = await pool.query(
      `SELECT r.*, o.order_number
       FROM refunds r
       INNER JOIN orders o ON o.id = r.order_id
       ORDER BY r.created_at DESC
       LIMIT 100`
    );
    return rows;
  },

  async listCoupons() {
    const [rows] = await pool.query(`SELECT * FROM coupons ORDER BY id DESC`);
    return rows;
  },

  async createCoupon(data) {
    const [res] = await pool.query(
      `INSERT INTO coupons (code, description, discount_type, discount_value, max_discount_amount, min_order_amount, usage_limit, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.code.toUpperCase(),
        data.description || null,
        data.discount_type,
        data.discount_value,
        data.max_discount_amount ?? null,
        data.min_order_amount ?? 0,
        data.usage_limit ?? null,
        data.is_active ?? true
      ]
    );
    const [rows] = await pool.query(`SELECT * FROM coupons WHERE id = ?`, [res.insertId]);
    return rows[0];
  },

  async listPermissionsAndRoles() {
    const [roles] = await pool.query(
      `SELECT id, name, slug, description FROM roles ORDER BY id ASC`
    );
    const [permissions] = await pool.query(
      `SELECT id, name, slug, module FROM permissions ORDER BY module, id ASC`
    );
    const [rolePerms] = await pool.query(`SELECT role_id, permission_id FROM role_permissions`);
    return { roles, permissions, rolePermissions: rolePerms };
  },

  async updateRolePermissions(roleId, permissionIds) {
    return withTransaction(async (connection) => {
      await connection.query(`DELETE FROM role_permissions WHERE role_id = ?`, [roleId]);
      for (const permId of permissionIds) {
        await connection.query(
          `INSERT INTO role_permissions (role_id, permission_id) VALUES (?, ?)`,
          [roleId, permId]
        );
      }
    });
  },

  async listSettings() {
    const [rows] = await pool.query(
      `SELECT * FROM admin_settings ORDER BY setting_group, setting_key`
    );
    return rows;
  },

  async upsertSetting({ key, value, group, isPublic, updatedByUserId }) {
    await pool.query(
      `INSERT INTO admin_settings (setting_key, setting_value, setting_group, is_public, updated_by_user_id)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), updated_by_user_id = VALUES(updated_by_user_id)`,
      [key, value, group || 'general', isPublic ?? false, updatedByUserId]
    );
  },

  async listAuditLogs() {
    const [rows] = await pool.query(
      `SELECT al.*, u.full_name AS actor_name, u.email AS actor_email
       FROM audit_logs al
       LEFT JOIN users u ON u.id = al.actor_user_id
       ORDER BY al.created_at DESC
       LIMIT 100`
    );
    return rows;
  }
};
