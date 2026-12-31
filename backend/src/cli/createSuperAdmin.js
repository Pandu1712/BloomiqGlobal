import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { z } from 'zod';
import { pool, closeDatabasePool } from '../config/db.js';
import { AuthModel } from '../models/auth.model.js';
import { ROLES, hashPassword } from '../utils/authTokens.js';

const superAdminSchema = z.object({
  fullName: z.string().trim().min(2).max(150),
  email: z.string().trim().email().max(191).toLowerCase(),
  password: z
    .string()
    .min(10, 'Password must be at least 10 characters')
    .regex(/[A-Z]/, 'Must include uppercase letter')
    .regex(/[a-z]/, 'Must include lowercase letter')
    .regex(/[0-9]/, 'Must include a number')
});

async function main() {
  const rl = readline.createInterface({ input, output });
  try {
    console.log('=== BloomIQ Global: Create First Super Admin ===');
    const fullName = process.env.SUPER_ADMIN_NAME || (await rl.question('Full Name: '));
    const email = process.env.SUPER_ADMIN_EMAIL || (await rl.question('Email: '));
    const password =
      process.env.SUPER_ADMIN_PASSWORD ||
      (await rl.question('Password (min 10 chars, upper/lower/number): '));

    const parsed = superAdminSchema.safeParse({ fullName, email, password });
    if (!parsed.success) {
      console.error('Validation error:', parsed.error.flatten().fieldErrors);
      process.exitCode = 1;
      return;
    }

    const existing = await AuthModel.findUserForAuthByEmail(parsed.data.email);
    if (existing) {
      console.error(`Account already exists for ${parsed.data.email}`);
      process.exitCode = 1;
      return;
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const created = await AuthModel.createStaffOrAdminAccount({
      fullName: parsed.data.fullName,
      email: parsed.data.email,
      phone: null,
      passwordHash,
      roleSlug: ROLES.SUPER_ADMIN,
      createdByUserId: null
    });

    await AuthModel.recordAuditLog({
      actorUserId: created.id,
      action: 'SUPER_ADMIN_CLI_CREATED',
      entityType: 'users',
      entityId: created.id,
      newValues: { email: parsed.data.email, role: ROLES.SUPER_ADMIN }
    });

    console.log(
      `Super Admin created successfully (ID: ${created.id}, Email: ${parsed.data.email}).`
    );
  } finally {
    rl.close();
    await closeDatabasePool();
  }
}

if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, '/')}`) {
  main().catch(async (err) => {
    console.error('Failed to create Super Admin:', err.message);
    await pool.end().catch(() => {});
    process.exit(1);
  });
}
