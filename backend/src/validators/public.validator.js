import { z } from 'zod';

export const contactMessageSchema = {
  body: z.object({
    full_name: z.string().trim().min(2).max(150),
    email: z.string().trim().email().max(191).toLowerCase(),
    phone: z.string().trim().min(7).max(30).optional(),
    subject: z.string().trim().min(3).max(200),
    message: z.string().trim().min(10).max(3000)
  })
};

export const newsletterSchema = {
  body: z.object({
    email: z.string().trim().email().max(191).toLowerCase(),
    full_name: z.string().trim().min(2).max(150).optional(),
    source: z.string().trim().max(80).optional()
  })
};

export const freeConsultationSchema = {
  body: z.object({
    full_name: z.string().trim().min(2).max(150),
    email: z.string().trim().email().max(191).toLowerCase(),
    phone: z.string().trim().min(7).max(30),
    city: z.string().trim().max(100).optional(),
    preferred_country: z.string().trim().max(120).optional(),
    preferred_intake: z.string().trim().max(80).optional(),
    preferred_date: z.string().optional(),
    message: z.string().trim().max(2000).optional()
  })
};

export const studyEnquirySchema = {
  body: z.object({
    full_name: z.string().trim().min(2).max(150),
    email: z.string().trim().email().max(191).toLowerCase(),
    phone: z.string().trim().min(7).max(30),
    preferred_country: z.string().trim().max(120).optional(),
    preferred_intake: z.string().trim().max(80).optional(),
    message: z.string().trim().max(2000).optional()
  })
};

export const bannerCreateSchema = {
  body: z.object({
    title: z.string().trim().min(2).max(180),
    subtitle: z.string().trim().max(300).optional(),
    cta_label: z.string().trim().max(80).optional(),
    cta_url: z.string().trim().max(500).optional(),
    image_url: z.string().trim().max(500).optional(),
    placement: z
      .enum(['home_hero', 'countries_top', 'services_top', 'announcement'])
      .default('home_hero'),
    display_order: z.coerce.number().int().min(0).default(0),
    is_active: z.boolean().default(true)
  })
};

export const bannerUpdateSchema = {
  params: z.object({ id: z.coerce.number().int().positive() }),
  body: bannerCreateSchema.body.partial()
};

export const pageContentSchema = {
  params: z.object({
    key: z.enum([
      'about',
      'study_abroad',
      'privacy_policy',
      'terms_and_conditions',
      'refund_policy',
      'cancellation_policy',
      'service_delivery_policy',
      'cookie_policy',
      'data_handling_policy'
    ])
  }),
  body: z.object({
    title: z.string().trim().min(2).max(200),
    subtitle: z.string().trim().max(400).optional(),
    sections: z.array(
      z.object({
        heading: z.string().trim().min(1).max(200),
        body: z.string().trim().min(1).max(10000)
      })
    )
  })
};

export const createBlogSchema = {
  body: z.object({
    title: z.string().trim().min(3).max(220),
    slug: z
      .string()
      .trim()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    excerpt: z.string().trim().max(500).optional(),
    content: z.string().trim().min(10),
    category: z.string().trim().max(80).optional(),
    status: z.enum(['draft', 'published', 'archived']).default('published')
  })
};

export const createTestimonialSchema = {
  body: z.object({
    student_name: z.string().trim().min(2).max(150),
    student_city: z.string().trim().max(100).optional(),
    destination_country: z.string().trim().max(100).optional(),
    university_name: z.string().trim().max(200).optional(),
    quote: z.string().trim().min(10).max(2000),
    rating: z.coerce.number().int().min(1).max(5).default(5),
    is_featured: z.boolean().default(false),
    is_published: z.boolean().default(true)
  })
};

export const createFaqSchema = {
  body: z.object({
    category: z.string().trim().max(80).default('general'),
    question: z.string().trim().min(5).max(350),
    answer: z.string().trim().min(5).max(5000),
    display_order: z.coerce.number().int().min(0).default(0),
    is_published: z.boolean().default(true)
  })
};

export const featuredToggleSchema = {
  body: z.object({
    entity: z.enum(['countries', 'universities', 'services', 'testimonials']),
    id: z.coerce.number().int().positive(),
    is_featured: z.boolean()
  })
};
