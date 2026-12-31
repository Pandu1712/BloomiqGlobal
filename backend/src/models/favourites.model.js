import { pool } from '../config/db.js';

export const FavouritesModel = {
  async listByUser(userId) {
    const [rows] = await pool.query(
      `SELECT id, entity_type, entity_id, created_at
       FROM student_favourites
       WHERE user_id = ?
       ORDER BY created_at DESC`,
      [userId]
    );
    return rows;
  },

  async add({ userId, entityType, entityId }) {
    await pool.query(
      `INSERT IGNORE INTO student_favourites (user_id, entity_type, entity_id)
       VALUES (?, ?, ?)`,
      [userId, entityType, entityId]
    );
  },

  async remove({ userId, entityType, entityId }) {
    const [res] = await pool.query(
      `DELETE FROM student_favourites
       WHERE user_id = ? AND entity_type = ? AND entity_id = ?`,
      [userId, entityType, entityId]
    );
    return res.affectedRows > 0;
  }
};
