import { pool, withTransaction } from '../config/db.js';

const ROLES = [
  {
    name: 'Super Admin',
    slug: 'SUPER_ADMIN',
    description: 'Full platform access and system configuration'
  },
  {
    name: 'Admin',
    slug: 'ADMIN',
    description: 'Operations, catalog, CRM, and staff management'
  },
  {
    name: 'Counsellor',
    slug: 'COUNSELLOR',
    description: 'Student guidance, leads, and appointments'
  },
  {
    name: 'Application Manager',
    slug: 'APPLICATION_MANAGER',
    description: 'University applications and status management'
  },
  {
    name: 'Document Verifier',
    slug: 'DOCUMENT_VERIFIER',
    description: 'Document verification and application checklists'
  },
  {
    name: 'Finance Manager',
    slug: 'FINANCE_MANAGER',
    description: 'Orders, payments, refunds, and invoices'
  },
  {
    name: 'Content Manager',
    slug: 'CONTENT_MANAGER',
    description: 'Countries, universities, courses, blogs, and CMS'
  },
  { name: 'Student', slug: 'STUDENT', description: 'Registered student portal access' }
];

const PERMISSIONS = [
  { name: 'Manage Users & Roles', slug: 'users.manage', module: 'auth' },
  { name: 'Manage Sessions', slug: 'sessions.manage', module: 'auth' },
  { name: 'View Students', slug: 'students.view', module: 'students' },
  { name: 'Manage Students', slug: 'students.manage', module: 'students' },
  { name: 'Manage Study Catalogue', slug: 'catalogue.manage', module: 'catalogue' },
  { name: 'Manage Services & Bookings', slug: 'services.manage', module: 'services' },
  { name: 'Manage Leads & CRM', slug: 'crm.manage', module: 'crm' },
  { name: 'View Applications', slug: 'applications.view', module: 'applications' },
  { name: 'Manage Applications', slug: 'applications.manage', module: 'applications' },
  { name: 'Review Documents', slug: 'documents.review', module: 'applications' },
  { name: 'Manage Finance & Refunds', slug: 'finance.manage', module: 'financial' },
  { name: 'Manage Content & CMS', slug: 'content.manage', module: 'content' },
  { name: 'View Analytics & Reports', slug: 'analytics.view', module: 'system' },
  { name: 'Manage System Settings', slug: 'settings.manage', module: 'system' }
];

const ROLE_PERMISSION_MAP = {
  SUPER_ADMIN: PERMISSIONS.map((p) => p.slug),
  ADMIN: [
    'users.manage',
    'sessions.manage',
    'students.view',
    'students.manage',
    'catalogue.manage',
    'services.manage',
    'crm.manage',
    'applications.view',
    'applications.manage',
    'documents.review',
    'finance.manage',
    'content.manage',
    'analytics.view'
  ],
  COUNSELLOR: ['students.view', 'students.manage', 'crm.manage', 'applications.view'],
  APPLICATION_MANAGER: ['students.view', 'applications.view', 'applications.manage'],
  DOCUMENT_VERIFIER: ['students.view', 'applications.view', 'documents.review'],
  FINANCE_MANAGER: ['finance.manage', 'analytics.view'],
  CONTENT_MANAGER: ['catalogue.manage', 'content.manage'],
  STUDENT: []
};

const LEAD_SOURCES = [
  { name: 'Website Enquiry', slug: 'website_enquiry' },
  { name: 'Free Consultation Booking', slug: 'free_consultation' },
  { name: 'Instagram / Social Media', slug: 'social_media' },
  { name: 'Google Search', slug: 'google_search' },
  { name: 'Student Referral', slug: 'student_referral' },
  { name: 'Education Fair / Webinar', slug: 'education_fair' }
];

