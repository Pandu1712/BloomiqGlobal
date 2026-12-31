import { pool } from '../config/db.js';

export const AdminServicesModel = {
  async listServices() {
    const [rows] = await pool.query(
      `SELECT s.*, sc.name AS category_name
       FROM services s
       INNER JOIN service_categories sc ON sc.id = s.category_id
       WHERE s.deleted_at IS NULL
       ORDER BY s.id DESC`
    );
    return rows;
  },

  async createService(data) {
    const [res] = await pool.query(
      `INSERT INTO services (
        category_id, title, slug, service_type, short_description, full_description,
        price_amount, discount_price, currency_code, duration_minutes, delivery_method,
        eligibility, required_documents, deliverables, is_featured, is_bookable, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.category_id,
        data.title,
        data.slug,
        data.service_type,
        data.short_description || null,
        data.full_description || null,
        data.price_amount,
        data.discount_price ?? null,
        (data.currency_code || 'INR').toUpperCase(),
        data.duration_minutes ?? 30,
        data.delivery_method || 'online',
        data.eligibility || null,
        data.required_documents ? JSON.stringify(data.required_documents) : null,
        data.deliverables ? JSON.stringify(data.deliverables) : null,
        data.is_featured ?? false,
        data.is_bookable ?? true,
        data.is_active ?? true
      ]
    );
    const [rows] = await pool.query(`SELECT * FROM services WHERE id = ?`, [res.insertId]);
    return rows[0];
  },

  async updateService(id, data) {
    await pool.query(
      `UPDATE services SET
        category_id = COALESCE(?, category_id),
        title = COALESCE(?, title),
        service_type = COALESCE(?, service_type),
        short_description = COALESCE(?, short_description),
        full_description = COALESCE(?, full_description),
        price_amount = COALESCE(?, price_amount),
        discount_price = COALESCE(?, discount_price),
        duration_minutes = COALESCE(?, duration_minutes),
        delivery_method = COALESCE(?, delivery_method),
        eligibility = COALESCE(?, eligibility),
        is_bookable = COALESCE(?, is_bookable),
        is_active = COALESCE(?, is_active)
       WHERE id = ? AND deleted_at IS NULL`,
      [
        data.category_id ?? null,
        data.title ?? null,
        data.service_type ?? null,
        data.short_description ?? null,
        data.full_description ?? null,
        data.price_amount ?? null,
        data.discount_price ?? null,
        data.duration_minutes ?? null,
        data.delivery_method ?? null,
        data.eligibility ?? null,
        data.is_bookable ?? null,
        data.is_active ?? null,
        id
      ]
    );
    const [rows] = await pool.query(`SELECT * FROM services WHERE id = ? AND deleted_at IS NULL`, [
      id
    ]);
    return rows[0] || null;
  },

  async listSlots() {
    const [rows] = await pool.query(
      `SELECT * FROM appointment_slots ORDER BY slot_date DESC, start_time ASC LIMIT 100`
    );
    return rows;
  },

  async createSlot(data) {
    const [res] = await pool.query(
      `INSERT INTO appointment_slots (
        counsellor_user_id, slot_date, start_time, end_time, consultation_mode, max_bookings, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        data.counsellor_user_id ?? null,
        data.slot_date,
        data.start_time,
        data.end_time,
        data.consultation_mode || 'online',
        data.max_bookings ?? 1,
        data.is_active ?? true
      ]
    );
    const [rows] = await pool.query(`SELECT * FROM appointment_slots WHERE id = ?`, [res.insertId]);
    return rows[0];
  },

  async updateSlot(id, data) {
    await pool.query(
      `UPDATE appointment_slots SET
        is_active = COALESCE(?, is_active),
        max_bookings = COALESCE(?, max_bookings),
        consultation_mode = COALESCE(?, consultation_mode)
       WHERE id = ?`,
      [data.is_active ?? null, data.max_bookings ?? null, data.consultation_mode ?? null, id]
    );
    const [rows] = await pool.query(`SELECT * FROM appointment_slots WHERE id = ?`, [id]);
    return rows[0] || null;
  },

  async deleteSlot(id) {
    const [res] = await pool.query(
      `DELETE FROM appointment_slots WHERE id = ? AND booked_count = 0`,
      [id]
    );
    return res.affectedRows > 0;
  }
};
