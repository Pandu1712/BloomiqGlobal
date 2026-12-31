import crypto from 'node:crypto';
import { pool, withTransaction } from '../config/db.js';
import { AppError } from '../middlewares/errorHandler.js';

export const StudentPortalModel = {
  async getOrCreateStudentProfile(userId) {
    const [rows] = await pool.query(
      `SELECT * FROM student_profiles WHERE user_id = ? AND deleted_at IS NULL LIMIT 1`,
      [userId]
    );
    if (rows[0]) return rows[0];

    const studentCode = `BLQ-${String(userId).padStart(6, '0')}`;
    const [res] = await pool.query(
      `INSERT INTO student_profiles (user_id, student_code) VALUES (?, ?)`,
      [userId, studentCode]
    );
    const [created] = await pool.query(`SELECT * FROM student_profiles WHERE id = ?`, [
      res.insertId
    ]);
    return created[0];
  },

  async getDashboardSummary({ userId, studentId }) {
    const [profileRows] = await pool.query(
      `SELECT sp.*, u.full_name, u.email, u.phone
       FROM student_profiles sp
       INNER JOIN users u ON u.id = sp.user_id
       WHERE sp.id = ? LIMIT 1`,
      [studentId]
    );
    const [prefRows] = await pool.query(
      `SELECT * FROM student_preferences WHERE student_id = ? LIMIT 1`,
      [studentId]
    );
    const [favUnis] = await pool.query(
      `SELECT u.id, u.name, u.slug, c.name AS country_name
       FROM student_favourites sf
       INNER JOIN universities u ON u.id = sf.entity_id
       INNER JOIN countries c ON c.id = u.country_id
       WHERE sf.user_id = ? AND sf.entity_type = 'university' AND u.deleted_at IS NULL`,
      [userId]
    );
    const [applications] = await pool.query(
      `SELECT sa.id, sa.application_number, sa.current_status, sa.created_at,
              u.name AS university_name, co.title AS course_title
       FROM student_applications sa
       INNER JOIN universities u ON u.id = sa.university_id
       INNER JOIN courses co ON co.id = sa.course_id
       WHERE sa.student_id = ? AND sa.deleted_at IS NULL
       ORDER BY sa.updated_at DESC
       LIMIT 5`,
      [studentId]
    );
    const [appointments] = await pool.query(
      `SELECT id, appointment_type, scheduled_start, scheduled_end, meeting_mode, status
       FROM appointments
       WHERE (student_id = ? OR guest_email = (SELECT email FROM users WHERE id = ?))
         AND scheduled_start >= NOW()
         AND status IN ('scheduled', 'rescheduled')
       ORDER BY scheduled_start ASC
       LIMIT 5`,
      [studentId, userId]
    );
    const [pendingChecklists] = await pool.query(
      `SELECT ac.id, ac.title, ac.due_date, sa.application_number
       FROM application_checklists ac
       INNER JOIN student_applications sa ON sa.id = ac.application_id
       WHERE sa.student_id = ? AND ac.is_completed = FALSE
       ORDER BY ac.due_date ASC
       LIMIT 5`,
      [studentId]
    );
    const [payments] = await pool.query(
      `SELECT id, payment_reference, amount, currency_code, status, paid_at, created_at
       FROM payments
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT 5`,
      [userId]
    );
    const [notifications] = await pool.query(
      `SELECT id, title, message, category, is_read, created_at
       FROM notifications
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT 10`,
      [userId]
    );

    return {
      profile: profileRows[0] || null,
      preferences: prefRows[0] || null,
      preferredUniversities: favUnis,
      applications,
      appointments,
      pendingTasks: pendingChecklists,
      recentPayments: payments,
      notifications
    };
  },

  async getFullProfile({ userId, studentId }) {
    const [profileRows] = await pool.query(
      `SELECT sp.*, u.full_name, u.email, u.phone
       FROM student_profiles sp
       INNER JOIN users u ON u.id = sp.user_id
       WHERE sp.id = ? LIMIT 1`,
      [studentId]
    );
    const [addresses] = await pool.query(`SELECT * FROM student_addresses WHERE student_id = ?`, [
      studentId
    ]);
    const [education] = await pool.query(
      `SELECT * FROM student_education WHERE student_id = ? ORDER BY end_year DESC`,
      [studentId]
    );
    const [workExperience] = await pool.query(
      `SELECT * FROM student_work_experience WHERE student_id = ? ORDER BY start_date DESC`,
      [studentId]
    );
    const [testScores] = await pool.query(
      `SELECT * FROM student_test_scores WHERE student_id = ? ORDER BY test_date DESC`,
      [studentId]
    );
    const [preferences] = await pool.query(
      `SELECT * FROM student_preferences WHERE student_id = ? LIMIT 1`,
      [studentId]
    );

    return {
      profile: profileRows[0] || null,
      address: addresses[0] || null,
      education,
      workExperience,
      testScores,
      preferences: preferences[0] || null
    };
  },

  async updateFullProfile({ userId, studentId, payload }) {
    return withTransaction(async (connection) => {
      if (payload.full_name !== undefined || payload.phone !== undefined) {
        await connection.query(
          `UPDATE users SET full_name = COALESCE(?, full_name), phone = COALESCE(?, phone) WHERE id = ?`,
          [payload.full_name ?? null, payload.phone ?? null, userId]
        );
      }

      const completionFields = [
        payload.date_of_birth,
        payload.passport_number_masked,
        payload.current_city,
        payload.guardian_name,
        payload.address?.line_1,
        payload.preferences?.preferred_countries?.length
      ];
      const filled = completionFields.filter(Boolean).length;
      const completionPct = Math.min(
        100,
        Math.max(20, Math.round((filled / completionFields.length) * 100))
      );

      await connection.query(
        `UPDATE student_profiles SET
          date_of_birth = COALESCE(?, date_of_birth),
          gender = COALESCE(?, gender),
          nationality = COALESCE(?, nationality),
          passport_number_masked = COALESCE(?, passport_number_masked),
          passport_expiry = COALESCE(?, passport_expiry),
          current_city = COALESCE(?, current_city),
          current_state = COALESCE(?, current_state),
          guardian_name = COALESCE(?, guardian_name),
          guardian_phone = COALESCE(?, guardian_phone),
          profile_completion_pct = GREATEST(profile_completion_pct, ?)
         WHERE id = ?`,
        [
          payload.date_of_birth || null,
          payload.gender || null,
          payload.nationality || null,
          payload.passport_number_masked || null,
          payload.passport_expiry || null,
          payload.current_city || null,
          payload.current_state || null,
          payload.guardian_name || null,
          payload.guardian_phone || null,
          completionPct,
          studentId
        ]
      );

      if (payload.address) {
        const [existingAddr] = await connection.query(
          `SELECT id FROM student_addresses WHERE student_id = ? LIMIT 1`,
          [studentId]
        );
        if (existingAddr[0]) {
          await connection.query(
            `UPDATE student_addresses SET line_1 = ?, line_2 = ?, city = ?, state = ?, postal_code = ?, country = ? WHERE id = ?`,
            [
              payload.address.line_1,
              payload.address.line_2 || null,
              payload.address.city,
              payload.address.state,
              payload.address.postal_code,
              payload.address.country || 'India',
              existingAddr[0].id
            ]
          );
        } else {
          await connection.query(
            `INSERT INTO student_addresses (student_id, address_type, line_1, line_2, city, state, postal_code, country, is_primary)
             VALUES (?, 'current', ?, ?, ?, ?, ?, ?, TRUE)`,
            [
              studentId,
              payload.address.line_1,
              payload.address.line_2 || null,
              payload.address.city,
              payload.address.state,
              payload.address.postal_code,
              payload.address.country || 'India'
            ]
          );
        }
      }

      if (payload.preferences) {
        const p = payload.preferences;
        await connection.query(
          `INSERT INTO student_preferences (
            student_id, preferred_countries, preferred_courses, preferred_study_level,
            target_intake_year, target_intake_term, budget_min, budget_max, budget_currency
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON DUPLICATE KEY UPDATE
            preferred_countries = COALESCE(VALUES(preferred_countries), preferred_countries),
            preferred_courses = COALESCE(VALUES(preferred_courses), preferred_courses),
            preferred_study_level = COALESCE(VALUES(preferred_study_level), preferred_study_level),
            target_intake_year = COALESCE(VALUES(target_intake_year), target_intake_year),
            target_intake_term = COALESCE(VALUES(target_intake_term), target_intake_term),
            budget_min = COALESCE(VALUES(budget_min), budget_min),
            budget_max = COALESCE(VALUES(budget_max), budget_max),
            budget_currency = COALESCE(VALUES(budget_currency), budget_currency)`,
          [
            studentId,
            p.preferred_countries ? JSON.stringify(p.preferred_countries) : null,
            p.preferred_courses ? JSON.stringify(p.preferred_courses) : null,
            p.preferred_study_level || null,
            p.target_intake_year || null,
            p.target_intake_term || null,
            p.budget_min ?? null,
            p.budget_max ?? null,
            p.budget_currency || 'INR'
          ]
        );
      }
    });
  },

  async addEducation(studentId, data) {
    const [res] = await pool.query(
      `INSERT INTO student_education (student_id, level, institution_name, board_or_university, field_of_study, start_year, end_year, grade_value, backlogs_count)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        studentId,
        data.level,
        data.institution_name,
        data.board_or_university || null,
        data.field_of_study || null,
        data.start_year || null,
        data.end_year || null,
        data.grade_value || null,
        data.backlogs_count ?? 0
      ]
    );
    return res.insertId;
  },

  async addWorkExperience(studentId, data) {
    const [res] = await pool.query(
      `INSERT INTO student_work_experience (student_id, company_name, job_title, employment_type, start_date, end_date, is_current, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        studentId,
        data.company_name,
        data.job_title,
        data.employment_type || 'full_time',
        data.start_date || null,
        data.end_date || null,
        data.is_current ?? false,
        data.description || null
      ]
    );
    return res.insertId;
  },

  async addTestScore(studentId, data) {
    const [res] = await pool.query(
      `INSERT INTO student_test_scores (student_id, test_type, overall_score, test_date, expiry_date)
       VALUES (?, ?, ?, ?, ?)`,
      [
        studentId,
        data.test_type,
        data.overall_score,
        data.test_date || null,
        data.expiry_date || null
      ]
    );
    return res.insertId;
  },

  async listApplications(studentId) {
    const [rows] = await pool.query(
      `SELECT sa.id, sa.application_number, sa.current_status, sa.submission_date, sa.created_at, sa.updated_at,
              u.name AS university_name, ct.name AS country_name, co.title AS course_title,
              counsellor.full_name AS counsellor_name
       FROM student_applications sa
       INNER JOIN universities u ON u.id = sa.university_id
       INNER JOIN countries ct ON ct.id = u.country_id
       INNER JOIN courses co ON co.id = sa.course_id
       LEFT JOIN users counsellor ON counsellor.id = sa.assigned_counsellor_id
       WHERE sa.student_id = ? AND sa.deleted_at IS NULL
       ORDER BY sa.created_at DESC`,
      [studentId]
    );
    return rows;
  },

  async createApplication({ studentId, userId, universityId, courseId, intakeId, notes }) {
    return withTransaction(async (connection) => {
      const appNumber = `BLQ-APP-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      const [res] = await connection.query(
        `INSERT INTO student_applications (
          application_number, student_id, university_id, course_id, intake_id, current_status, notes
        ) VALUES (?, ?, ?, ?, ?, 'ENQUIRY_RECEIVED', ?)`,
        [appNumber, studentId, universityId, courseId, intakeId || null, notes || null]
      );
      const applicationId = res.insertId;

      await connection.query(
        `INSERT INTO application_status_history (application_id, previous_status, new_status, changed_by_user_id, remarks)
         VALUES (?, NULL, 'ENQUIRY_RECEIVED', ?, 'Application created by student')`,
        [applicationId, userId]
      );

      const defaultTasks = [
        'Upload Passport',
        'Upload Academic Transcripts',
        'Upload English Test Score',
        'Upload Statement of Purpose (SOP)'
      ];
      for (let i = 0; i < defaultTasks.length; i++) {
        await connection.query(
          `INSERT INTO application_checklists (application_id, title, is_required, display_order)
           VALUES (?, ?, TRUE, ?)`,
          [applicationId, defaultTasks[i], i + 1]
        );
      }

      return { id: applicationId, applicationNumber: appNumber, currentStatus: 'ENQUIRY_RECEIVED' };
    });
  },

  async submitApplication({ studentId, applicationId, userId }) {
    return withTransaction(async (connection) => {
      const [rows] = await connection.query(
        `SELECT id, current_status FROM student_applications
         WHERE id = ? AND student_id = ? AND deleted_at IS NULL LIMIT 1`,
        [applicationId, studentId]
      );
      const appRow = rows[0];
      if (!appRow) throw new AppError('Application not found', 404);
      if (!['ENQUIRY_RECEIVED', 'DOCUMENT_COLLECTION', 'draft'].includes(appRow.current_status)) {
        throw new AppError('Application is already submitted for review', 400);
      }

      await connection.query(
        `UPDATE student_applications SET current_status = 'APPLICATION_READY', submission_date = NOW() WHERE id = ?`,
        [applicationId]
      );
      await connection.query(
        `INSERT INTO application_status_history (application_id, previous_status, new_status, changed_by_user_id, remarks)
         VALUES (?, ?, 'APPLICATION_READY', ?, 'Marked ready by student for staff review & university submission')`,
        [applicationId, appRow.current_status, userId]
      );
    });
  },

  async getApplicationDetail({ studentId, applicationId }) {
    const [rows] = await pool.query(
      `SELECT sa.*, u.name AS university_name, ct.name AS country_name, co.title AS course_title,
              counsellor.full_name AS counsellor_name, counsellor.email AS counsellor_email
       FROM student_applications sa
       INNER JOIN universities u ON u.id = sa.university_id
       INNER JOIN countries ct ON ct.id = u.country_id
       INNER JOIN courses co ON co.id = sa.course_id
       LEFT JOIN users counsellor ON counsellor.id = sa.assigned_counsellor_id
       WHERE sa.id = ? AND sa.student_id = ? AND sa.deleted_at IS NULL
       LIMIT 1`,
      [applicationId, studentId]
    );
    if (!rows[0]) return null;

    const [history] = await pool.query(
      `SELECT id, previous_status, new_status, remarks, changed_at
       FROM application_status_history
       WHERE application_id = ?
       ORDER BY changed_at DESC`,
      [applicationId]
    );
    const [checklists] = await pool.query(
      `SELECT * FROM application_checklists WHERE application_id = ? ORDER BY display_order ASC`,
      [applicationId]
    );
    const [documents] = await pool.query(
      `SELECT id, document_type, file_name, mime_type, file_size_bytes, verification_status, created_at
       FROM application_documents
       WHERE application_id = ? AND student_id = ? AND deleted_at IS NULL`,
      [applicationId, studentId]
    );

    return { ...rows[0], history, checklists, documents };
  },

  async listDocuments(studentId) {
    const [rows] = await pool.query(
      `SELECT id, application_id, document_type, file_name, mime_type, file_size_bytes,
              version_number, parent_document_id, expiry_date, verification_status, created_at
       FROM application_documents
       WHERE student_id = ? AND deleted_at IS NULL
       ORDER BY created_at DESC`,
      [studentId]
    );
    return rows;
  },

  async createDocument({
    studentId,
    applicationId,
    parentDocumentId,
    expiryDate,
    userId,
    documentType,
    fileName,
    publicId,
    fileUrl,
    mimeType,
    fileSizeBytes
  }) {
    let assignedCounsellor = null;
    if (applicationId) {
      const [appRows] = await pool.query(
        `SELECT sa.id, sa.application_number, sa.assigned_counsellor_id, u.email AS counsellor_email
         FROM student_applications sa
         LEFT JOIN users u ON u.id = sa.assigned_counsellor_id
         WHERE sa.id = ? AND sa.student_id = ? AND sa.deleted_at IS NULL LIMIT 1`,
        [applicationId, studentId]
      );
      if (!appRows[0]) {
        throw new AppError('Application not found for this student', 404);
      }
      assignedCounsellor = appRows[0];
    }

    let versionNumber = 1;
    if (parentDocumentId) {
      const [parentRows] = await pool.query(
        `SELECT version_number FROM application_documents WHERE id = ? AND student_id = ? LIMIT 1`,
        [parentDocumentId, studentId]
      );
      if (parentRows[0]) {
        versionNumber = Number(parentRows[0].version_number) + 1;
      }
    }

    const [res] = await pool.query(
      `INSERT INTO application_documents (
        application_id, student_id, document_type, file_name, cloudinary_public_id,
        file_url, mime_type, file_size_bytes, version_number, parent_document_id,
        expiry_date, uploaded_by_user_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        applicationId || null,
        studentId,
        documentType,
        fileName,
        publicId,
        fileUrl,
        mimeType,
        fileSizeBytes,
        versionNumber,
        parentDocumentId || null,
        expiryDate || null,
        userId
      ]
    );
    const [rows] = await pool.query(
      `SELECT id, application_id, document_type, file_name, mime_type, file_size_bytes,
              version_number, parent_document_id, expiry_date, verification_status, created_at
       FROM application_documents WHERE id = ?`,
      [res.insertId]
    );
    return { document: rows[0], assignedCounsellor };
  },

  async listDocumentVersions({ studentId, documentId }) {
    const [rows] = await pool.query(
      `SELECT id, file_name, version_number, verification_status, expiry_date, created_at
       FROM application_documents
       WHERE student_id = ? AND deleted_at IS NULL AND (id = ? OR parent_document_id = ?)
       ORDER BY version_number DESC`,
      [studentId, documentId, documentId]
    );
    return rows;
  },

  async getDocumentForStudent({ studentId, documentId }) {
    const [rows] = await pool.query(
      `SELECT id, student_id, file_name, cloudinary_public_id, mime_type
       FROM application_documents
       WHERE id = ? AND student_id = ? AND deleted_at IS NULL
       LIMIT 1`,
      [documentId, studentId]
    );
    return rows[0] || null;
  },

  async getPaymentsOverview(userId) {
    const [payments] = await pool.query(
      `SELECT p.id, p.payment_reference, p.amount, p.currency_code, p.payment_method, p.status, p.paid_at, p.created_at,
              o.order_number
       FROM payments p
       INNER JOIN orders o ON o.id = p.order_id
       WHERE p.user_id = ?
       ORDER BY p.created_at DESC`,
      [userId]
    );
    const [pendingOrders] = await pool.query(
      `SELECT id, order_number, total_amount, currency_code, order_status, created_at
       FROM orders
       WHERE user_id = ? AND order_status = 'pending' AND deleted_at IS NULL
       ORDER BY created_at DESC`,
      [userId]
    );
    const [bookings] = await pool.query(
      `SELECT id, booking_reference, booking_status, total_amount, currency_code, created_at
       FROM service_bookings
       WHERE user_id = ? AND deleted_at IS NULL
       ORDER BY created_at DESC`,
      [userId]
    );
    const [refunds] = await pool.query(
      `SELECT r.id, r.refund_reference, r.amount, r.currency_code, r.status, r.reason, r.created_at
       FROM refunds r
       INNER JOIN orders o ON o.id = r.order_id
       WHERE o.user_id = ?
       ORDER BY r.created_at DESC`,
      [userId]
    );
    const [invoices] = await pool.query(
      `SELECT id, invoice_number, order_id, subtotal_amount, tax_amount, total_amount, currency_code, issued_at
       FROM invoices
       WHERE user_id = ?
       ORDER BY issued_at DESC`,
      [userId]
    );

    return { payments, pendingOrders, bookings, refunds, invoices };
  },

  async getInvoiceForUser({ userId, invoiceId }) {
    const [rows] = await pool.query(`SELECT * FROM invoices WHERE id = ? AND user_id = ? LIMIT 1`, [
      invoiceId,
      userId
    ]);
    return rows[0] || null;
  }
};