const SERVICE_CATEGORIES = [
  { name: 'Profile Evaluation', slug: 'profile-evaluation', display_order: 1 },
  { name: 'University Shortlisting', slug: 'university-shortlisting', display_order: 2 },
  { name: 'Admission Counselling', slug: 'admission-counselling', display_order: 3 },
  { name: 'Application Assistance', slug: 'application-assistance', display_order: 4 },
  { name: 'SOP Guidance', slug: 'sop-guidance', display_order: 5 },
  { name: 'LOR Guidance', slug: 'lor-guidance', display_order: 6 },
  { name: 'IELTS/PTE Counselling', slug: 'ielts-pte-counselling', display_order: 7 },
  { name: 'Scholarship Guidance', slug: 'scholarship-guidance', display_order: 8 },
  { name: 'Education Loan Guidance', slug: 'education-loan-guidance', display_order: 9 },
  {
    name: 'Visa Documentation Assistance',
    slug: 'visa-documentation-assistance',
    display_order: 10
  },
  { name: 'Pre-departure Guidance', slug: 'pre-departure-guidance', display_order: 11 },
  { name: 'Accommodation Guidance', slug: 'accommodation-guidance', display_order: 12 }
];

const DEFAULT_ADMIN_SETTINGS = [
  {
    key: 'brand.name',
    value: 'BloomIQ Global',
    type: 'string',
    group: 'branding',
    is_public: true
  },
  {
    key: 'brand.default_currency',
    value: 'INR',
    type: 'string',
    group: 'financial',
    is_public: true
  },
  {
    key: 'brand.support_timezone',
    value: 'Asia/Kolkata',
    type: 'string',
    group: 'general',
    is_public: true
  },
  {
    key: 'bookings.free_consultation_duration_mins',
    value: '30',
    type: 'number',
    group: 'bookings',
    is_public: true
  },
  {
    key: 'tax.gst_percent',
    value: '18',
    type: 'number',
    group: 'financial',
    is_public: true
  },
  {
    key: 'social.instagram_url',
    value: 'https://instagram.com/bloomiqglobal',
    type: 'string',
    group: 'social',
    is_public: true
  },
  {
    key: 'social.whatsapp_number',
    value: '',
    type: 'string',
    group: 'social',
    is_public: true
  },
  {
    key: 'cms.instagram_section',
    value: JSON.stringify({
      heading: 'Instagram Community',
      handle: '@bloomiqglobal',
      description:
        'Follow intake reminders, visa checklists, and student updates from BloomIQ Global.'
    }),
    type: 'json',
    group: 'social',
    is_public: true
  },
  {
    key: 'social.instagram_url',
    value: 'https://instagram.com/bloomiqglobal',
    type: 'string',
    group: 'social',
    is_public: true
  },
  {
    key: 'social.whatsapp_number',
    value: '',
    type: 'string',
    group: 'social',
    is_public: true
  },
  {
    key: 'cms.instagram_section',
    value: JSON.stringify({
      heading: 'Instagram Community',
      handle: '@bloomiqglobal',
      description:
        'Follow intake reminders, visa checklists, and student updates from BloomIQ Global.'
    }),
    type: 'json',
    group: 'social',
    is_public: true
  },
  {
    key: 'compliance.document_retention_days',
    value: '1095',
    type: 'number',
    group: 'compliance',
    is_public: false
  }
];

const WORKFLOW_STAGES = [
  { code: 'ENQUIRY_RECEIVED', label: 'Enquiry Received', order: 1 },
  { code: 'PROFILE_EVALUATION', label: 'Profile Evaluation', order: 2 },
  { code: 'COUNSELLING', label: 'Counselling', order: 3 },
  { code: 'UNIVERSITY_SHORTLISTING', label: 'University Shortlisting', order: 4 },
  { code: 'DOCUMENT_COLLECTION', label: 'Document Collection', order: 5 },
  { code: 'APPLICATION_READY', label: 'Application Ready', order: 6 },
  {
    code: 'APPLICATION_SUBMITTED',
    label: 'Application Submitted',
    order: 7,
    requiresStaffConfirm: true
  },
  { code: 'UNIVERSITY_REVIEW', label: 'University Review', order: 8 },
  { code: 'CONDITIONAL_OFFER', label: 'Conditional Offer', order: 9 },
  { code: 'UNCONDITIONAL_OFFER', label: 'Unconditional Offer', order: 10 },
  { code: 'STUDENT_DECISION_PENDING', label: 'Student Decision Pending', order: 11 },
  { code: 'OFFER_ACCEPTED', label: 'Offer Accepted', order: 12 },
  { code: 'VISA_PREPARATION', label: 'Visa Preparation', order: 13 },
  { code: 'VISA_SUBMITTED', label: 'Visa Submitted', order: 14 },
  { code: 'VISA_DECISION', label: 'Visa Decision', order: 15 },
  { code: 'PRE_DEPARTURE', label: 'Pre-Departure', order: 16 },
  { code: 'COMPLETED', label: 'Completed', order: 17, isTerminal: true },
  { code: 'ON_HOLD', label: 'On Hold', order: 18 },
  { code: 'REJECTED', label: 'Rejected', order: 19, isTerminal: true },
  { code: 'CANCELLED', label: 'Cancelled', order: 20, isTerminal: true }
];

