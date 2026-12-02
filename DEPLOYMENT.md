# Production Deployment Guide — KEC CSE (AI & ML) Hackathon Platform

## 1. Architecture Overview
- **Frontend (`client/`)**: React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion, React Three Fiber (`three`). Deploy on **Vercel**.
- **Backend (`server/`)**: Node.js, Express 5, TypeScript, Prisma ORM, PDFKit, QRCode, Resend. Deploy on **Render** (or Railway / Fly.io / Cloud Run).
- **Database**: **Neon** Serverless PostgreSQL (locally backed by embedded PGlite when `USE_EMBEDDED_PG=true`).

## 2. Environment Variables (`server/.env`)
Set these in your Render / Node.js hosting dashboard:
```env
PORT=4000
NODE_ENV=production
CLIENT_URL=https://your-vercel-domain.vercel.app
USE_EMBEDDED_PG=false
DATABASE_URL="postgresql://<user>:<password>@<neon-host>/<db>?sslmode=require"
JWT_SECRET="<64-char-random-hex>"
QR_SIGNING_SECRET="<64-char-random-hex>"
RESEND_API_KEY="re_..."
EMAIL_FROM="KEC Hackathon <noreply@your-verified-domain.com>"
```

## 3. Database Migration & Initial Seed (Neon)
```bash
cd server
npx prisma generate
npx prisma db push
npx tsx src/prisma/seed.ts
```

## 4. Default Staff Accounts (Change Passwords Immediately)
After seeding, change the default password (`KEC@Admin2026!`) for:
- `admin@kec-hackathon.local` (`SUPER_ADMIN`)
- `checkin@kec-hackathon.local` (`CHECK_IN_STAFF`)
- `judge@kec-hackathon.local` (`JUDGE`)

## 5. Event Configuration
Log in as `SUPER_ADMIN` and open `/admin` → **Event Config** to configure:
- Official Hackathon Name, Edition, and ID Prefix (e.g. `KEC26`)
- Event Start/End Dates, Registration Open/Close Dates, Submission Deadline
- Official Email, Emergency Contact, Venue, Prizes, Sponsors, and Organizing Committee.
