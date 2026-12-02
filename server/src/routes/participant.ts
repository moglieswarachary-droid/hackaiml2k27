import { SubmissionStatus, TeamRole } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { writeAuditLog } from '../lib/audit.js';
import { hashPassword } from '../lib/crypto.js';
import { prisma } from '../lib/prisma.js';
import { authenticate, AuthenticatedRequest } from '../middleware/auth.js';
import { uploadSubmissionFile } from '../middleware/upload.js';
import { ensureParticipantIDInTx, issueIndividualIDCardInTx } from '../services/idGenerator.js';

export const participantRouter = Router();
participantRouter.use(authenticate);

participantRouter.get('/dashboard', async (req: AuthenticatedRequest, res) => {
  if (!req.user?.participantId) {
    res.status(404).json({ error: 'Participant profile not found.' });
    return;
  }

  const participant = await prisma.participant.findUnique({
    where: { id: req.user.participantId },
    include: {
      participantId: true,
      registrations: {
        include: { track: true, payment: true },
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
      teamMembers: {
        include: {
          team: {
            include: {
              teamId: true,
              track: true,
              leader: { include: { participantId: true } },
              members: {
                include: {
                  participant: {
                    include: { participantId: true },
                  },
                },
              },
              submissions: true,
            },
          },
        },
      },
      certificates: { where: { isPublished: true } },
      checkIns: true,
    },
  });

  res.json({ participant, emailVerified: req.user.emailVerified });
});

const addMemberSchema = z.object({
  fullName: z.string().min(2).max(120),
  email: z.string().email(),
  mobile: z.string().min(8).max(20),
  collegeName: z.string().min(2).max(200),
  department: z.string().min(2).max(120),
  academicYear: z.string().min(1).max(30),
  city: z.string().min(2).max(100),
  state: z.string().min(2).max(100),
});

participantRouter.post('/team/add-member', async (req: AuthenticatedRequest, res) => {
  if (!req.user?.participantId) {
    res.status(403).json({ error: 'Only participants can manage teams.' });
    return;
  }
  const parsed = addMemberSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid member details.', details: parsed.error.flatten() });
    return;
  }

  const team = await prisma.team.findFirst({
    where: { leaderId: req.user.participantId },
    include: {
      members: true,
      registrations: { orderBy: { createdAt: 'desc' }, take: 1 },
    },
  });
  if (!team) {
    res.status(403).json({ error: 'Only a Team Leader can add members.' });
    return;
  }

  const config = await prisma.eventConfig.findUnique({ where: { id: 'default' } });
  const maxSize = config?.maxTeamSize ?? team.maxSize;
  if (team.members.length >= maxSize) {
    res.status(400).json({ error: `Team is already at maximum size (${maxSize}).` });
    return;
  }

  const email = parsed.data.email.toLowerCase().trim();
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    res.status(409).json({ error: 'A user with this email already exists.' });
    return;
  }

  const tempHash = await hashPassword('KEC@Member2026');
  const prefix = config?.idPrefix || 'KEC26';

  const member = await prisma.$transaction(async (tx) => {
    const u = await tx.user.create({
      data: {
        email,
        passwordHash: tempHash,
        fullName: parsed.data.fullName.trim(),
        emailVerified: true,
      },
    });
    const p = await tx.participant.create({
      data: {
        userId: u.id,
        fullName: parsed.data.fullName.trim(),
        email,
        mobile: parsed.data.mobile.trim(),
        collegeName: parsed.data.collegeName.trim(),
        department: parsed.data.department.trim(),
        academicYear: parsed.data.academicYear.trim(),
        city: parsed.data.city.trim(),
        state: parsed.data.state.trim(),
      },
    });
    const tm = await tx.teamMember.create({
      data: {
        teamId: team.id,
        participantId: p.id,
        role: TeamRole.MEMBER,
        verified: true,
      },
    });

    if (team.registrations[0]?.status === 'APPROVED') {
      await ensureParticipantIDInTx(tx, p.id, prefix);
      await issueIndividualIDCardInTx(tx, p.id, prefix);
    }
    return tm;
  });

  res.status(201).json({ message: 'Team member added.', member });
});

