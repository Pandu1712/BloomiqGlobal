import { z } from 'zod';

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const createCountrySchema = {
  body: z.object({
    name: z.string().trim().min(2).max(120),
    slug: z.string().trim().regex(slugRegex, 'Slug must be lowercase kebab-case'),
    iso_code: z.string().trim().length(2),
    flag_emoji: z.string().trim().max(16).optional(),
    currency_code: z.string().trim().length(3),
    languages: z.string().trim().max(200).optional(),
    region: z.string().trim().max(80).optional(),
    summary: z.string().trim().optional(),
    study_benefits: z.array(z.string().trim()).optional(),
    education_system: z.string().trim().optional(),
    admission_info: z.string().trim().optional(),
    visa_overview: z.string().trim().optional(),
    work_rights_summary: z.string().trim().optional(),
    estimated_living_expenses: z.string().trim().max(200).optional(),
    available_intakes: z.string().trim().max(200).optional(),
    image_url: z.string().trim().max(500).optional(),
    is_featured: z.boolean().optional(),
    is_active: z.boolean().optional(),
    information_source: z.string().trim().max(300).optional(),
    last_verified_at: z.string().optional()
  })
};

export const updateCountrySchema = {
  params: z.object({ id: z.coerce.number().int().positive() }),
  body: createCountrySchema.body.partial()
};

export const createUniversitySchema = {
  body: z.object({
    country_id: z.coerce.number().int().positive(),
    name: z.string().trim().min(2).max(200),
    slug: z.string().trim().regex(slugRegex),
    short_name: z.string().trim().max(64).optional(),
    city: z.string().trim().max(120).optional(),
    institution_type: z.enum(['public', 'private', 'research', 'applied_sciences']).optional(),
    website_url: z.string().trim().url().optional(),
    logo_url: z.string().trim().max(500).optional(),
    banner_url: z.string().trim().max(500).optional(),
    gallery_images: z.array(z.string().trim()).optional(),
    qs_ranking: z.coerce.number().int().positive().optional(),
    the_ranking: z.coerce.number().int().positive().optional(),
    ranking_source: z.string().trim().max(150).optional(),
    ranking_year: z.coerce.number().int().min(1990).max(2100).optional(),
    overview: z.string().trim().optional(),
    admission_requirements: z.string().trim().optional(),
    tuition_summary: z.string().trim().optional(),
    scholarship_summary: z.string().trim().optional(),
    application_deadlines: z.string().trim().optional(),
    is_partner: z.boolean().optional(),
    is_featured: z.boolean().optional(),
    is_active: z.boolean().optional(),
    information_source: z.string().trim().max(300).optional(),
    last_verified_at: z.string().optional()
  })
};

export const updateUniversitySchema = {
  params: z.object({ id: z.coerce.number().int().positive() }),
  body: createUniversitySchema.body.partial()
};

export const createCourseSchema = {
  body: z.object({
    university_id: z.coerce.number().int().positive(),
    campus_id: z.coerce.number().int().positive().optional(),
    title: z.string().trim().min(2).max(220),
    slug: z.string().trim().regex(slugRegex),
    degree_level: z.enum(['bachelors', 'masters', 'mba', 'phd', 'diploma', 'certificate']),
    discipline: z.string().trim().min(2).max(120),
    duration_months: z.coerce.number().int().positive(),
    study_mode: z.enum(['full_time', 'part_time', 'hybrid', 'online']).optional(),
    intake_summary: z.string().trim().max(200).optional(),
    tuition_fee_amount: z.coerce.number().nonnegative(),
    tuition_fee_currency: z.string().trim().length(3),
    tuition_fee_period: z.enum(['per_year', 'total_program', 'per_semester']).optional(),
    application_fee_amount: z.coerce.number().nonnegative().optional(),
    application_fee_currency: z.string().trim().length(3).optional(),
    overview: z.string().trim().optional(),
    academic_requirements: z.string().trim().optional(),
    english_requirements: z.string().trim().optional(),
    other_requirements: z.string().trim().optional(),
    is_active: z.boolean().optional(),
    information_source: z.string().trim().max(300).optional(),
    last_verified_at: z.string().optional()
  })
};

export const updateCourseSchema = {
  params: z.object({ id: z.coerce.number().int().positive() }),
  body: createCourseSchema.body.partial()
};

export const publishToggleSchema = {
  params: z.object({ id: z.coerce.number().int().positive() }),
  body: z.object({ is_active: z.boolean() })
};

export const createIntakeSchema = {
  params: z.object({ courseId: z.coerce.number().int().positive() }),
  body: z.object({
    term_name: z.string().trim().min(2).max(80),
    intake_year: z.coerce.number().int().min(2024).max(2040),
    start_date: z.string().optional(),
    application_deadline: z.string().optional(),
    status: z.enum(['open', 'closing_soon', 'closed', 'upcoming']).optional()
  })
};

export const createRequirementSchema = {
  params: z.object({ courseId: z.coerce.number().int().positive() }),
  body: z.object({
    requirement_type: z.enum([
      'academic',
      'english_proficiency',
      'standardized_test',
      'work_experience',
      'document'
    ]),
    title: z.string().trim().min(2).max(150),
    minimum_score: z.string().trim().max(80).optional(),
    details: z.string().trim().optional(),
    is_mandatory: z.boolean().optional()
  })
};
