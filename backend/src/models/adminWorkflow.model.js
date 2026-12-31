import { pool, withTransaction } from '../config/db.js';
import { AppError } from '../middlewares/errorHandler.js';

export const AdminWorkflowModel = {
  async listWorkflowStages() {
    const [rows] = await pool.query(
      `SELECT * FROM application_workflow_stages ORDER BY display_order ASC, id ASC`
    );
    return rows;
  },

  async createWorkflowStage(data) {
    const [res] = await pool.query(
      `INSERT INTO application_workflow_stages (
        code, label, description, display_order, requires_staff_submission_confirmation, is_terminal, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        data.code.toUpperCase(),
        data.label,
        data.description || null,
        data.display_order ?? 0,
        Boolean(data.requires_staff_submission_confirmation),
        Boolean(data.is_terminal),
        data.is_active ?? true
      ]
    );
    const [rows] = await pool.query(`SELECT * FROM application_workflow_stages WHERE id = ?`, [
      res.insertId
    ]);
    return rows[0];
  },

  async updateWorkflowStage(id, data) {
    await pool.query(
      `UPDATE application_workflow_stages SET
        label = COALESCE(?, label),
        description = COALESCE(?, description),
        display_order = COALESCE(?, display_order),
        is_active = COALESCE(?, is_active)
       WHERE id = ?`,
      [
        data.label ?? null,
        data.description ?? null,
        data.display_order ?? null,
        data.is_active ?? null,
        id
      ]
    );
    const [rows] = await pool.query(`SELECT * FROM application_workflow_stages WHERE id = ?`, [id]);
    return rows[0] || null;
  },

  async transitionApplicationStatus({
    applicationId,
    actorUserId,
    newStatus,
    remarks,
    confirmUniversitySubmission = false
  }) {
    return withTransaction(async (connection) => {
      const [appRows] = await connection.query(
        `SELECT sa.id, sa.application_number, sa.current_status, sp.user_id AS student_user_id, u.email AS student_email
         FROM student_applications sa
         INNER JOIN student_profiles sp ON sp.id = sa.student_id
         INNER JOIN users u ON u.id = sp.user_id
         WHERE sa.id = ? AND sa.deleted_at IS NULL
         LIMIT 1`,
        [applicationId]
      );
      const appRow = appRows[0];
      if (!appRow) throw new AppError('Application not found', 404);

      if (newStatus === 'APPLICATION_SUBMITTED' && !confirmUniversitySubmission) {
        throw new AppError(
          'Authorized staff must explicitly confirm actual university submission before marking APPLICATION_SUBMITTED',
          400
        );
      }

      if (newStatus === 'APPLICATION_SUBMITTED') {
        await connection.query(
          `UPDATE student_applications
           SET current_status = ?, university_submission_confirmed_by = ?, university_submission_confirmed_at = NOW()
           WHERE id = ?`,
          [newStatus, actorUserId, applicationId]
        );
      } else {
        await connection.query(`UPDATE student_applications SET current_status = ? WHERE id = ?`, [
          newStatus,
          applicationId
        ]);
      }

      await connection.query(
        `INSERT INTO application_status_history (application_id, previous_status, new_status, changed_by_user_id, remarks)
         VALUES (?, ?, ?, ?, ?)`,
        [applicationId, appRow.current_status, newStatus, actorUserId, remarks || null]
      );

      return appRow;
    });
  },

  async createChecklistTask({ applicationId, title, description, assignedStaffId, dueDate }) {
    const [res] = await pool.query(
      `INSERT INTO application_checklists (application_id, title, description, assigned_staff_id, due_date, is_required)
       VALUES (?, ?, ?, ?, ?, TRUE)`,
      [applicationId, title, description || null, assignedStaffId || null, dueDate || null]
    );
    const [rows] = await pool.query(`SELECT * FROM application_checklists WHERE id = ?`, [
      res.insertId
    ]);
    return rows[0];
  },

  async updateChecklistTask({ taskId, isCompleted, assignedStaffId, dueDate, actorUserId }) {
    await pool.query(
      `UPDATE application_checklists SET
        is_completed = COALESCE(?, is_completed),
        completed_by_user_id = CASE WHEN ? = TRUE THEN ? ELSE completed_by_user_id END,
        completed_at = CASE WHEN ? = TRUE THEN NOW() ELSE completed_at END,
        assigned_staff_id = COALESCE(?, assigned_staff_id),
        due_date = COALESCE(?, due_date)
       WHERE id = ?`,
      [
        isCompleted ?? null,
        isCompleted ?? null,
        actorUserId,
        isCompleted ?? null,
        assignedStaffId ?? null,
        dueDate ?? null,
        taskId
      ]
    );
    const [rows] = await pool.query(`SELECT * FROM application_checklists WHERE id = ?`, [taskId]);
    return rows[0] || null;
  },

  async getChecklistTaskContext(taskId) {
    const [rows] = await pool.query(
      `SELECT ac.*, sa.application_number, sp.user_id AS student_user_id, u.email AS student_email
       FROM application_checklists ac
       INNER JOIN student_applications sa ON sa.id = ac.application_id
       INNER JOIN student_profiles sp ON sp.id = sa.student_id
       INNER JOIN users u ON u.id = sp.user_id
       WHERE ac.id = ? LIMIT 1`,
      [taskId]
    );
    if (rows[0]) {
      await pool.query(`UPDATE application_checklists SET last_reminded_at = NOW() WHERE id = ?`, [
        taskId
      ]);
    }
    return rows[0] || null;
  },

  async getDocumentForAdmin(documentId) {
    const [rows] = await pool.query(
      `SELECT id, file_name, cloudinary_public_id, mime_type, version_number, parent_document_id, expiry_date
       FROM application_documents WHERE id = ? AND deleted_at IS NULL LIMIT 1`,
      [documentId]
    );
    return rows[0] || null;
  },

  async getDocumentVersionsAndReviews(documentId) {
    const [versions] = await pool.query(
      `SELECT id, file_name, version_number, verification_status, expiry_date, created_at
       FROM application_documents
       WHERE deleted_at IS NULL AND (id = ? OR parent_document_id = ?)
       ORDER BY version_number DESC`,
      [documentId, documentId]
    );
    const [reviews] = await pool.query(
      `SELECT dr.*, u.full_name AS reviewer_name
       FROM document_reviews dr
       INNER JOIN users u ON u.id = dr.reviewer_user_id
       WHERE dr.document_id = ?
       ORDER BY dr.reviewed_at DESC`,
      [documentId]
    );
    return { versions, reviews };
  },

  async listExpiringDocuments(daysAhead = 30) {
    const [rows] = await pool.query(
      `SELECT d.id, d.document_type, d.file_name, d.expiry_date, u.full_name AS student_name, u.email AS student_email
       FROM application_documents d
       INNER JOIN student_profiles sp ON sp.id = d.student_id
       INNER JOIN users u ON u.id = sp.user_id
       WHERE d.deleted_at IS NULL AND d.expiry_date IS NOT NULL
         AND d.expiry_date <= DATE_ADD(CURDATE(), INTERVAL ? DAY)
       ORDER BY d.expiry_date ASC`,
      [daysAhead]
    );
    return rows;
  }
};
