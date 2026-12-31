export const name = '014_application_workflow';

export const statements = [
  `CREATE TABLE IF NOT EXISTS application_workflow_stages (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    label VARCHAR(100) NOT NULL,
    description VARCHAR(255) NULL,
    display_order INT NOT NULL DEFAULT 0,
    requires_staff_submission_confirmation BOOLEAN NOT NULL DEFAULT FALSE,
    is_terminal BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_workflow_stages_order (display_order, is_active)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  `ALTER TABLE student_applications
    MODIFY COLUMN current_status VARCHAR(50) NOT NULL DEFAULT 'ENQUIRY_RECEIVED',
    ADD COLUMN university_submission_confirmed_by BIGINT UNSIGNED NULL AFTER submission_date,
    ADD COLUMN university_submission_confirmed_at DATETIME NULL AFTER university_submission_confirmed_by,
    ADD CONSTRAINT fk_student_apps_sub_confirmed_by FOREIGN KEY (university_submission_confirmed_by) REFERENCES users(id) ON DELETE SET NULL;`,

  `ALTER TABLE application_documents
    ADD COLUMN expiry_date DATE NULL AFTER verification_status,
    ADD COLUMN parent_document_id BIGINT UNSIGNED NULL AFTER version_number,
    ADD INDEX idx_app_docs_expiry_date (expiry_date),
    ADD CONSTRAINT fk_app_docs_parent FOREIGN KEY (parent_document_id) REFERENCES application_documents(id) ON DELETE SET NULL;`,

  `ALTER TABLE application_checklists
    ADD COLUMN assigned_staff_id BIGINT UNSIGNED NULL AFTER is_completed,
    ADD COLUMN last_reminded_at TIMESTAMP NULL DEFAULT NULL AFTER due_date,
    ADD CONSTRAINT fk_app_checklists_staff FOREIGN KEY (assigned_staff_id) REFERENCES users(id) ON DELETE SET NULL;`
];

export async function up(connection) {
  for (const sql of statements) {
    await connection.query(sql);
  }
}

export async function down(connection) {
  await connection.query(
    'ALTER TABLE application_checklists DROP FOREIGN KEY fk_app_checklists_staff;'
  );
  await connection.query(
    'ALTER TABLE application_checklists DROP COLUMN last_reminded_at, DROP COLUMN assigned_staff_id;'
  );
  await connection.query('ALTER TABLE application_documents DROP FOREIGN KEY fk_app_docs_parent;');
  await connection.query(
    'ALTER TABLE application_documents DROP COLUMN parent_document_id, DROP COLUMN expiry_date;'
  );
  await connection.query(
    'ALTER TABLE student_applications DROP FOREIGN KEY fk_student_apps_sub_confirmed_by;'
  );
  await connection.query(
    'ALTER TABLE student_applications DROP COLUMN university_submission_confirmed_at, DROP COLUMN university_submission_confirmed_by;'
  );
  await connection.query('DROP TABLE IF EXISTS application_workflow_stages;');
}
