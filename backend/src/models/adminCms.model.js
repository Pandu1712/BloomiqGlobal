import { pool } from '../config/db.js';

export const AdminCmsModel = {
  async listBanners() {
    const [rows] = await pool.query(
      `SELECT * FROM banners ORDER BY placement ASC, display_order ASC, id DESC`
    );
    return rows;
  },

  async createBanner({
    title,
    subtitle,
    cta_label,
    cta_url,
    image_url,
    placement,
    display_order,
    is_active
  }) {
    const [res] = await pool.query(
      `INSERT INTO banners (title, subtitle, cta_label, cta_url, image_url, placement, display_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title,
        subtitle || null,
        cta_label || null,
        cta_url || null,
        image_url || null,
        placement,
        display_order ?? 0,
        is_active ?? true
      ]
    );
    const [rows] = await pool.query(`SELECT * FROM banners WHERE id = ?`, [res.insertId]);
    return rows[0];
  },

  async updateBanner(id, payload) {
    await pool.query(
      `UPDATE banners
       SET title = COALESCE(?, title),
           subtitle = COALESCE(?, subtitle),
           cta_label = COALESCE(?, cta_label),
           cta_url = COALESCE(?, cta_url),
           image_url = COALESCE(?, image_url),
           placement = COALESCE(?, placement),
           display_order = COALESCE(?, display_order),
           is_active = COALESCE(?, is_active)
       WHERE id = ?`,
      [
        payload.title ?? null,
        payload.subtitle ?? null,
        payload.cta_label ?? null,
        payload.cta_url ?? null,
        payload.image_url ?? null,
        payload.placement ?? null,
        payload.display_order ?? null,
        payload.is_active ?? null,
        id
      ]
    );
    const [rows] = await pool.query(`SELECT * FROM banners WHERE id = ?`, [id]);
    return rows[0] || null;
  },

  async deleteBanner(id) {
    const [res] = await pool.query(`DELETE FROM banners WHERE id = ?`, [id]);
    return res.affectedRows > 0;
  },

  async upsertPageContent({ pageKey, contentJson, updatedByUserId }) {
    await pool.query(
      `INSERT INTO admin_settings (setting_key, setting_value, value_type, setting_group, is_public, updated_by_user_id)
       VALUES (?, ?, 'json', 'cms_pages', TRUE, ?)
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), updated_by_user_id = VALUES(updated_by_user_id)`,
      [`page.${pageKey}`, JSON.stringify(contentJson), updatedByUserId]
    );
  },

  async setFeaturedFlag({ entity, id, isFeatured }) {
    const allowedTables = new Set(['countries', 'universities', 'services', 'testimonials']);
    if (!allowedTables.has(entity)) {
      throw new Error('Invalid entity for featured flag');
    }
    const [res] = await pool.query(
      `UPDATE ${entity} SET is_featured = ? WHERE id = ? AND deleted_at IS NULL`,
      [isFeatured, id]
    );
    return res.affectedRows > 0;
  },

  async listBlogs() {
    const [rows] = await pool.query(
      `SELECT * FROM blog_posts WHERE deleted_at IS NULL ORDER BY id DESC`
    );
    return rows;
  },

  async createBlog({ authorUserId, title, slug, excerpt, content, category, status }) {
    const [res] = await pool.query(
      `INSERT INTO blog_posts (author_user_id, title, slug, excerpt, content, category, status, published_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        authorUserId,
        title,
        slug,
        excerpt || null,
        content,
        category || null,
        status || 'published',
        status === 'published' ? new Date() : null
      ]
    );
    const [rows] = await pool.query(`SELECT * FROM blog_posts WHERE id = ?`, [res.insertId]);
    return rows[0];
  },

  async deleteBlog(id) {
    const [res] = await pool.query(`UPDATE blog_posts SET deleted_at = NOW() WHERE id = ?`, [id]);
    return res.affectedRows > 0;
  },

  async listTestimonials() {
    const [rows] = await pool.query(
      `SELECT * FROM testimonials WHERE deleted_at IS NULL ORDER BY id DESC`
    );
    return rows;
  },

  async createTestimonial(data) {
    const [res] = await pool.query(
      `INSERT INTO testimonials (student_name, student_city, destination_country, university_name, quote, rating, is_featured, is_published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.student_name,
        data.student_city || null,
        data.destination_country || null,
        data.university_name || null,
        data.quote,
        data.rating ?? 5,
        data.is_featured ?? false,
        data.is_published ?? true
      ]
    );
    const [rows] = await pool.query(`SELECT * FROM testimonials WHERE id = ?`, [res.insertId]);
    return rows[0];
  },

  async deleteTestimonial(id) {
    const [res] = await pool.query(`UPDATE testimonials SET deleted_at = NOW() WHERE id = ?`, [id]);
    return res.affectedRows > 0;
  },

  async listFaqs() {
    const [rows] = await pool.query(
      `SELECT * FROM faqs WHERE deleted_at IS NULL ORDER BY display_order ASC, id DESC`
    );
    return rows;
  },

  async createFaq(data) {
    const [res] = await pool.query(
      `INSERT INTO faqs (category, question, answer, display_order, is_published)
       VALUES (?, ?, ?, ?, ?)`,
      [
        data.category || 'general',
        data.question,
        data.answer,
        data.display_order ?? 0,
        data.is_published ?? true
      ]
    );
    const [rows] = await pool.query(`SELECT * FROM faqs WHERE id = ?`, [res.insertId]);
    return rows[0];
  },

  async deleteFaq(id) {
    const [res] = await pool.query(`UPDATE faqs SET deleted_at = NOW() WHERE id = ?`, [id]);
    return res.affectedRows > 0;
  }
};
