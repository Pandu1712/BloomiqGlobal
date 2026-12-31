export const name = '015_razorpay_webhooks';

export const statements = [
  `CREATE TABLE IF NOT EXISTS payment_webhook_events (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    event_id VARCHAR(120) NOT NULL UNIQUE,
    event_type VARCHAR(100) NOT NULL,
    payload JSON NOT NULL,
    processed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_webhook_events_type (event_type)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`
];

export async function up(connection) {
  for (const sql of statements) {
    await connection.query(sql);
  }
}

export async function down(connection) {
  await connection.query('DROP TABLE IF EXISTS payment_webhook_events;');
}
