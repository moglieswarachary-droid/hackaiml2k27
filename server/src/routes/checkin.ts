import { IDCardStatus, RoleType } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { writeAuditLog } from '../lib/audit.js';
import { verifyQRSignature } from '../lib/crypto.js';
import { prisma } from '../lib/prisma.js';
import { authenticate, AuthenticatedRequest, requireRoles } from '../middleware/auth.js';

export const checkinRouter = Router();
checkinRouter.use(
  authenticate,
  requireRoles(RoleType.CHECK_IN_STAFF, RoleType.EVENT_ADMIN, RoleType.SUPER_ADMIN)
);

const scanSchema = z.object({
  qrToken: z.string().optional(),
  participantCode: z.string().optional(),
  method: z.enum(['QR_SCAN', 'MANUAL_ID']).default('QR_SCAN'),
});

checkinRouter.post('/scan', async (req: AuthenticatedRequest, res) => {
  const parsed = scanSchema.safeParse(req.body);
  if (!parsed.success || (!parsed.data.qrToken && !parsed.data.participantCode)) {
    res.status(400).json({ error: 'Provide either qrToken or participantCode.' });
    return;
  }

  let participantId: string | null = null;
  let teamId: string | null = null;

  if (parsed.data.qrToken) {
    // Support full URL or raw token
    const raw = parsed.data.qrToken.trim();
    const token = raw.includes('/verify/') ? raw.split('/verify/').pop()!.split('?')[0] : raw;

    const qr = await prisma.qRVerificationToken.findUnique({
      where: { token },
      include: { idCard: true },
    });

    if (!qr) {
      res.status(404).json({ status: 'INVALID', message: 'Invalid QR code.' });
      return;
    }

    const sigOk = verifyQRSignature(qr.token, qr.idCardId, qr.signature);
    if (!sigOk || qr.isRevoked || qr.idCard.status !== IDCardStatus.ACTIVE) {
      res.status(403).json({ status: 'REVOKED', message: 'ID card has been revoked or is invalid.' });
      return;
    }
    if (!qr.idCard.participantId) {
      res.status(400).json({
        status: 'TEAM_PASS_ONLY',
        message: 'Team Pass scanned. Please scan individual participant ID cards for check-in.',
      });
      return;
    }
    participantId = qr.idCard.participantId;
  } else if (parsed.data.participantCode) {
    const pid = await prisma.participantID.findUnique({
      where: { code: parsed.data.participantCode.trim().toUpperCase() },
    });
    if (!pid) {
      res.status(404).json({ status: 'INVALID', message: 'Participant ID not found.' });
      return;
    }
    participantId = pid.participantId;
  }

  const participant = await prisma.participant.findUnique({
    where: { id: participantId! },
    include: {
      participantId: true,
      registrations: { orderBy: { createdAt: 'desc' }, take: 1 },
      teamMembers: { include: { team: { include: { teamId: true } } }, take: 1 },
      checkIns: true,
    },
  });

  if (!participant) {
    res.status(404).json({ status: 'INVALID', message: 'Participant record not found.' });
    return;
  }

  const regStatus = participant.registrations[0]?.status ?? 'APPROVED';
  if (regStatus !== 'APPROVED' && participant.teamMembers.length === 0) {
    res.status(403).json({ status: 'NOT_APPROVED', message: 'Participant registration is not approved.' });
    return;
  }

  if (participant.checkIns.length > 0) {
    res.status(409).json({
      status: 'ALREADY_CHECKED_IN',
      message: 'Duplicate check-in prevented. Participant already checked in.',
      checkedInAt: participant.checkIns[0].checkedInAt,
      participant: {
        name: participant.fullName,
        participantId: participant.participantId?.code ?? null,
        team: participant.teamMembers[0]?.team.name ?? null,
        college: participant.collegeName,
        registrationStatus: regStatus,
      },
    });
    return;
  }

  teamId = participant.teamMembers[0]?.teamId ?? null;
  const checkIn = await prisma.checkIn.create({
    data: {
      participantId: participant.id,
      teamId,
      checkedInById: req.user!.id,
      method: parsed.data.method,
    },
  });

  await writeAuditLog({
    actorId: req.user!.id,
    action: 'PARTICIPANT_CHECKED_IN',
    entityType: 'CheckIn',
    entityId: checkIn.id,
    details: { participantCode: participant.participantId?.code, method: parsed.data.method },
    ipAddress: req.ip,
  });

  res.status(201).json({
    status: 'VALID_PARTICIPANT',
    message: 'Participant verified and checked in successfully.',
    checkedInAt: checkIn.checkedInAt,
    participant: {
      name: participant.fullName,
      participantId: participant.participantId?.code ?? null,
      team: participant.teamMembers[0]?.team.name ?? null,
      teamId: participant.teamMembers[0]?.team.teamId?.code ?? null,
      college: participant.collegeName,
      registrationStatus: regStatus,
      checkInStatus: 'CHECKED_IN',
    },
  });
});

checkinRouter.get('/recent', async (_req, res) => {
  const checkIns = await prisma.checkIn.findMany({
    orderBy: { checkedInAt: 'desc' },
    take: 50,
    include: {
      participant: {
        select: {
          fullName: true,
          collegeName: true,
          participantId: { select: { code: true } },
        },
      },
      team: { select: { name: true, teamId: { select: { code: true } } } },
    },
  });
  const totalCheckedIn = await prisma.checkIn.count();
  res.json({ checkIns, totalCheckedIn });
});
