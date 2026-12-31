export const name = '012_services_and_slots';

export const statements = [
  `ALTER TABLE services
    ADD COLUMN discount_price DECIMAL(12, 2) NULL AFTER price_amount,
    ADD COLUMN delivery_method ENUM('online', 'phone', 'in_person', 'hybrid') NOT NULL DEFAULT 'online' AFTER duration_minutes,
    ADD COLUMN eligibility TEXT NULL AFTER full_description,
    ADD COLUMN required_documents JSON NULL AFTER eligibility,
    ADD COLUMN is_bookable BOOLEAN NOT NULL DEFAULT TRUE AFTER is_featured;`,

  `CREATE TABLE IF NOT EXISTS appointment_slots (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    counsellor_user_id BIGINT UNSIGNED NULL,
    slot_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    consultation_mode ENUM('online', 'phone', 'in_person') NOT NULL DEFAULT 'online',
    max_bookings TINYINT UNSIGNED NOT NULL DEFAULT 1,
    booked_count TINYINT UNSIGNED NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_appointment_slots_date_active (slot_date, is_active),
    CONSTRAINT fk_appointment_slots_counsellor FOREIGN KEY (counsellor_user_id) REFERENCES users(id) ON DELETE SET NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  `ALTER TABLE appointments
    ADD COLUMN slot_id BIGINT UNSIGNED NULL AFTER booking_id,
    ADD CONSTRAINT fk_appointments_slot FOREIGN KEY (slot_id) REFERENCES appointment_slots(id) ON DELETE SET NULL;`
];

export async function up(connection) {
  for (const sql of statements) {
    await connection.query(sql);
  }
}

export async function down(connection) {
  await connection.query('ALTER TABLE appointments DROP FOREIGN KEY fk_appointments_slot;');
  await connection.query('ALTER TABLE appointments DROP COLUMN slot_id;');
  await connection.query('DROP TABLE IF EXISTS appointment_slots;');
}
