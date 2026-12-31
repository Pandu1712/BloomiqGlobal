import { pool } from '../config/db.js';

export const AdminCatalogueModel = {
  async listCountries() {
    const [rows] = await pool.query(
      `SELECT * FROM countries WHERE deleted_at IS NULL ORDER BY display_order ASC, name ASC`
    );
    return rows;
  },

  async createCountry(data) {
    const [res] = await pool.query(
      `INSERT INTO countries (
        name, slug, iso_code, flag_emoji, currency_code, languages, region, summary,
        study_benefits, education_system, admission_info, visa_overview, work_rights_summary,
        estimated_living_expenses, available_intakes, image_url, is_featured, is_active,
        information_source, last_verified_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.name,
        data.slug,
        data.iso_code.toUpperCase(),
        data.flag_emoji || null,
        data.currency_code.toUpperCase(),
        data.languages || null,
        data.region || null,
        data.summary || null,
        data.study_benefits ? JSON.stringify(data.study_benefits) : null,
        data.education_system || null,
        data.admission_info || null,
        data.visa_overview || null,
        data.work_rights_summary || null,
        data.estimated_living_expenses || null,
        data.available_intakes || null,
        data.image_url || null,
        data.is_featured ?? false,
        data.is_active ?? false,
        data.information_source || null,
        data.last_verified_at ? new Date(data.last_verified_at) : null
      ]
    );
    const [rows] = await pool.query(`SELECT * FROM countries WHERE id = ?`, [res.insertId]);
    return rows[0];
  },

  async updateCountry(id, data) {
    await pool.query(
      `UPDATE countries SET
        name = COALESCE(?, name),
        iso_code = COALESCE(?, iso_code),
        flag_emoji = COALESCE(?, flag_emoji),
        currency_code = COALESCE(?, currency_code),
        languages = COALESCE(?, languages),
        region = COALESCE(?, region),
        summary = COALESCE(?, summary),
        study_benefits = COALESCE(?, study_benefits),
        education_system = COALESCE(?, education_system),
        admission_info = COALESCE(?, admission_info),
        visa_overview = COALESCE(?, visa_overview),
        work_rights_summary = COALESCE(?, work_rights_summary),
        estimated_living_expenses = COALESCE(?, estimated_living_expenses),
        available_intakes = COALESCE(?, available_intakes),
        image_url = COALESCE(?, image_url),
        is_featured = COALESCE(?, is_featured),
        is_active = COALESCE(?, is_active),
        information_source = COALESCE(?, information_source),
        last_verified_at = COALESCE(?, last_verified_at)
       WHERE id = ? AND deleted_at IS NULL`,
      [
        data.name ?? null,
        data.iso_code ? data.iso_code.toUpperCase() : null,
        data.flag_emoji ?? null,
        data.currency_code ? data.currency_code.toUpperCase() : null,
        data.languages ?? null,
        data.region ?? null,
        data.summary ?? null,
        data.study_benefits ? JSON.stringify(data.study_benefits) : null,
        data.education_system ?? null,
        data.admission_info ?? null,
        data.visa_overview ?? null,
        data.work_rights_summary ?? null,
        data.estimated_living_expenses ?? null,
        data.available_intakes ?? null,
        data.image_url ?? null,
        data.is_featured ?? null,
        data.is_active ?? null,
        data.information_source ?? null,
        data.last_verified_at ? new Date(data.last_verified_at) : null,
        id
      ]
    );
    const [rows] = await pool.query(`SELECT * FROM countries WHERE id = ? AND deleted_at IS NULL`, [
      id
    ]);
    return rows[0] || null;
  },

  async listUniversities() {
    const [rows] = await pool.query(
      `SELECT u.*, c.name AS country_name
       FROM universities u
       INNER JOIN countries c ON c.id = u.country_id
       WHERE u.deleted_at IS NULL
       ORDER BY u.id DESC`
    );
    return rows;
  },

  async createUniversity(data) {
    const [res] = await pool.query(
      `INSERT INTO universities (
        country_id, name, slug, short_name, city, institution_type, website_url, logo_url, banner_url,
        gallery_images, qs_ranking, the_ranking, ranking_source, ranking_year, overview,
        admission_requirements, tuition_summary, scholarship_summary, application_deadlines,
        is_partner, is_featured, is_active, information_source, last_verified_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.country_id,
        data.name,
        data.slug,
        data.short_name || null,
        data.city || null,
        data.institution_type || 'public',
        data.website_url || null,
        data.logo_url || null,
        data.banner_url || null,
        data.gallery_images ? JSON.stringify(data.gallery_images) : null,
        data.qs_ranking ?? null,
        data.the_ranking ?? null,
        data.ranking_source || null,
        data.ranking_year ?? null,
        data.overview || null,
        data.admission_requirements || null,
        data.tuition_summary || null,
        data.scholarship_summary || null,
        data.application_deadlines || null,
        data.is_partner ?? false,
        data.is_featured ?? false,
        data.is_active ?? false,
        data.information_source || null,
        data.last_verified_at ? new Date(data.last_verified_at) : null
      ]
    );
    const [rows] = await pool.query(`SELECT * FROM universities WHERE id = ?`, [res.insertId]);
    return rows[0];
  },

  async updateUniversity(id, data) {
    await pool.query(
      `UPDATE universities SET
        country_id = COALESCE(?, country_id),
        name = COALESCE(?, name),
        city = COALESCE(?, city),
        website_url = COALESCE(?, website_url),
        qs_ranking = COALESCE(?, qs_ranking),
        ranking_source = COALESCE(?, ranking_source),
        ranking_year = COALESCE(?, ranking_year),
        overview = COALESCE(?, overview),
        admission_requirements = COALESCE(?, admission_requirements),
        tuition_summary = COALESCE(?, tuition_summary),
        scholarship_summary = COALESCE(?, scholarship_summary),
        application_deadlines = COALESCE(?, application_deadlines),
        is_partner = COALESCE(?, is_partner),
        is_featured = COALESCE(?, is_featured),
        is_active = COALESCE(?, is_active),
        information_source = COALESCE(?, information_source),
        last_verified_at = COALESCE(?, last_verified_at)
       WHERE id = ? AND deleted_at IS NULL`,
      [
        data.country_id ?? null,
        data.name ?? null,
        data.city ?? null,
        data.website_url ?? null,
        data.qs_ranking ?? null,
        data.ranking_source ?? null,
        data.ranking_year ?? null,
        data.overview ?? null,
        data.admission_requirements ?? null,
        data.tuition_summary ?? null,
        data.scholarship_summary ?? null,
        data.application_deadlines ?? null,
        data.is_partner ?? null,
        data.is_featured ?? null,
        data.is_active ?? null,
        data.information_source ?? null,
        data.last_verified_at ? new Date(data.last_verified_at) : null,
        id
      ]
    );
    const [rows] = await pool.query(
      `SELECT * FROM universities WHERE id = ? AND deleted_at IS NULL`,
      [id]
    );
    return rows[0] || null;
  },

  async listCourses() {
    const [rows] = await pool.query(
      `SELECT co.*, u.name AS university_name
       FROM courses co
       INNER JOIN universities u ON u.id = co.university_id
       WHERE co.deleted_at IS NULL
       ORDER BY co.id DESC`
    );
    return rows;
  },

  async createCourse(data) {
    const [res] = await pool.query(
      `INSERT INTO courses (
        university_id, campus_id, title, slug, degree_level, discipline, duration_months,
        study_mode, intake_summary, tuition_fee_amount, tuition_fee_currency, tuition_fee_period,
        application_fee_amount, application_fee_currency, overview, academic_requirements,
        english_requirements, other_requirements, is_active, information_source, last_verified_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.university_id,
        data.campus_id ?? null,
        data.title,
        data.slug,
        data.degree_level,
        data.discipline,
        data.duration_months,
        data.study_mode || 'full_time',
        data.intake_summary || null,
        data.tuition_fee_amount,
        data.tuition_fee_currency.toUpperCase(),
        data.tuition_fee_period || 'per_year',
        data.application_fee_amount ?? 0,
        (data.application_fee_currency || data.tuition_fee_currency).toUpperCase(),
        data.overview || null,
        data.academic_requirements || null,
        data.english_requirements || null,
        data.other_requirements || null,
        data.is_active ?? false,
        data.information_source || null,
        data.last_verified_at ? new Date(data.last_verified_at) : null
      ]
    );
    const [rows] = await pool.query(`SELECT * FROM courses WHERE id = ?`, [res.insertId]);
    return rows[0];
  },

  async updateCourse(id, data) {
    await pool.query(
      `UPDATE courses SET
        title = COALESCE(?, title),
        degree_level = COALESCE(?, degree_level),
        discipline = COALESCE(?, discipline),
        duration_months = COALESCE(?, duration_months),
        intake_summary = COALESCE(?, intake_summary),
        tuition_fee_amount = COALESCE(?, tuition_fee_amount),
        tuition_fee_currency = COALESCE(?, tuition_fee_currency),
        overview = COALESCE(?, overview),
        academic_requirements = COALESCE(?, academic_requirements),
        english_requirements = COALESCE(?, english_requirements),
        other_requirements = COALESCE(?, other_requirements),
        is_active = COALESCE(?, is_active),
        information_source = COALESCE(?, information_source),
        last_verified_at = COALESCE(?, last_verified_at)
       WHERE id = ? AND deleted_at IS NULL`,
      [
        data.title ?? null,
        data.degree_level ?? null,
        data.discipline ?? null,
        data.duration_months ?? null,
        data.intake_summary ?? null,
        data.tuition_fee_amount ?? null,
        data.tuition_fee_currency ? data.tuition_fee_currency.toUpperCase() : null,
        data.overview ?? null,
        data.academic_requirements ?? null,
        data.english_requirements ?? null,
        data.other_requirements ?? null,
        data.is_active ?? null,
        data.information_source ?? null,
        data.last_verified_at ? new Date(data.last_verified_at) : null,
        id
      ]
    );
    const [rows] = await pool.query(`SELECT * FROM courses WHERE id = ? AND deleted_at IS NULL`, [
      id
    ]);
    return rows[0] || null;
  },

  async setPublishState({ table, id, isActive }) {
    const allowed = new Set(['countries', 'universities', 'courses']);
    if (!allowed.has(table)) throw new Error('Invalid catalogue table');
    const [res] = await pool.query(
      `UPDATE ${table} SET is_active = ? WHERE id = ? AND deleted_at IS NULL`,
      [isActive, id]
    );
    return res.affectedRows > 0;
  },

  async createIntake(courseId, data) {
    const [res] = await pool.query(
      `INSERT INTO intakes (course_id, term_name, intake_year, start_date, application_deadline, status)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        courseId,
        data.term_name,
        data.intake_year,
        data.start_date || null,
        data.application_deadline || null,
        data.status || 'upcoming'
      ]
    );
    const [rows] = await pool.query(`SELECT * FROM intakes WHERE id = ?`, [res.insertId]);
    return rows[0];
  },

  async deleteIntake(id) {
    const [res] = await pool.query(`DELETE FROM intakes WHERE id = ?`, [id]);
    return res.affectedRows > 0;
  },

  async createRequirement(courseId, data) {
    const [res] = await pool.query(
      `INSERT INTO course_requirements (course_id, requirement_type, title, minimum_score, details, is_mandatory)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        courseId,
        data.requirement_type,
        data.title,
        data.minimum_score || null,
        data.details || null,
        data.is_mandatory ?? true
      ]
    );
    const [rows] = await pool.query(`SELECT * FROM course_requirements WHERE id = ?`, [
      res.insertId
    ]);
    return rows[0];
  },

  async deleteRequirement(id) {
    const [res] = await pool.query(`DELETE FROM course_requirements WHERE id = ?`, [id]);
    return res.affectedRows > 0;
  }
};
