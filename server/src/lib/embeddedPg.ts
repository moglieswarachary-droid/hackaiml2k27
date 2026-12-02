import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from '../config/env.js';

let serverInstance: net.Server | null = null;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let pgliteInstance: any = null;

export async function startEmbeddedPgIfEnabled(): Promise<void> {
  if (!env.useEmbeddedPg) return;

  const portInUse = await new Promise<boolean>((resolve) => {
    const tester = net
      .createConnection({ port: 5432, host: '127.0.0.1' })
      .once('connect', () => {
        tester.destroy();
        resolve(true);
      })
      .once('error', () => {
        resolve(false);
      });
  });

  if (portInUse) {
    console.log('[DB] Port 5432 already active — using existing PostgreSQL server.');
    return;
  }

  const { PGlite } = await import('@electric-sql/pglite');
  const { createServer } = await import('pglite-server');

  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const dataDir = path.resolve(__dirname, '../../.pgdata');

  const db = new PGlite(dataDir);
  await db.waitReady;
  pgliteInstance = db;

  // Auto-apply schema if database has no EventConfig table yet
  const check = await db.query<{ exists: string | null }>(
    `SELECT to_regclass('public."EventConfig"') AS exists;`
  );
  if (!check.rows[0]?.exists) {
    const initSqlPath = path.resolve(__dirname, '../../prisma/init.sql');
    if (fs.existsSync(initSqlPath)) {
      const sql = fs.readFileSync(initSqlPath, 'utf8').replace(/^\uFEFF/, '');
      await db.exec(sql);
      console.log('[DB] Applied prisma/init.sql schema to embedded PGlite.');
    }
  }

  serverInstance = createServer(db);

  await new Promise<void>((resolve) => {
    serverInstance!.listen(5432, '127.0.0.1', () => {
      console.log(`[DB] Embedded PGlite PostgreSQL server listening on 127.0.0.1:5432 (${dataDir})`);
      resolve();
    });
  });
}

export async function stopEmbeddedPg(): Promise<void> {
  if (serverInstance) {
    await new Promise<void>((resolve) => serverInstance!.close(() => resolve()));
    serverInstance = null;
  }
  if (pgliteInstance) {
    await pgliteInstance.close();
    pgliteInstance = null;
  }
}
