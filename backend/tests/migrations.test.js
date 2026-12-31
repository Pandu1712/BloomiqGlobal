import { describe, it, expect, vi } from 'vitest';
import { migrations } from '../src/migrations/index.js';
import { pool, withTransaction } from '../src/config/db.js';

const EXPECTED_TABLES = [
  // Authentication
  'users',
  'roles',
  'permissions',
  'role_permissions',
  'user_roles',
  'password_resets',
  'email_verifications',
  // Student management
  'student_profiles',
  'student_addresses',
  'student_education',
  'student_test_scores',
  'student_preferences',
  'student_notes',
  // Study abroad catalogue
  'countries',
  'universities',
  'university_campuses',
  'courses',
  'course_requirements',
  'intakes',
  'scholarships',
  'accommodation_options',
  // Services
  'service_categories',
  'services',
  'service_bookings',
  'booking_items',
  'appointments',
  // Leads & CRM
  'leads',
  'lead_sources',
  'lead_activities',
  'follow_ups',
  'staff_assignments',
  // Application management
  'student_applications',
  'application_status_history',
  'application_documents',
  'document_reviews',
  'application_checklists',
  // Financial
  'orders',
  'order_items',
  'payments',
  'refunds',
  'coupons',
  'invoices',
  // Content
  'blog_posts',
  'testimonials',
  'banners',
  'faqs',
  'contact_messages',
  'newsletter_subscribers',
  // System
  'notifications',
  'admin_settings',
  'audit_logs',
  'consent_records',
  'user_sessions',
  'student_favourites',
  'appointment_slots',
  'student_work_experience',
  'application_workflow_stages',
  'payment_webhook_events'
];

describe('Phase 02 Database Migrations & Transaction Helper', () => {
  it('defines all 52 required normalized tables in valid dependency order', () => {
    const createdTables = new Set();
    const allStatements = [];

    for (const migration of migrations) {
      expect(typeof migration.name).toBe('string');
      expect(Array.isArray(migration.statements)).toBe(true);

      for (const sql of migration.statements) {
        allStatements.push(sql);
        const tableMatch = sql.match(/CREATE TABLE IF NOT EXISTS\s+([a-z_]+)/i);
        if (!tableMatch) {
          continue;
        }
        const tableName = tableMatch[1];

        const refMatches = [...sql.matchAll(/REFERENCES\s+([a-z_]+)\s*\(/gi)];
        for (const ref of refMatches) {
          const referencedTable = ref[1];
          expect(createdTables.has(referencedTable)).toBe(true);
        }

        createdTables.add(tableName);
      }
    }

    expect(createdTables.size).toBe(58);
    for (const expected of EXPECTED_TABLES) {
      expect(createdTables.has(expected)).toBe(true);
    }
  });

  it('uses DECIMAL(12, 2) for financial fields and never FLOAT/DOUBLE', () => {
    const combinedSql = migrations.flatMap((m) => m.statements).join('\n');
    expect(combinedSql).not.toMatch(/\b(FLOAT|DOUBLE)\b/i);
    expect(combinedSql).toMatch(/total_amount\s+DECIMAL\(12,\s*2\)/i);
    expect(combinedSql).toMatch(/tuition_fee_amount\s+DECIMAL\(12,\s*2\)/i);
    expect(combinedSql).toMatch(/price_amount\s+DECIMAL\(12,\s*2\)/i);
  });

  it('enforces unique email, application_number, and payment_reference', () => {
    const combinedSql = migrations.flatMap((m) => m.statements).join('\n');
    expect(combinedSql).toMatch(/email\s+VARCHAR\(191\)\s+NOT NULL\s+UNIQUE/i);
    expect(combinedSql).toMatch(/application_number\s+VARCHAR\(50\)\s+NOT NULL\s+UNIQUE/i);
    expect(combinedSql).toMatch(/payment_reference\s+VARCHAR\(120\)\s+NOT NULL\s+UNIQUE/i);
  });

  it('commits on success and rolls back on error in withTransaction', async () => {
    const mockConnection = {
      beginTransaction: vi.fn().mockResolvedValue(),
      commit: vi.fn().mockResolvedValue(),
      rollback: vi.fn().mockResolvedValue(),
      release: vi.fn()
    };
    const spy = vi.spyOn(pool, 'getConnection').mockResolvedValue(mockConnection);

    const result = await withTransaction(async () => 'ok');
    expect(result).toBe('ok');
    expect(mockConnection.beginTransaction).toHaveBeenCalledTimes(1);
    expect(mockConnection.commit).toHaveBeenCalledTimes(1);
    expect(mockConnection.rollback).not.toHaveBeenCalled();
    expect(mockConnection.release).toHaveBeenCalledTimes(1);

    mockConnection.beginTransaction.mockClear();
    mockConnection.commit.mockClear();
    mockConnection.rollback.mockClear();
    mockConnection.release.mockClear();

    await expect(
      withTransaction(async () => {
        throw new Error('boom');
      })
    ).rejects.toThrow('boom');

    expect(mockConnection.beginTransaction).toHaveBeenCalledTimes(1);
    expect(mockConnection.commit).not.toHaveBeenCalled();
    expect(mockConnection.rollback).toHaveBeenCalledTimes(1);
    expect(mockConnection.release).toHaveBeenCalledTimes(1);

    spy.mockRestore();
  });
});
