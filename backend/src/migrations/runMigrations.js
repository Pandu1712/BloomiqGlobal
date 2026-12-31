import { pool, withTransaction } from '../config/db.js';
import { migrations } from './index.js';

const MIGRATIONS_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS schema_migrations (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL UNIQUE,
    executed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
`;

export async function runMigrations() {
  await pool.query(MIGRATIONS_TABLE_SQL);
  const [rows] = await pool.query('SELECT name FROM schema_migrations ORDER BY id ASC');
  const executed = new Set(rows.map((r) => r.name));

  const applied = [];
  for (const migration of migrations) {
    if (executed.has(migration.name)) {
      continue;
    }

    await withTransaction(async (connection) => {
      await migration.up(connection);
      await connection.query('INSERT INTO schema_migrations (name) VALUES (?)', [migration.name]);
    });
    applied.push(migration.name);
    console.log(`[migrate] Applied: ${migration.name}`);
  }

  if (applied.length === 0) {
    console.log('[migrate] Database schema is already up to date.');
  }
  return applied;
}

export async function rollbackLastMigration() {
  await pool.query(MIGRATIONS_TABLE_SQL);
  const [rows] = await pool.query('SELECT name FROM schema_migrations ORDER BY id DESC LIMIT 1');
  if (rows.length === 0) {
    console.log('[migrate] No migrations to roll back.');
    return null;
  }

  const targetName = rows[0].name;
  const migration = migrations.find((m) => m.name === targetName);
  if (!migration) {
    throw new Error(`Migration module not found for ${targetName}`);
  }

  await withTransaction(async (connection) => {
    await migration.down(connection);
    await connection.query('DELETE FROM schema_migrations WHERE name = ?', [targetName]);
  });

  console.log(`[migrate] Rolled back: ${targetName}`);
  return targetName;
}

export async function getMigrationStatus() {
  await pool.query(MIGRATIONS_TABLE_SQL);
  const [rows] = await pool.query(
    'SELECT name, executed_at FROM schema_migrations ORDER BY id ASC'
  );
  const executedMap = new Map(rows.map((r) => [r.name, r.executed_at]));

  return migrations.map((m) => ({
    name: m.name,
    status: executedMap.has(m.name) ? 'applied' : 'pending',
    executed_at: executedMap.get(m.name) || null
  }));
}

if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, '/')}`) {
  (async () => {
    const command = process.argv[2] || 'up';
    try {
      if (command === 'down') {
        await rollbackLastMigration();
      } else if (command === 'status') {
        const status = await getMigrationStatus();
        console.table(status);
      } else {
        await runMigrations();
      }
      await pool.end();
      process.exit(0);
    } catch (error) {
      console.error('[migrate] Failed:', error);
      await pool.end();
      process.exit(1);
    }
  })();
}