participantRouter.post(
  '/submission/upload',
  uploadSubmissionFile.single('file'),
  (req, res) => {
    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded.' });
      return;
    }
    res.json({ fileUrl: `/uploads/${req.file.filename}`, originalName: req.file.originalname });
  }
);

const submissionSchema = z.object({
  title: z.string().min(3).max(160),
  abstract: z.string().min(20).max(2000),
  solutionDesc: z.string().min(20).max(8000),
  trackId: z.string().min(1),
  problemStatementId: z.string().optional().nullable(),
  technologies: z.array(z.string().min(1)).min(1),
  githubUrl: z.string().url(),
  liveDemoUrl: z.string().url().optional().or(z.literal('')).nullable(),
  videoUrl: z.string().url().optional().or(z.literal('')).nullable(),
  presentationUrl: z.string().optional().nullable(),
  supportingFiles: z.array(z.string()).optional(),
  isFinal: z.boolean().optional(),
});

participantRouter.post('/submission', async (req: AuthenticatedRequest, res) => {
  if (!req.user?.participantId) {
    res.status(403).json({ error: 'Only registered participants can submit projects.' });
    return;
  }

  const parsed = submissionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid submission data.', details: parsed.error.flatten() });
    return;
  }

  const config = await prisma.eventConfig.findUnique({ where: { id: 'default' } });
  if (config?.submissionDeadline && new Date() > config.submissionDeadline) {
    res.status(400).json({ error: 'Project submission deadline has passed.' });
    return;
  }

  // Find participant's team (or create/require approved registration)
  const membership = await prisma.teamMember.findFirst({
    where: { participantId: req.user.participantId },
    include: {
      team: {
        include: {
          registrations: { orderBy: { createdAt: 'desc' }, take: 1 },
        },
      },
    },
  });

  if (!membership) {
    res.status(400).json({ error: 'You must belong to an approved team to submit a project.' });
    return;
  }

  const regStatus = membership.team.registrations[0]?.status;
  if (regStatus !== 'APPROVED') {
    res.status(403).json({ error: 'Your team registration must be approved before submitting.' });
    return;
  }

  const d = parsed.data;
  const status = d.isFinal ? SubmissionStatus.SUBMITTED : SubmissionStatus.DRAFT;

  const submission = await prisma.projectSubmission.upsert({
    where: { teamId: membership.teamId },
    update: {
      title: d.title.trim(),
      abstract: d.abstract.trim(),
      solutionDesc: d.solutionDesc.trim(),
      trackId: d.trackId,
      problemStatementId: d.problemStatementId || null,
      technologies: d.technologies,
      githubUrl: d.githubUrl.trim(),
      liveDemoUrl: d.liveDemoUrl || null,
      videoUrl: d.videoUrl || null,
      presentationUrl: d.presentationUrl || null,
      supportingFiles: d.supportingFiles ?? [],
      status,
      submittedAt: d.isFinal ? new Date() : null,
    },
    create: {
      teamId: membership.teamId,
      trackId: d.trackId,
      problemStatementId: d.problemStatementId || null,
      title: d.title.trim(),
      abstract: d.abstract.trim(),
      solutionDesc: d.solutionDesc.trim(),
      technologies: d.technologies,
      githubUrl: d.githubUrl.trim(),
      liveDemoUrl: d.liveDemoUrl || null,
      videoUrl: d.videoUrl || null,
      presentationUrl: d.presentationUrl || null,
      supportingFiles: d.supportingFiles ?? [],
      status,
      submittedAt: d.isFinal ? new Date() : null,
    },
  });

  await writeAuditLog({
    actorId: req.user.id,
    action: d.isFinal ? 'PROJECT_FINAL_SUBMITTED' : 'PROJECT_DRAFT_SAVED',
    entityType: 'ProjectSubmission',
    entityId: submission.id,
    ipAddress: req.ip,
  });

  res.json({ submission });
});
