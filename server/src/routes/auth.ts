import { RoleType } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import { writeAuditLog } from '../lib/audit.js';
import { generateRandomToken, hashPassword, signAuthToken, verifyPassword } from '../lib/crypto.js';
import { devEmailOutbox, sendEmail } from '../lib/email.js';
import { prisma } from '../lib/prisma.js';
import { authenticate, AuthenticatedRequest, optionalAuth } from '../middleware/auth.js';

export const authRouter = Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

authRouter.post('/login', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Valid email and password are required.' });
    return;
  }

  const email = parsed.data.email.toLowerCase().trim();
  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      adminRoles: { select: { role: true } },
      participant: { select: { id: true } },
      judgeProfile: { select: { id: true } },
    },
  });

  if (!user || !user.isActive) {
    res.status(401).json({ error: 'Invalid credentials.' });
    return;
  }

  const valid = await verifyPassword(parsed.data.password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: 'Invalid credentials.' });
    return;
  }

  const roles: RoleType[] = user.adminRoles.map((r) => r.role);
  if (user.participant && !roles.includes(RoleType.PARTICIPANT)) {
    roles.push(RoleType.PARTICIPANT);
  }

  const token = signAuthToken({ userId: user.id, email: user.email });
  res.cookie('kec_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  await writeAuditLog({
    actorId: user.id,
    action: 'USER_LOGIN',
    entityType: 'User',
    entityId: user.id,
    ipAddress: req.ip,
  });

  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      emailVerified: user.emailVerified,
      roles,
      participantId: user.participant?.id ?? null,
      judgeId: user.judgeProfile?.id ?? null,
    },
  });
});

authRouter.post('/logout', (_req, res) => {
  res.clearCookie('kec_token');
  res.json({ message: 'Logged out.' });
});

authRouter.get('/me', optionalAuth, async (req: AuthenticatedRequest, res) => {
  res.json({ user: req.user ?? null });
});

authRouter.post('/verify-email', async (req, res) => {
  const token = typeof req.body?.token === 'string' ? req.body.token : '';
  if (!token) {
    res.status(400).json({ error: 'Verification token is required.' });
    return;
  }

  const user = await prisma.user.findUnique({
    where: { emailVerifyToken: token },
    include: { participant: true },
  });

  if (!user) {
    res.status(400).json({ error: 'Invalid or expired verification token.' });
    return;
  }
  if (user.emailVerifyExpires && user.emailVerifyExpires < new Date()) {
    res.status(400).json({ error: 'Verification token has expired.' });
    return;
  }

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: user.id },
      data: {
        emailVerified: true,
        emailVerifyToken: null,
        emailVerifyExpires: null,
      },
    });
    if (user.participant) {
      await tx.registration.updateMany({
        where: {
          participantId: user.participant.id,
          status: 'PENDING_VERIFICATION',
        },
        data: { status: 'PENDING_APPROVAL' },
      });
    }
  });

  res.json({ message: 'Email verified successfully. Your registration is now pending approval.' });
});

authRouter.post('/resend-verification', authenticate, async (req: AuthenticatedRequest, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
  if (!user) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }
  if (user.emailVerified) {
    res.json({ message: 'Email is already verified.' });
    return;
  }
  const token = generateRandomToken(24);
  await prisma.user.update({
    where: { id: user.id },
    data: {
      emailVerifyToken: token,
      emailVerifyExpires: new Date(Date.now() + 48 * 3600 * 1000),
    },
  });
  const verifyUrl = `${env.clientUrl}/verify-email?token=${token}`;
  await sendEmail({
    to: user.email,
    subject: 'Verify your ZERO-ONE HACKATHON Email',
    html: `<p>Click to verify your email: <a href="${verifyUrl}">${verifyUrl}</a></p>`,
    verifyUrl,
  });
  res.json({ message: 'Verification email sent.' });
});

authRouter.post('/change-password', authenticate, async (req: AuthenticatedRequest, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (typeof currentPassword !== 'string' || typeof newPassword !== 'string' || newPassword.length < 8) {
    res.status(400).json({ error: 'Current password and a new password (min 8 chars) are required.' });
    return;
  }
  const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
  if (!user || !(await verifyPassword(currentPassword, user.passwordHash))) {
    res.status(401).json({ error: 'Current password is incorrect.' });
    return;
  }
  const passwordHash = await hashPassword(newPassword);
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });
  await writeAuditLog({
    actorId: user.id,
    action: 'PASSWORD_CHANGED',
    entityType: 'User',
    entityId: user.id,
    ipAddress: req.ip,
  });
  res.json({ message: 'Password updated successfully.' });
});

if (env.nodeEnv !== 'production') {
  authRouter.get('/dev-outbox', (_req, res) => {
    res.json({ outbox: devEmailOutbox });
  });
}
