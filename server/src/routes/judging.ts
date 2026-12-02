import { RoleType } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { writeAuditLog } from '../lib/audit.js';
import { prisma } from '../lib/prisma.js';
import { authenticate, AuthenticatedRequest, requireRoles } from '../middleware/auth.js';

export const judgingRouter = Router();
judgingRouter.use(authenticate, requireRoles(RoleType.JUDGE, RoleType.SUPER_ADMIN));

judgingRouter.get('/assignments', async (req: AuthenticatedRequest, res) => {
  if (!req.user?.judgeId) {
    res.json({ assignments: [] });
    return;
  }

  const assignments = await prisma.judgeAssignment.findMany({
    where: { judgeId: req.user.judgeId },
    include: {
      team: {
        include: {
          teamId: true,
          track: true,
          submissions: {
            include: {
              problemStatement: true,
              evaluations: { where: { judgeId: req.user.judgeId } },
            },
          },
        },
      },
    },
  });

  res.json({ assignments });
});

const evaluateSchema = z.object({
  submissionId: z.string().min(1),
  innovationScore: z.number().min(0).max(20),
  technicalScore: z.number().min(0).max(25),
  relevanceScore: z.number().min(0).max(15),
  creativityScore: z.number().min(0).max(15),
  impactScore: z.number().min(0).max(15),
  presentationScore: z.number().min(0).max(10),
  feedback: z.string().max(2000).optional(),
  isFinalized: z.boolean().default(false),
});

judgingRouter.post('/evaluate', async (req: AuthenticatedRequest, res) => {
  if (!req.user?.judgeId) {
    res.status(403).json({ error: 'Judge profile required.' });
    return;
  }

  const parsed = evaluateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid evaluation scores.', details: parsed.error.flatten() });
    return;
  }

  const d = parsed.data;
  const submission = await prisma.projectSubmission.findUnique({
    where: { id: d.submissionId },
  });
  if (!submission) {
    res.status(404).json({ error: 'Project submission not found.' });
    return;
  }

  // Verify assignment unless SUPER_ADMIN
  if (!req.user.roles.includes(RoleType.SUPER_ADMIN)) {
    const assigned = await prisma.judgeAssignment.findUnique({
      where: {
        judgeId_teamId: { judgeId: req.user.judgeId, teamId: submission.teamId },
      },
    });
    if (!assigned) {
      res.status(403).json({ error: 'You are not assigned to evaluate this team.' });
      return;
    }
  }

  const totalScore =
    d.innovationScore +
    d.technicalScore +
    d.relevanceScore +
    d.creativityScore +
    d.impactScore +
    d.presentationScore;

  const evaluation = await prisma.evaluation.upsert({
    where: {
      judgeId_submissionId: { judgeId: req.user.judgeId, submissionId: d.submissionId },
    },
    update: {
      innovationScore: d.innovationScore,
      technicalScore: d.technicalScore,
      relevanceScore: d.relevanceScore,
      creativityScore: d.creativityScore,
      impactScore: d.impactScore,
      presentationScore: d.presentationScore,
      totalScore,
      feedback: d.feedback ?? null,
      isFinalized: d.isFinalized,
    },
    create: {
      judgeId: req.user.judgeId,
      submissionId: d.submissionId,
      innovationScore: d.innovationScore,
      technicalScore: d.technicalScore,
      relevanceScore: d.relevanceScore,
      creativityScore: d.creativityScore,
      impactScore: d.impactScore,
      presentationScore: d.presentationScore,
      totalScore,
      feedback: d.feedback ?? null,
      isFinalized: d.isFinalized,
    },
  });

  await writeAuditLog({
    actorId: req.user.id,
    action: 'PROJECT_EVALUATED',
    entityType: 'Evaluation',
    entityId: evaluation.id,
    details: { submissionId: d.submissionId, totalScore, isFinalized: d.isFinalized },
    ipAddress: req.ip,
  });

  res.json({ evaluation });
});
