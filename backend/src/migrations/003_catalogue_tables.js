export const name = '003_catalogue_tables';

export const statements = [
  `CREATE TABLE IF NOT EXISTS countries (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL UNIQUE,
    slug VARCHAR(120) NOT NULL UNIQUE,
    iso_code CHAR(2) NOT NULL UNIQUE,
    currency_code CHAR(3) NOT NULL,
    region VARCHAR(80) NULL,
    summary TEXT NULL,
    visa_overview TEXT NULL,
    work_rights_summary TEXT NULL,
    image_url VARCHAR(500) NULL,
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    display_order INT NOT NULL DEFAULT 0,
    metadata JSON NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL DEFAULT NULL,
    INDEX idx_countries_active_featured (is_active, is_featured),
    INDEX idx_countries_deleted_at (deleted_at)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  `CREATE TABLE IF NOT EXISTS universities (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    country_id INT UNSIGNED NOT NULL,
    name VARCHAR(200) NOT NULL,
    slug VARCHAR(200) NOT NULL UNIQUE,
    short_name VARCHAR(64) NULL,
    institution_type ENUM('public', 'private', 'research', 'applied_sciences') NOT NULL DEFAULT 'public',
    founded_year SMALLINT UNSIGNED NULL,
    website_url VARCHAR(500) NULL,
    logo_url VARCHAR(500) NULL,
    banner_url VARCHAR(500) NULL,
    qs_ranking INT UNSIGNED NULL,
    the_ranking INT UNSIGNED NULL,
    overview TEXT NULL,
    is_partner BOOLEAN NOT NULL DEFAULT FALSE,
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    metadata JSON NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL DEFAULT NULL,
    INDEX idx_universities_country_id (country_id),
    INDEX idx_universities_active_partner (is_active, is_partner),
    INDEX idx_universities_deleted_at (deleted_at),
    CONSTRAINT fk_universities_country FOREIGN KEY (country_id) REFERENCES countries(id) ON DELETE RESTRICT
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  `CREATE TABLE IF NOT EXISTS university_campuses (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    university_id INT UNSIGNED NOT NULL,
    name VARCHAR(150) NOT NULL,
    city VARCHAR(100) NOT NULL,
    state_or_province VARCHAR(100) NULL,
    address VARCHAR(255) NULL,
    is_main_campus BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_campuses_university_id (university_id),
    INDEX idx_campuses_city (city),
    CONSTRAINT fk_campuses_university FOREIGN KEY (university_id) REFERENCES universities(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  `CREATE TABLE IF NOT EXISTS courses (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    university_id INT UNSIGNED NOT NULL,
    campus_id INT UNSIGNED NULL,
    title VARCHAR(220) NOT NULL,
    slug VARCHAR(220) NOT NULL UNIQUE,
    degree_level ENUM('bachelors', 'masters', 'mba', 'phd', 'diploma', 'certificate') NOT NULL,
    discipline VARCHAR(120) NOT NULL,
    duration_months SMALLINT UNSIGNED NOT NULL,
    study_mode ENUM('full_time', 'part_time', 'hybrid', 'online') NOT NULL DEFAULT 'full_time',
    tuition_fee_amount DECIMAL(12, 2) NOT NULL,
    tuition_fee_currency CHAR(3) NOT NULL,
    tuition_fee_period ENUM('per_year', 'total_program', 'per_semester') NOT NULL DEFAULT 'per_year',
    application_fee_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    application_fee_currency CHAR(3) NOT NULL DEFAULT 'USD',
    overview TEXT NULL,
    curriculum_highlights JSON NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL DEFAULT NULL,
    INDEX idx_courses_university_id (university_id),
    INDEX idx_courses_level_discipline (degree_level, discipline),
    INDEX idx_courses_active (is_active),
    INDEX idx_courses_deleted_at (deleted_at),
    CONSTRAINT fk_courses_university FOREIGN KEY (university_id) REFERENCES universities(id) ON DELETE CASCADE,
    CONSTRAINT fk_courses_campus FOREIGN KEY (campus_id) REFERENCES university_campuses(id) ON DELETE SET NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  `CREATE TABLE IF NOT EXISTS course_requirements (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    course_id BIGINT UNSIGNED NOT NULL,
    requirement_type ENUM('academic', 'english_proficiency', 'standardized_test', 'work_experience', 'document') NOT NULL,
    title VARCHAR(150) NOT NULL,
    minimum_score VARCHAR(80) NULL,
    details TEXT NULL,
    is_mandatory BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_course_requirements_course_id (course_id),
    CONSTRAINT fk_course_requirements_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  `CREATE TABLE IF NOT EXISTS intakes (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    course_id BIGINT UNSIGNED NOT NULL,
    term_name VARCHAR(80) NOT NULL,
    intake_year SMALLINT UNSIGNED NOT NULL,
    start_date DATE NULL,
    application_deadline DATE NULL,
    status ENUM('open', 'closing_soon', 'closed', 'upcoming') NOT NULL DEFAULT 'upcoming',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_intakes_course_id (course_id),
    INDEX idx_intakes_year_status (intake_year, status),
    CONSTRAINT fk_intakes_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  `CREATE TABLE IF NOT EXISTS scholarships (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    country_id INT UNSIGNED NULL,
    university_id INT UNSIGNED NULL,
    title VARCHAR(200) NOT NULL,
    slug VARCHAR(200) NOT NULL UNIQUE,
    funding_type ENUM('full', 'partial', 'tuition_waiver', 'stipend') NOT NULL DEFAULT 'partial',
    amount_value DECIMAL(12, 2) NULL,
    amount_currency CHAR(3) NULL,
    eligibility_summary TEXT NULL,
    application_deadline DATE NULL,
    official_url VARCHAR(500) NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL DEFAULT NULL,
    INDEX idx_scholarships_country_id (country_id),
    INDEX idx_scholarships_university_id (university_id),
    INDEX idx_scholarships_deleted_at (deleted_at),
    CONSTRAINT fk_scholarships_country FOREIGN KEY (country_id) REFERENCES countries(id) ON DELETE SET NULL,
    CONSTRAINT fk_scholarships_university FOREIGN KEY (university_id) REFERENCES universities(id) ON DELETE SET NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  `CREATE TABLE IF NOT EXISTS accommodation_options (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    country_id INT UNSIGNED NOT NULL,
    university_id INT UNSIGNED NULL,
    title VARCHAR(180) NOT NULL,
    accommodation_type ENUM('on_campus', 'private_student_housing', 'homestay', 'shared_apartment') NOT NULL,
    city VARCHAR(100) NOT NULL,
    monthly_cost_min DECIMAL(12, 2) NULL,
    monthly_cost_max DECIMAL(12, 2) NULL,
    currency_code CHAR(3) NOT NULL,
    amenities JSON NULL,
    description TEXT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_accommodation_country_id (country_id),
    INDEX idx_accommodation_university_id (university_id),
    CONSTRAINT fk_accommodation_country FOREIGN KEY (country_id) REFERENCES countries(id) ON DELETE CASCADE,
    CONSTRAINT fk_accommodation_university FOREIGN KEY (university_id) REFERENCES universities(id) ON DELETE SET NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`
];

export async function up(connection) {
  for (const sql of statements) {
    await connection.query(sql);
  }
}

export async function down(connection) {
  const tables = [
    'accommodation_options',
    'scholarships',
    'intakes',
    'course_requirements',
    'courses',
    'university_campuses',
    'universities',
    'countries'
  ];
  for (const table of tables) {
    await connection.query(`DROP TABLE IF EXISTS ${table};`);
  }
}
