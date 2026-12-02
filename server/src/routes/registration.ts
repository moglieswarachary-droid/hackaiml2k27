import { RegistrationType, TeamRole } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import { writeAuditLog } from '../lib/audit.js';
import { generateRandomToken, hashPassword, signAuthToken } from '../lib/crypto.js';
import { sendEmail } from '../lib/email.js';
import { prisma } from '../lib/prisma.js';
import { authenticate, AuthenticatedRequest } from '../middleware/auth.js';
import { uploadPhoto } from '../middleware/upload.js';
import { nextSequenceCode } from '../services/idGenerator.js';

export const registrationRouter = Router();

const memberInputSchema = z.object({
  fullName: z.string().min(2).max(120),
  email: z.string().email(),
  mobile: z.string().min(8).max(20),
  collegeName: z.string().min(2).max(200),
  department: z.string().min(2).max(120),
  academicYear: z.string().min(1).max(30),
  city: z.string().min(2).max(100),
  state: z.string().min(2).max(100),
  githubUrl: z.string().url().optional().or(z.literal('')),
});

const registerSchema = z.object({
  registrationType: z.enum(['INDIVIDUAL', 'TEAM']),
  fullName: z.string().min(2).max(120),
  email: z.string().email(),
  password: z.string().min(8).max(100),
  mobile: z.string().min(8).max(20),
  collegeName: z.string().min(2).max(200),
  department: z.string().min(2).max(120),
  academicYear: z.string().min(1).max(30),
  city: z.string().min(2).max(100),
  state: z.string().min(2).max(100),
  githubUrl: z.string().url().optional().or(z.literal('')),
  trackId: z.string().min(1),
  teamName: z.string().min(2).max(100).optional(),
  members: z.array(memberInputSchema).optional(),
});

registrationRouter.post('/upload-photo', uploadPhoto.single('photo'), (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'No image uploaded.' });
    return;
  }
  res.json({ photoUrl: `/uploads/${req.file.filename}` });
});

