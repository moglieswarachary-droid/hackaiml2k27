import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const env = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  useEmbeddedPg: process.env.USE_EMBEDDED_PG === 'true',
  databaseUrl:
    process.env.DATABASE_URL ||
    'postgresql://postgres:postgres@127.0.0.1:5432/kec_hackathon?sslmode=disable',
  jwtSecret:
    process.env.JWT_SECRET ||
    'dev-kec-neural-frontier-jwt-secret-key-2026-replace-in-prod',
  qrSigningSecret:
    process.env.QR_SIGNING_SECRET ||
    'dev-kec-neural-frontier-qr-hmac-secret-2026-replace-in-prod',
  resendApiKey: process.env.RESEND_API_KEY || '',
  emailFrom: process.env.EMAIL_FROM || 'KEC Hackathon <noreply@kec-hackathon.local>',
  uploadsDir: path.resolve(__dirname, '../../uploads'),
};
