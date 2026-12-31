export const name = '006_applications_tables';

export const statements = [
  `CREATE TABLE IF NOT EXISTS student_applications (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    application_number VARCHAR(50) NOT NULL UNIQUE,
    student_id BIGINT UNSIGNED NOT NULL,
    university_id INT UNSIGNED NOT NULL,
    course_id BIGINT UNSIGNED NOT NULL,
    intake_id BIGINT UNSIGNED NULL,
    assigned_counsellor_id BIGINT UNSIGNED NULL,
    current_status ENUM(
      'draft',
      'submitted',
      'under_review',
      'documents_pending',
      'applied_to_university',
      'conditional_offer',
      'unconditional_offer',
      'accepted',
      'visa_in_progress',
      'visa_approved',
      'enrolled',
      'rejected',
      'withdrawn'
    ) NOT NULL DEFAULT 'draft',
    submission_date DATETIME NULL,
    decision_date DATETIME NULL,
    scholarship_applied BOOLEAN NOT NULL DEFAULT FALSE,
    notes TEXT NULL,
    metadata JSON NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL DEFAULT NULL,
    INDEX idx_student_applications_student (student_id),
    INDEX idx_student_applications_university (university_id),
    INDEX idx_student_applications_status (current_status),
    INDEX idx_student_applications_counsellor (assigned_counsellor_id),
    INDEX idx_student_applications_deleted_at (deleted_at),
    CONSTRAINT fk_student_apps_student FOREIGN KEY (student_id) REFERENCES student_profiles(id) ON DELETE RESTRICT,
    CONSTRAINT fk_student_apps_university FOREIGN KEY (university_id) REFERENCES universities(id) ON DELETE RESTRICT,
    CONSTRAINT fk_student_apps_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE RESTRICT,
    CONSTRAINT fk_student_apps_intake FOREIGN KEY (intake_id) REFERENCES intakes(id) ON DELETE SET NULL,
    CONSTRAINT fk_student_apps_counsellor FOREIGN KEY (assigned_counsellor_id) REFERENCES users(id) ON DELETE SET NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  `CREATE TABLE IF NOT EXISTS application_status_history (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    application_id BIGINT UNSIGNED NOT NULL,
    previous_status VARCHAR(50) NULL,
    new_status VARCHAR(50) NOT NULL,
    changed_by_user_id BIGINT UNSIGNED NULL,
    remarks TEXT NULL,
    changed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_app_status_history_app_id (application_id),
    INDEX idx_app_status_history_changed_at (changed_at),
    CONSTRAINT fk_app_status_history_app FOREIGN KEY (application_id) REFERENCES student_applications(id) ON DELETE CASCADE,
    CONSTRAINT fk_app_status_history_user FOREIGN KEY (changed_by_user_id) REFERENCES users(id) ON DELETE SET NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  `CREATE TABLE IF NOT EXISTS application_documents (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    application_id BIGINT UNSIGNED NULL,
    student_id BIGINT UNSIGNED NOT NULL,
    document_type ENUM(
      'passport',
      'transcript',
      'degree_certificate',
      'english_test_score',
      'standardized_test_score',
      'sop',
      'lor',
      'resume',
      'financial_proof',
      'offer_letter',
      'visa_document',
      'other'
    ) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    cloudinary_public_id VARCHAR(255) NOT NULL,
    file_url VARCHAR(600) NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    file_size_bytes BIGINT UNSIGNED NOT NULL,
    version_number SMALLINT UNSIGNED NOT NULL DEFAULT 1,
    verification_status ENUM('pending', 'under_review', 'approved', 'rejected', 'reupload_required') NOT NULL DEFAULT 'pending',
    uploaded_by_user_id BIGINT UNSIGNED NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL DEFAULT NULL,
    INDEX idx_app_docs_application (application_id),
    INDEX idx_app_docs_student (student_id),
    INDEX idx_app_docs_status (verification_status),
    INDEX idx_app_docs_deleted_at (deleted_at),
    CONSTRAINT fk_app_docs_application FOREIGN KEY (application_id) REFERENCES student_applications(id) ON DELETE SET NULL,
    CONSTRAINT fk_app_docs_student FOREIGN KEY (student_id) REFERENCES student_profiles(id) ON DELETE CASCADE,
    CONSTRAINT fk_app_docs_uploader FOREIGN KEY (uploaded_by_user_id) REFERENCES users(id) ON DELETE RESTRICT
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  `CREATE TABLE IF NOT EXISTS document_reviews (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    document_id BIGINT UNSIGNED NOT NULL,
    reviewer_user_id BIGINT UNSIGNED NOT NULL,
    previous_status VARCHAR(50) NULL,
    decision ENUM('approved', 'rejected', 'reupload_required', 'comment_only') NOT NULL,
    comments TEXT NULL,
    reviewed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_doc_reviews_document_id (document_id),
    INDEX idx_doc_reviews_reviewer (reviewer_user_id),
    CONSTRAINT fk_doc_reviews_document FOREIGN KEY (document_id) REFERENCES application_documents(id) ON DELETE CASCADE,
    CONSTRAINT fk_doc_reviews_reviewer FOREIGN KEY (reviewer_user_id) REFERENCES users(id) ON DELETE RESTRICT
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  `CREATE TABLE IF NOT EXISTS application_checklists (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    application_id BIGINT UNSIGNED NOT NULL,
    title VARCHAR(180) NOT NULL,
    description VARCHAR(500) NULL,
    is_required BOOLEAN NOT NULL DEFAULT TRUE,
    is_completed BOOLEAN NOT NULL DEFAULT FALSE,
    completed_by_user_id BIGINT UNSIGNED NULL,
    completed_at TIMESTAMP NULL DEFAULT NULL,
    due_date DATE NULL,
    display_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_app_checklists_app_id (application_id),
    CONSTRAINT fk_app_checklists_app FOREIGN KEY (application_id) REFERENCES student_applications(id) ON DELETE CASCADE,
    CONSTRAINT fk_app_checklists_completed_by FOREIGN KEY (completed_by_user_id) REFERENCES users(id) ON DELETE SET NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`
];

export async function up(connection) {
  for (const sql of statements) {
    await connection.query(sql);
  }
}

export async function down(connection) {
  const tables = [
    'application_checklists',
    'document_reviews',
    'application_documents',
    'application_status_history',
    'student_applications'
  ];
  for (const table of tables) {
    await connection.query(`DROP TABLE IF EXISTS ${table};`);
  }
}
