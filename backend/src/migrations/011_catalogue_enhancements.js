export const name = '011_catalogue_enhancements';

export const statements = [
  `ALTER TABLE countries
    ADD COLUMN flag_emoji VARCHAR(16) NULL AFTER iso_code,
    ADD COLUMN study_benefits JSON NULL AFTER summary,
    ADD COLUMN languages VARCHAR(200) NULL AFTER currency_code,
    ADD COLUMN education_system TEXT NULL AFTER languages,
    ADD COLUMN admission_info TEXT NULL AFTER education_system,
    ADD COLUMN estimated_living_expenses VARCHAR(200) NULL AFTER work_rights_summary,
    ADD COLUMN available_intakes VARCHAR(200) NULL AFTER estimated_living_expenses,
    ADD COLUMN information_source VARCHAR(300) NULL AFTER metadata,
    ADD COLUMN last_verified_at TIMESTAMP NULL DEFAULT NULL AFTER information_source;`,

  `ALTER TABLE universities
    ADD COLUMN city VARCHAR(120) NULL AFTER short_name,
    ADD COLUMN ranking_source VARCHAR(150) NULL AFTER the_ranking,
    ADD COLUMN ranking_year SMALLINT UNSIGNED NULL AFTER ranking_source,
    ADD COLUMN admission_requirements TEXT NULL AFTER overview,
    ADD COLUMN tuition_summary TEXT NULL AFTER admission_requirements,
    ADD COLUMN scholarship_summary TEXT NULL AFTER tuition_summary,
    ADD COLUMN application_deadlines TEXT NULL AFTER scholarship_summary,
    ADD COLUMN gallery_images JSON NULL AFTER banner_url,
    ADD COLUMN information_source VARCHAR(300) NULL AFTER metadata,
    ADD COLUMN last_verified_at TIMESTAMP NULL DEFAULT NULL AFTER information_source;`,

  `ALTER TABLE courses
    ADD COLUMN intake_summary VARCHAR(200) NULL AFTER study_mode,
    ADD COLUMN academic_requirements TEXT NULL AFTER overview,
    ADD COLUMN english_requirements TEXT NULL AFTER academic_requirements,
    ADD COLUMN other_requirements TEXT NULL AFTER english_requirements,
    ADD COLUMN information_source VARCHAR(300) NULL AFTER curriculum_highlights,
    ADD COLUMN last_verified_at TIMESTAMP NULL DEFAULT NULL AFTER information_source;`,

  `CREATE TABLE IF NOT EXISTS student_favourites (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    entity_type ENUM('country', 'university', 'course') NOT NULL,
    entity_id BIGINT UNSIGNED NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_student_favourites_user_entity (user_id, entity_type, entity_id),
    INDEX idx_student_favourites_user (user_id),
    CONSTRAINT fk_student_favourites_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`
];

export async function up(connection) {
  for (const sql of statements) {
    await connection.query(sql);
  }
}

export async function down(connection) {
  await connection.query('DROP TABLE IF EXISTS student_favourites;');
}
