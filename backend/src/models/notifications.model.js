import { pool } from '../config/db.js';

export const NotificationsModel = {
  async listForUser(userId, limit = 30) {
    const [notifications] = await pool.query(
      `SELECT id, title, message, channel, category, action_url, is_read, read_at, created_at
       FROM notifications
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT ?`,
      [userId, limit]
    );
    const [[{ unreadCount }]] = await pool.query(
      `SELECT COUNT(*) AS unreadCount FROM notifications WHERE user_id = ? AND is_read = FALSE`,
      [userId]
    );
    return { notifications, unreadCount: Number(unreadCount || 0) };
  },

  async markRead({ userId, notificationId }) {
    const [res] = await pool.query(
      `UPDATE notifications SET is_read = TRUE, read_at = NOW()
       WHERE id = ? AND user_id = ? AND is_read = FALSE`,
      [notificationId, userId]
    );
    return res.affectedRows > 0;
  },

  async markAllRead(userId) {
    await pool.query(
      `UPDATE notifications SET is_read = TRUE, read_at = NOW()
       WHERE user_id = ? AND is_read = FALSE`,
      [userId]
    );
  }
};