/**
 * Seeds baseline RBAC, CRM lead sources, service categories, and system settings.
 * Intentionally contains NO invented universities, courses, fees, or scholarship data.
 */
export async function seedDatabase() {
  await withTransaction(async (connection) => {
    for (const role of ROLES) {
      await connection.query(
        `INSERT INTO roles (name, slug, description, is_system)
         VALUES (?, ?, ?, TRUE)
         ON DUPLICATE KEY UPDATE name = VALUES(name), description = VALUES(description)`,
        [role.name, role.slug, role.description]
      );
    }

    for (const perm of PERMISSIONS) {
      await connection.query(
        `INSERT INTO permissions (name, slug, module)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE name = VALUES(name), module = VALUES(module)`,
        [perm.name, perm.slug, perm.module]
      );
    }

    const [roleRows] = await connection.query('SELECT id, slug FROM roles');
    const [permRows] = await connection.query('SELECT id, slug FROM permissions');
    const roleIdBySlug = new Map(roleRows.map((r) => [r.slug, r.id]));
    const permIdBySlug = new Map(permRows.map((p) => [p.slug, p.id]));

    for (const [roleSlug, permSlugs] of Object.entries(ROLE_PERMISSION_MAP)) {
      const roleId = roleIdBySlug.get(roleSlug);
      if (!roleId) continue;
      for (const permSlug of permSlugs) {
        const permId = permIdBySlug.get(permSlug);
        if (!permId) continue;
        await connection.query(
          `INSERT IGNORE INTO role_permissions (role_id, permission_id) VALUES (?, ?)`,
          [roleId, permId]
        );
      }
    }

    for (const source of LEAD_SOURCES) {
      await connection.query(
        `INSERT INTO lead_sources (name, slug)
         VALUES (?, ?)
         ON DUPLICATE KEY UPDATE name = VALUES(name)`,
        [source.name, source.slug]
      );
    }

    for (const category of SERVICE_CATEGORIES) {
      await connection.query(
        `INSERT INTO service_categories (name, slug, display_order)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE name = VALUES(name), display_order = VALUES(display_order)`,
        [category.name, category.slug, category.display_order]
      );
    }

    for (const setting of DEFAULT_ADMIN_SETTINGS) {
      await connection.query(
        `INSERT INTO admin_settings (setting_key, setting_value, value_type, setting_group, is_public)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE setting_group = VALUES(setting_group), is_public = VALUES(is_public)`,
        [setting.key, setting.value, setting.type, setting.group, setting.is_public]
      );
    }

    for (const stage of WORKFLOW_STAGES) {
      await connection.query(
        `INSERT INTO application_workflow_stages (code, label, display_order, requires_staff_submission_confirmation, is_terminal)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE label = VALUES(label), display_order = VALUES(display_order)`,
        [
          stage.code,
          stage.label,
          stage.order,
          Boolean(stage.requiresStaffConfirm),
          Boolean(stage.isTerminal)
        ]
      );
    }
  });

  console.log('[seed] Reference RBAC, CRM sources, service categories, and settings seeded.');
}

if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, '/')}`) {
  (async () => {
    try {
      await seedDatabase();
      await pool.end();
      process.exit(0);
    } catch (error) {
      console.error('[seed] Failed:', error);
      await pool.end();
      process.exit(1);
    }
  })();
}
