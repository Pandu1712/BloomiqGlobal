import { z } from 'zod';

export const updateStudentProfileSchema = {
  body: z.object({
    full_name: z.string().trim().min(2).max(150).optional(),
    phone: z.string().trim().min(7).max(30).optional(),
    date_of_birth: z.string().optional(),
    gender: z.enum(['male', 'female', 'non_binary', 'prefer_not_to_say']).optional(),
    nationality: z.string().trim().max(100).optional(),
    passport_number_masked: z.string().trim().max(32).optional(),
    passport_expiry: z.string().optional(),
    current_city: z.string().trim().max(100).optional(),
    current_state: z.string().trim().max(100).optional(),
    guardian_name: z.string().trim().max(150).optional(),
    guardian_phone: z.string().trim().max(30).optional(),
    address: z
      .object({
        line_1: z.string().trim().min(2).max(255),
        line_2: z.string().trim().max(255).optional(),
        city: z.string().trim().min(2).max(100),
        state: z.string().trim().min(2).max(100),
        postal_code: z.string().trim().min(3).max(20),
        country: z.string().trim().default('India')
      })
      .optional(),
    preferences: z
      .object({
        preferred_countries: z.array(z.string().trim()).optional(),
        preferred_courses: z.array(z.string().trim()).optional(),
        preferred_study_level: z
          .enum(['bachelors', 'masters', 'mba', 'phd', 'diploma', 'certificate'])
          .optional(),
        target_intake_year: z.coerce.number().int().min(2024).max(2040).optional(),
        target_intake_term: z.string().trim().max(50).optional(),
        budget_min: z.coerce.number().nonnegative().optional(),
        budget_max: z.coerce.number().nonnegative().optional(),
        budget_currency: z.string().trim().length(3).optional()
      })
      .optional()
  })
};

export const addEducationSchema = {
  body: z.object({
    level: z.enum(['high_school', 'diploma', 'bachelors', 'masters', 'doctorate', 'other']),
    institution_name: z.string().trim().min(2).max(200),
    board_or_university: z.string().trim().max(200).optional(),
    field_of_study: z.string().trim().max(150).optional(),
    start_year: z.coerce.number().int().min(1980).max(2035).optional(),
    end_year: z.coerce.number().int().min(1980).max(2035).optional(),
    grade_value: z.string().trim().max(50).optional(),
    backlogs_count: z.coerce.number().int().min(0).default(0)
  })
};

export const addWorkExperienceSchema = {
  body: z.object({
    company_name: z.string().trim().min(2).max(180),
    job_title: z.string().trim().min(2).max(150),
    employment_type: z
      .enum(['full_time', 'part_time', 'internship', 'freelance'])
      .default('full_time'),
    start_date: z.string().optional(),
    end_date: z.string().optional(),
    is_current: z.boolean().default(false),
    description: z.string().trim().max(1000).optional()
  })
};

export const addTestScoreSchema = {
  body: z.object({
    test_type: z.enum(['IELTS', 'TOEFL', 'PTE', 'DUOLINGO', 'GRE', 'GMAT', 'SAT', 'ACT', 'OTHER']),
    overall_score: z.string().trim().min(1).max(32),
    test_date: z.string().optional(),
    expiry_date: z.string().optional()
  })
};

export const createApplicationSchema = {
  body: z.object({
    university_id: z.coerce.number().int().positive(),
    course_id: z.coerce.number().int().positive(),
    intake_id: z.coerce.number().int().positive().optional(),
    notes: z.string().trim().max(2000).optional()
  })
};

export const uploadDocumentSchema = {
  body: z.object({
    application_id: z.coerce.number().int().positive().optional(),
    parent_document_id: z.coerce.number().int().positive().optional(),
    expiry_date: z.string().optional(),
    document_type: z.enum([
      'passport',
      'transcript',
      'degree_certificate',
      'english_test_score',
      'standardized_test_score',
      'sop',
      'lor',
      'resume',
      'financial_proof',
      'offer_letter',
      'visa_document',
      'other'
    ])
  })
};
