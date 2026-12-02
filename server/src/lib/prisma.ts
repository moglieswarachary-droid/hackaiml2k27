import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PrismaClient } from '@prisma/client';
import { env } from '../config/env.js';

declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

async function createPrismaClient(): Promise<PrismaClient> {
  if (env.useEmbeddedPg) {
    const { PGlite } = await import('@electric-sql/pglite');
    const { PrismaPgliteAdapter } = await import('prisma-pglite');
    const __dirname = path.dirname(fileURLToPath(import.meta.url));
    const dataDir = path.resolve(__dirname, '../../.pgdata');

    const db = new PGlite(dataDir);
    await db.waitReady;

    let wasJustInitialized = false;
    const check = await db.query<{ exists: string | null }>(
      `SELECT to_regclass('public."EventConfig"') AS exists;`
    );
    if (!check.rows[0]?.exists) {
      const initSqlPath = path.resolve(__dirname, '../../prisma/init.sql');
      if (fs.existsSync(initSqlPath)) {
        const sql = fs.readFileSync(initSqlPath, 'utf8').replace(/^\uFEFF/, '');
        await db.exec(sql);
        wasJustInitialized = true;
        console.log('[DB] Applied prisma/init.sql schema to embedded PGlite.');
      }
    }

    const adapter = new PrismaPgliteAdapter(db, {
      wasJustInitialized,
      databaseDirPath: dataDir,
    });
    console.log(`[DB] Connected via PrismaPgliteAdapter (${dataDir})`);
    return new PrismaClient({
      adapter,
      log: env.nodeEnv === 'development' ? ['error', 'warn'] : ['error'],
    });
  }

  return new PrismaClient({
    log: env.nodeEnv === 'development' ? ['error', 'warn'] : ['error'],
  });
}

export const prisma: PrismaClient = global.__prisma ?? (await createPrismaClient());

if (env.nodeEnv !== 'production') {
  global.__prisma = prisma;
}
