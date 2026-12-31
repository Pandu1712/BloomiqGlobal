export const name = '013_student_work_experience';

export const statements = [
  `CREATE TABLE IF NOT EXISTS student_work_experience (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT UNSIGNED NOT NULL,
    company_name VARCHAR(180) NOT NULL,
    job_title VARCHAR(150) NOT NULL,
    employment_type ENUM('full_time', 'part_time', 'internship', 'freelance') NOT NULL DEFAULT 'full_time',
    start_date DATE NULL,
    end_date DATE NULL,
    is_current BOOLEAN NOT NULL DEFAULT FALSE,
    description TEXT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_student_work_student_id (student_id),
    CONSTRAINT fk_student_work_student FOREIGN KEY (student_id) REFERENCES student_profiles(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  `ALTER TABLE student_preferences
    ADD COLUMN preferred_courses JSON NULL AFTER preferred_fields;`
];

export async function up(connection) {
  for (const sql of statements) {
    await connection.query(sql);
  }
}

export async function down(connection) {
  await connection.query('ALTER TABLE student_preferences DROP COLUMN preferred_courses;');
  await connection.query('DROP TABLE IF EXISTS student_work_experience;');
}
