import { spawn } from 'node:child_process';
import { env } from '../config/env.js';
import { seedDatabase } from './seed.js';

function runAsync(cmd: string, args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, {
      stdio: 'inherit',
      shell: true,
      cwd: process.cwd(),
    });
    child.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${cmd} ${args.join(' ')} exited with code ${code}`));
    });
    child.on('error', reject);
  });
}

async function main() {
  if (!env.useEmbeddedPg) {
    console.log('[DB] Pushing Prisma schema to external PostgreSQL...');
    await runAsync('npx', ['prisma', 'db', 'push', '--skip-generate']);
  }
  console.log('[DB] Seeding database...');
  await seedDatabase();
  console.log('[DB] Push and seed completed successfully.');
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
