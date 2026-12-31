import crypto from 'node:crypto';
import { pool, withTransaction } from '../config/db.js';

export const PublicModel = {
  async getPublicSettings() {
    const [rows] = await pool.query(
      `SELECT setting_key, setting_value, value_type
       FROM admin_settings
       WHERE is_public = TRUE`
    );
    const settings = {};
    for (const row of rows) {
      settings[row.setting_key] = row.setting_value;
    }
    return settings;
  },

  async getPageContent(pageKey) {
    const [rows] = await pool.query(
      `SELECT setting_key, setting_value, updated_at
       FROM admin_settings
       WHERE setting_key = ? AND is_public = TRUE
       LIMIT 1`,
      [`page.${pageKey}`]
    );
    return rows[0] || null;
  },

  async getActiveBanners(placement = null) {
    const sql = placement
      ? `SELECT id, title, subtitle, cta_label, cta_url, image_url, placement, display_order
         FROM banners
         WHERE is_active = TRUE AND placement = ?
           AND (starts_at IS NULL OR starts_at <= NOW())
           AND (ends_at IS NULL OR ends_at >= NOW())
         ORDER BY display_order ASC, id DESC`
      : `SELECT id, title, subtitle, cta_label, cta_url, image_url, placement, display_order
         FROM banners
         WHERE is_active = TRUE
           AND (starts_at IS NULL OR starts_at <= NOW())
           AND (ends_at IS NULL OR ends_at >= NOW())
         ORDER BY display_order ASC, id DESC`;
    const [rows] = await pool.query(sql, placement ? [placement] : []);
    return rows;
  },

  async listCountries({ featuredOnly = false, q, region } = {}) {
    const conditions = ['deleted_at IS NULL', 'is_active = TRUE'];
    const params = [];
    if (featuredOnly) conditions.push('is_featured = TRUE');
    if (region) {
      conditions.push('region = ?');
      params.push(region);
    }
    if (q) {
      conditions.push('(name LIKE ? OR summary LIKE ?)');
      params.push(`%${q}%`, `%${q}%`);
    }
    const [rows] = await pool.query(
      `SELECT id, name, slug, iso_code, flag_emoji, currency_code, languages, region, summary,
              study_benefits, estimated_living_expenses, available_intakes, image_url,
              is_featured, information_source, last_verified_at
       FROM countries
       WHERE ${conditions.join(' AND ')}
       ORDER BY display_order ASC, name ASC`,
      params
    );
    return rows;
  },

  async getCountryBySlug(slug) {
    const [rows] = await pool.query(
      `SELECT id, name, slug, iso_code, flag_emoji, currency_code, languages, region, summary,
              study_benefits, education_system, admission_info, visa_overview, work_rights_summary,
              estimated_living_expenses, available_intakes, image_url, information_source, last_verified_at
       FROM countries
       WHERE slug = ? AND deleted_at IS NULL AND is_active = TRUE
       LIMIT 1`,
      [slug]
    );
    if (!rows[0]) return null;
    const country = rows[0];

    const [universities] = await pool.query(
      `SELECT id, name, slug, short_name, city, institution_type, qs_ranking, ranking_source, ranking_year, is_partner, overview
       FROM universities
       WHERE country_id = ? AND deleted_at IS NULL AND is_active = TRUE
       ORDER BY is_featured DESC, name ASC`,
      [country.id]
    );

    const [scholarships] = await pool.query(
      `SELECT id, title, slug, funding_type, amount_value, amount_currency, application_deadline
       FROM scholarships
       WHERE country_id = ? AND deleted_at IS NULL AND is_active = TRUE
       ORDER BY id DESC`,
      [country.id]
    );

    return { ...country, universities, scholarships };
  },

  async compareUniversities(slugs = []) {
    if (!Array.isArray(slugs) || slugs.length === 0) return [];
    const placeholders = slugs.map(() => '?').join(', ');
    const [rows] = await pool.query(
      `SELECT u.id, u.name, u.slug, u.city, u.institution_type, u.qs_ranking, u.the_ranking,
              u.ranking_source, u.ranking_year, u.tuition_summary, u.scholarship_summary,
              u.application_deadlines, u.admission_requirements, u.website_url,
              u.information_source, u.last_verified_at,
              c.name AS country_name, c.slug AS country_slug, c.currency_code
       FROM universities u
       INNER JOIN countries c ON c.id = u.country_id
       WHERE u.slug IN (${placeholders}) AND u.deleted_at IS NULL AND u.is_active = TRUE`,
      slugs.slice(0, 4)
    );
    return rows;
  },

  async listUniversities({
    countrySlug,
    q,
    partner,
    featuredOnly = false,
    page = 1,
    limit = 12
  } = {}) {
    const conditions = ['u.deleted_at IS NULL', 'u.is_active = TRUE'];
    const params = [];

    if (featuredOnly) conditions.push('u.is_featured = TRUE');
    if (partner === 'true') conditions.push('u.is_partner = TRUE');
    if (countrySlug) {
      conditions.push('c.slug = ?');
      params.push(countrySlug);
    }
    if (q) {
      conditions.push('(u.name LIKE ? OR u.overview LIKE ?)');
      params.push(`%${q}%`, `%${q}%`);
    }

    const whereSql = conditions.join(' AND ');
    const offset = (page - 1) * limit;

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total
       FROM universities u
       INNER JOIN countries c ON c.id = u.country_id
       WHERE ${whereSql}`,
      params
    );

    const [rows] = await pool.query(
      `SELECT u.id, u.name, u.slug, u.short_name, u.institution_type, u.qs_ranking, u.the_ranking,
              u.is_partner, u.is_featured, u.overview, u.logo_url,
              c.name AS country_name, c.slug AS country_slug
       FROM universities u
       INNER JOIN countries c ON c.id = u.country_id
       WHERE ${whereSql}
       ORDER BY u.is_featured DESC, u.name ASC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    return { items: rows, total };
  },

  async getUniversityBySlug(slug) {
    const [rows] = await pool.query(
      `SELECT u.*, c.name AS country_name, c.slug AS country_slug
       FROM universities u
       INNER JOIN countries c ON c.id = u.country_id
       WHERE u.slug = ? AND u.deleted_at IS NULL AND u.is_active = TRUE
       LIMIT 1`,
      [slug]
    );
    if (!rows[0]) return null;
    const university = rows[0];

    const [campuses] = await pool.query(
      `SELECT id, name, city, state_or_province, address, is_main_campus
       FROM university_campuses
       WHERE university_id = ?
       ORDER BY is_main_campus DESC, name ASC`,
      [university.id]
    );

    const [courses] = await pool.query(
      `SELECT id, title, slug, degree_level, discipline, duration_months, tuition_fee_amount, tuition_fee_currency
       FROM courses
       WHERE university_id = ? AND deleted_at IS NULL AND is_active = TRUE
       ORDER BY title ASC`,
      [university.id]
    );

    return { ...university, campuses, courses };
  },

  async listCourses({
    countrySlug,
    universitySlug,
    level,
    subject,
    minTuition,
    maxTuition,
    intake,
    q,
    page = 1,
    limit = 12
  } = {}) {
    const conditions = ['co.deleted_at IS NULL', 'co.is_active = TRUE'];
    const params = [];

    if (countrySlug) {
      conditions.push('ct.slug = ?');
      params.push(countrySlug);
    }
    if (universitySlug) {
      conditions.push('u.slug = ?');
      params.push(universitySlug);
    }
    if (level) {
      conditions.push('co.degree_level = ?');
      params.push(level);
    }
    if (subject) {
      conditions.push('co.discipline LIKE ?');
      params.push(`%${subject}%`);
    }
    if (minTuition !== undefined && minTuition !== '') {
      conditions.push('co.tuition_fee_amount >= ?');
      params.push(Number(minTuition));
    }
    if (maxTuition !== undefined && maxTuition !== '') {
      conditions.push('co.tuition_fee_amount <= ?');
      params.push(Number(maxTuition));
    }
    if (intake) {
      conditions.push(
        '(co.intake_summary LIKE ? OR EXISTS (SELECT 1 FROM intakes i WHERE i.course_id = co.id AND i.term_name LIKE ?))'
      );
      params.push(`%${intake}%`, `%${intake}%`);
    }
    if (q) {
      conditions.push('(co.title LIKE ? OR co.discipline LIKE ? OR u.name LIKE ?)');
      params.push(`%${q}%`, `%${q}%`, `%${q}%`);
    }

    const whereSql = conditions.join(' AND ');
    const offset = (page - 1) * limit;

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total
       FROM courses co
       INNER JOIN universities u ON u.id = co.university_id
       INNER JOIN countries ct ON ct.id = u.country_id
       WHERE ${whereSql}`,
      params
    );

    const [rows] = await pool.query(
      `SELECT co.id, co.title, co.slug, co.degree_level, co.discipline, co.duration_months,
              co.study_mode, co.intake_summary, co.tuition_fee_amount, co.tuition_fee_currency,
              co.tuition_fee_period, co.information_source, co.last_verified_at,
              u.name AS university_name, u.slug AS university_slug,
              ct.name AS country_name, ct.slug AS country_slug
       FROM courses co
       INNER JOIN universities u ON u.id = co.university_id
       INNER JOIN countries ct ON ct.id = u.country_id
       WHERE ${whereSql}
       ORDER BY co.id DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    return { items: rows, total };
  },

  async getCourseBySlug(slug) {
    const [rows] = await pool.query(
      `SELECT co.*, u.name AS university_name, u.slug AS university_slug,
              ct.name AS country_name, ct.slug AS country_slug
       FROM courses co
       INNER JOIN universities u ON u.id = co.university_id
       INNER JOIN countries ct ON ct.id = u.country_id
       WHERE co.slug = ? AND co.deleted_at IS NULL AND co.is_active = TRUE
       LIMIT 1`,
      [slug]
    );
    if (!rows[0]) return null;
    const course = rows[0];

    const [requirements] = await pool.query(
      `SELECT id, requirement_type, title, minimum_score, details, is_mandatory
       FROM course_requirements
       WHERE course_id = ?`,
      [course.id]
    );

    const [intakes] = await pool.query(
      `SELECT id, term_name, intake_year, start_date, application_deadline, status
       FROM intakes
       WHERE course_id = ?
       ORDER BY intake_year ASC, start_date ASC`,
      [course.id]
    );

    return { ...course, requirements, intakes };
  },

  async listServiceCategories() {
    const [rows] = await pool.query(
      `SELECT id, name, slug, description, display_order
       FROM service_categories
       WHERE is_active = TRUE
       ORDER BY display_order ASC, name ASC`
    );
    return rows;
  },

  async listServices({ featuredOnly = false } = {}) {
    const where = featuredOnly
      ? 's.deleted_at IS NULL AND s.is_active = TRUE AND s.is_featured = TRUE'
      : 's.deleted_at IS NULL AND s.is_active = TRUE';
    const [rows] = await pool.query(
      `SELECT s.id, s.title, s.slug, s.service_type, s.short_description, s.price_amount,
              s.discount_price, s.currency_code, s.duration_minutes, s.delivery_method,
              s.eligibility, s.required_documents, s.deliverables, s.is_featured, s.is_bookable,
              sc.name AS category_name, sc.slug AS category_slug
       FROM services s
       INNER JOIN service_categories sc ON sc.id = s.category_id
       WHERE ${where}
       ORDER BY s.is_featured DESC, s.price_amount ASC`
    );
    return rows;
  },

  async getServiceBySlug(slug) {
    const [rows] = await pool.query(
      `SELECT s.*, sc.name AS category_name, sc.slug AS category_slug
       FROM services s
       INNER JOIN service_categories sc ON sc.id = s.category_id
       WHERE s.slug = ? AND s.deleted_at IS NULL AND s.is_active = TRUE
       LIMIT 1`,
      [slug]
    );
    return rows[0] || null;
  },

  async listScholarships() {
    const [rows] = await pool.query(
      `SELECT s.id, s.title, s.slug, s.funding_type, s.amount_value, s.amount_currency,
              s.eligibility_summary, s.application_deadline, s.official_url,
              c.name AS country_name, u.name AS university_name
       FROM scholarships s
       LEFT JOIN countries c ON c.id = s.country_id
       LEFT JOIN universities u ON u.id = s.university_id
       WHERE s.deleted_at IS NULL AND s.is_active = TRUE
       ORDER BY s.id DESC`
    );
    return rows;
  },

  async listTestimonials({ featuredOnly = false } = {}) {
    const where = featuredOnly
      ? 'deleted_at IS NULL AND is_published = TRUE AND is_featured = TRUE'
      : 'deleted_at IS NULL AND is_published = TRUE';
    const [rows] = await pool.query(
      `SELECT id, student_name, student_city, destination_country, university_name, program_name, quote, rating, avatar_url
       FROM testimonials
       WHERE ${where}
       ORDER BY is_featured DESC, id DESC`
    );
    return rows;
  },

  async listBlogs({ page = 1, limit = 9 } = {}) {
    const offset = (page - 1) * limit;
    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total FROM blog_posts WHERE deleted_at IS NULL AND status = 'published'`
    );
    const [rows] = await pool.query(
      `SELECT id, title, slug, excerpt, cover_image_url, category, tags, published_at
       FROM blog_posts
       WHERE deleted_at IS NULL AND status = 'published'
       ORDER BY published_at DESC, id DESC
       LIMIT ? OFFSET ?`,
      [limit, offset]
    );
    return { items: rows, total };
  },

  async getBlogBySlug(slug) {
    const [rows] = await pool.query(
      `SELECT id, title, slug, excerpt, content, cover_image_url, category, tags, published_at
       FROM blog_posts
       WHERE slug = ? AND deleted_at IS NULL AND status = 'published'
       LIMIT 1`,
      [slug]
    );
    return rows[0] || null;
  },

  async listFaqs() {
    const [rows] = await pool.query(
      `SELECT id, category, question, answer
       FROM faqs
       WHERE deleted_at IS NULL AND is_published = TRUE
       ORDER BY display_order ASC, id ASC`
    );
    return rows;
  },

  async createContactMessage({ full_name, email, phone, subject, message }) {
    const [result] = await pool.query(
      `INSERT INTO contact_messages (full_name, email, phone, subject, message)
       VALUES (?, ?, ?, ?, ?)`,
      [full_name, email, phone || null, subject, message]
    );
    return result.insertId;
  },

  async subscribeNewsletter({ email, full_name, source }) {
    await pool.query(
      `INSERT INTO newsletter_subscribers (email, full_name, source, status)
       VALUES (?, ?, ?, 'subscribed')
       ON DUPLICATE KEY UPDATE status = 'subscribed', full_name = COALESCE(VALUES(full_name), full_name), unsubscribed_at = NULL`,
      [email, full_name || null, source || 'website_footer']
    );
  },

  async createFreeConsultation({
    full_name,
    email,
    phone,
    city,
    preferred_country,
    preferred_intake,
    preferred_date,
    message
  }) {
    return withTransaction(async (connection) => {
      const leadCode = `LEAD-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      const [sourceRows] = await connection.query(
        `SELECT id FROM lead_sources WHERE slug = 'free_consultation' LIMIT 1`
      );
      const sourceId = sourceRows[0]?.id || null;

      const [leadRes] = await connection.query(
        `INSERT INTO leads (lead_code, source_id, full_name, email, phone, city, preferred_country, preferred_intake, status, message)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'consultation_booked', ?)`,
        [
          leadCode,
          sourceId,
          full_name,
          email,
          phone,
          city || null,
          preferred_country || null,
          preferred_intake || null,
          message || null
        ]
      );

      const start = preferred_date
        ? new Date(preferred_date)
        : new Date(Date.now() + 24 * 60 * 60 * 1000);
      const end = new Date(start.getTime() + 30 * 60 * 1000);

      const [apptRes] = await connection.query(
        `INSERT INTO appointments (guest_name, guest_email, guest_phone, appointment_type, scheduled_start, scheduled_end, status)
         VALUES (?, ?, ?, 'free_discovery', ?, ?, 'scheduled')`,
        [full_name, email, phone, start, end]
      );

      return { leadId: leadRes.insertId, leadCode, appointmentId: apptRes.insertId };
    });
  },

  async createStudyEnquiry({
    full_name,
    email,
    phone,
    preferred_country,
    preferred_intake,
    message
  }) {
    const leadCode = `LEAD-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const [sourceRows] = await pool.query(
      `SELECT id FROM lead_sources WHERE slug = 'website_enquiry' LIMIT 1`
    );
    const [res] = await pool.query(
      `INSERT INTO leads (lead_code, source_id, full_name, email, phone, preferred_country, preferred_intake, status, message)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'new', ?)`,
      [
        leadCode,
        sourceRows[0]?.id || null,
        full_name,
        email,
        phone,
        preferred_country || null,
        preferred_intake || null,
        message || null
      ]
    );
    return { leadId: res.insertId, leadCode };
  }
};