registrationRouter.post('/register', async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Validation failed.', details: parsed.error.flatten() });
    return;
  }

  const data = parsed.data;
  const email = data.email.toLowerCase().trim();
  const photoUrl = typeof req.body?.photoUrl === 'string' ? req.body.photoUrl : null;

  const config = await prisma.eventConfig.findUnique({ where: { id: 'default' } });
  const now = new Date();
  if (config?.registrationOpenDate && now < config.registrationOpenDate) {
    res.status(400).json({ error: 'Registration has not opened yet.' });
    return;
  }
  if (config?.registrationCloseDate && now > config.registrationCloseDate) {
    res.status(400).json({ error: 'Registration window has closed.' });
    return;
  }

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    res.status(409).json({ error: 'An account with this email is already registered.' });
    return;
  }

  if (data.registrationType === 'TEAM') {
    if (!data.teamName || data.teamName.trim().length < 2) {
      res.status(400).json({ error: 'Team name is required for team registration.' });
      return;
    }
    const existingTeam = await prisma.team.findUnique({ where: { name: data.teamName.trim() } });
    if (existingTeam) {
      res.status(409).json({ error: 'A team with this name already exists.' });
      return;
    }
    const totalSize = 1 + (data.members?.length ?? 0);
    const minSize = config?.minTeamSize ?? 2;
    const maxSize = config?.maxTeamSize ?? 4;
    if (totalSize < minSize || totalSize > maxSize) {
      res.status(400).json({
        error: `Team size must be between ${minSize} and ${maxSize} members (including Team Leader).`,
      });
      return;
    }

    // Check duplicate emails among members
    const memberEmails = (data.members ?? []).map((m) => m.email.toLowerCase().trim());
    if (memberEmails.includes(email) || new Set(memberEmails).size !== memberEmails.length) {
      res.status(400).json({ error: 'All team member emails must be unique.' });
      return;
    }
    if (memberEmails.length > 0) {
      const conflicts = await prisma.user.findMany({
        where: { email: { in: memberEmails } },
        select: { email: true },
      });
      if (conflicts.length > 0) {
        res.status(409).json({
          error: `Email already registered: ${conflicts.map((c) => c.email).join(', ')}`,
        });
        return;
      }
    }
  }

  const verifyToken = generateRandomToken(24);
  const passwordHash = await hashPassword(data.password);
  const prefix = config?.idPrefix || 'KEC26';

  const created = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email,
        passwordHash,
        fullName: data.fullName.trim(),
        emailVerified: false,
        emailVerifyToken: verifyToken,
        emailVerifyExpires: new Date(Date.now() + 48 * 3600 * 1000),
      },
    });

    const participant = await tx.participant.create({
      data: {
        userId: user.id,
        fullName: data.fullName.trim(),
        email,
        mobile: data.mobile.trim(),
        collegeName: data.collegeName.trim(),
        department: data.department.trim(),
        academicYear: data.academicYear.trim(),
        city: data.city.trim(),
        state: data.state.trim(),
        photoUrl,
        githubUrl: data.githubUrl || null,
      },
    });

    let team = null;
    if (data.registrationType === 'TEAM' && data.teamName) {
      team = await tx.team.create({
        data: {
          name: data.teamName.trim(),
          leaderId: participant.id,
          trackId: data.trackId,
          collegeName: data.collegeName.trim(),
          inviteCode: generateRandomToken(6).toUpperCase(),
          maxSize: config?.maxTeamSize ?? 4,
        },
      });

      await tx.teamMember.create({
        data: {
          teamId: team.id,
          participantId: participant.id,
          role: TeamRole.LEADER,
          verified: true,
        },
      });

      for (const m of data.members ?? []) {
        const mEmail = m.email.toLowerCase().trim();
        const mUser = await tx.user.create({
          data: {
            email: mEmail,
            passwordHash, // temporary shared initial password until reset
            fullName: m.fullName.trim(),
            emailVerified: true, // leader-verified team member
          },
        });
        const mParticipant = await tx.participant.create({
          data: {
            userId: mUser.id,
            fullName: m.fullName.trim(),
            email: mEmail,
            mobile: m.mobile.trim(),
            collegeName: m.collegeName.trim(),
            department: m.department.trim(),
            academicYear: m.academicYear.trim(),
            city: m.city.trim(),
            state: m.state.trim(),
            githubUrl: m.githubUrl || null,
          },
        });
        await tx.teamMember.create({
          data: {
            teamId: team.id,
            participantId: mParticipant.id,
            role: TeamRole.MEMBER,
            verified: true,
          },
        });
      }
    }

    const registrationCode = await nextSequenceCode(tx, 'REGISTRATION', prefix);
    const registration = await tx.registration.create({
      data: {
        registrationCode,
        type:
          data.registrationType === 'TEAM'
            ? RegistrationType.TEAM
            : RegistrationType.INDIVIDUAL,
        status: 'PENDING_VERIFICATION',
        participantId: participant.id,
        teamId: team?.id ?? null,
        trackId: data.trackId,
      },
    });

    await tx.payment.create({
      data: {
        registrationId: registration.id,
        amount: config?.registrationFeeEnabled ? config.registrationFeeAmount : 0,
        currency: config?.currency || 'INR',
        status: config?.registrationFeeEnabled ? 'PENDING' : 'NOT_REQUIRED',
      },
    });

    return { user, participant, team, registration };
  });

  const verifyUrl = `${env.clientUrl}/verify-email?token=${verifyToken}`;
  await sendEmail({
    to: email,
    subject: 'Verify Your Email — ZERO-ONE HACKATHON',
    html: `<p>Welcome ${created.participant.fullName},</p>
      <p>Your registration code is <strong>${created.registration.registrationCode}</strong>.</p>
      <p>Please verify your email to proceed to approval: <a href="${verifyUrl}">${verifyUrl}</a></p>`,
    verifyUrl,
  });

  await writeAuditLog({
    actorId: created.user.id,
    action: 'REGISTRATION_SUBMITTED',
    entityType: 'Registration',
    entityId: created.registration.id,
    details: { type: data.registrationType, code: created.registration.registrationCode },
    ipAddress: req.ip,
  });

  const authToken = signAuthToken({ userId: created.user.id, email: created.user.email });
  res.cookie('kec_token', authToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.status(201).json({
    message: 'Registration submitted. Please verify your email.',
    token: authToken,
    registrationCode: created.registration.registrationCode,
    teamInviteCode: created.team?.inviteCode ?? null,
    verifyUrl: env.nodeEnv !== 'production' ? verifyUrl : undefined,
  });
});

registrationRouter.get('/me', authenticate, async (req: AuthenticatedRequest, res) => {
  if (!req.user?.participantId) {
    res.json({ registration: null });
    return;
  }
  const registration = await prisma.registration.findFirst({
    where: { participantId: req.user.participantId },
    include: {
      track: true,
      payment: true,
      team: {
        include: {
          teamId: true,
          members: {
            include: {
              participant: {
                include: { participantId: true },
              },
            },
          },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ registration });
});
