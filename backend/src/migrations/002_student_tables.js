export const name = '002_student_tables';

export const statements = [
  `CREATE TABLE IF NOT EXISTS student_profiles (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL UNIQUE,
    student_code VARCHAR(32) NOT NULL UNIQUE,
    date_of_birth DATE NULL,
    gender ENUM('male', 'female', 'non_binary', 'prefer_not_to_say') NULL,
    nationality VARCHAR(100) NOT NULL DEFAULT 'Indian',
    passport_number_masked VARCHAR(32) NULL,
    passport_expiry DATE NULL,
    current_city VARCHAR(100) NULL,
    current_state VARCHAR(100) NULL,
    guardian_name VARCHAR(150) NULL,
    guardian_phone VARCHAR(30) NULL,
    profile_completion_pct TINYINT UNSIGNED NOT NULL DEFAULT 0,
    metadata JSON NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL DEFAULT NULL,
    INDEX idx_student_profiles_city_state (current_city, current_state),
    INDEX idx_student_profiles_deleted_at (deleted_at),
    CONSTRAINT fk_student_profiles_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  `CREATE TABLE IF NOT EXISTS student_addresses (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT UNSIGNED NOT NULL,
    address_type ENUM('permanent', 'current', 'correspondence') NOT NULL DEFAULT 'current',
    line_1 VARCHAR(255) NOT NULL,
    line_2 VARCHAR(255) NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    postal_code VARCHAR(20) NOT NULL,
    country VARCHAR(100) NOT NULL DEFAULT 'India',
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_student_addresses_student_id (student_id),
    CONSTRAINT fk_student_addresses_student FOREIGN KEY (student_id) REFERENCES student_profiles(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  `CREATE TABLE IF NOT EXISTS student_education (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT UNSIGNED NOT NULL,
    level ENUM('high_school', 'diploma', 'bachelors', 'masters', 'doctorate', 'other') NOT NULL,
    institution_name VARCHAR(200) NOT NULL,
    board_or_university VARCHAR(200) NULL,
    field_of_study VARCHAR(150) NULL,
    start_year SMALLINT UNSIGNED NULL,
    end_year SMALLINT UNSIGNED NULL,
    grade_scale VARCHAR(50) NULL,
    grade_value VARCHAR(50) NULL,
    backlogs_count SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    is_completed BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_student_education_student_id (student_id),
    CONSTRAINT fk_student_education_student FOREIGN KEY (student_id) REFERENCES student_profiles(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  `CREATE TABLE IF NOT EXISTS student_test_scores (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT UNSIGNED NOT NULL,
    test_type ENUM('IELTS', 'TOEFL', 'PTE', 'DUOLINGO', 'GRE', 'GMAT', 'SAT', 'ACT', 'OTHER') NOT NULL,
    overall_score VARCHAR(32) NOT NULL,
    sub_scores JSON NULL,
    test_date DATE NULL,
    expiry_date DATE NULL,
    registration_number VARCHAR(100) NULL,
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_student_test_scores_student_id (student_id),
    INDEX idx_student_test_scores_type (test_type),
    CONSTRAINT fk_student_test_scores_student FOREIGN KEY (student_id) REFERENCES student_profiles(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  `CREATE TABLE IF NOT EXISTS student_preferences (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT UNSIGNED NOT NULL UNIQUE,
    preferred_countries JSON NULL,
    preferred_study_level ENUM('bachelors', 'masters', 'mba', 'phd', 'diploma', 'certificate') NULL,
    preferred_fields JSON NULL,
    target_intake_year SMALLINT UNSIGNED NULL,
    target_intake_term VARCHAR(50) NULL,
    budget_min DECIMAL(12, 2) NULL,
    budget_max DECIMAL(12, 2) NULL,
    budget_currency CHAR(3) NOT NULL DEFAULT 'INR',
    needs_scholarship BOOLEAN NOT NULL DEFAULT FALSE,
    needs_accommodation BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_student_preferences_student FOREIGN KEY (student_id) REFERENCES student_profiles(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  `CREATE TABLE IF NOT EXISTS student_notes (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT UNSIGNED NOT NULL,
    author_user_id BIGINT UNSIGNED NOT NULL,
    note_type ENUM('counselling', 'academic', 'financial', 'visa', 'general') NOT NULL DEFAULT 'general',
    content TEXT NOT NULL,
    is_internal BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_student_notes_student_id (student_id),
    INDEX idx_student_notes_author (author_user_id),
    CONSTRAINT fk_student_notes_student FOREIGN KEY (student_id) REFERENCES student_profiles(id) ON DELETE CASCADE,
    CONSTRAINT fk_student_notes_author FOREIGN KEY (author_user_id) REFERENCES users(id) ON DELETE RESTRICT
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`
];

export async function up(connection) {
  for (const sql of statements) {
    await connection.query(sql);
  }
}

export async function down(connection) {
  const tables = [
    'student_notes',
    'student_preferences',
    'student_test_scores',
    'student_education',
    'student_addresses',
    'student_profiles'
  ];
  for (const table of tables) {
    await connection.query(`DROP TABLE IF EXISTS ${table};`);
  }
}
