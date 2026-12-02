import { IDCardStatus } from '@prisma/client';
import { Router } from 'express';
import { verifyQRSignature } from '../lib/crypto.js';
import { prisma } from '../lib/prisma.js';

export const verifyRouter = Router();

// Public QR verification endpoint — strictly NO private data (no email, phone, address, payment)
verifyRouter.get('/:token', async (req, res) => {
  const token = String(req.params.token);
  if (!token || token.length < 16) {
    res.status(400).json({ valid: false, status: 'INVALID', message: 'Invalid verification token.' });
    return;
  }

  const qrRecord = await prisma.qRVerificationToken.findUnique({
    where: { token },
    include: {
      idCard: {
        include: {
          participant: {
            select: {
              fullName: true,
              collegeName: true,
              department: true,
              participantId: { select: { code: true } },
              registrations: {
                select: { status: true },
                orderBy: { createdAt: 'desc' },
                take: 1,
              },
              teamMembers: {
                select: {
                  role: true,
                  team: {
                    select: {
                      name: true,
                      teamId: { select: { code: true } },
                    },
                  },
                },
                take: 1,
              },
            },
          },
          team: {
            select: {
              name: true,
              collegeName: true,
              teamId: { select: { code: true } },
              track: { select: { name: true } },
              members: {
                select: {
                  role: true,
                  participant: {
                    select: {
                      fullName: true,
                      participantId: { select: { code: true } },
                    },
                  },
                },
              },
              registrations: {
                select: { status: true },
                orderBy: { createdAt: 'desc' },
                take: 1,
              },
            },
          },
        },
      },
    },
  });

  if (!qrRecord) {
    res.status(404).json({
      valid: false,
      status: 'INVALID',
      message: 'Verification record not found.',
    });
    return;
  }

  const signatureValid = verifyQRSignature(
    qrRecord.token,
    qrRecord.idCardId,
    qrRecord.signature
  );

  if (!signatureValid || qrRecord.isRevoked || qrRecord.idCard.status !== IDCardStatus.ACTIVE) {
    res.status(403).json({
      valid: false,
      status: 'REVOKED',
      message:
        qrRecord.idCard.revokedReason ||
        'This ID card has been revoked or is no longer valid.',
    });
    return;
  }

  const config = await prisma.eventConfig.findUnique({
    where: { id: 'default' },
    select: { hackathonName: true, edition: true, institutionName: true },
  });

  if (qrRecord.idCard.isTeamPass && qrRecord.idCard.team) {
    const team = qrRecord.idCard.team;
    res.json({
      valid: true,
      type: 'TEAM_PASS',
      status: 'VALID',
      cardNumber: qrRecord.idCard.cardNumber,
      teamName: team.name,
      teamId: team.teamId?.code ?? null,
      trackName: team.track?.name ?? null,
      registrationStatus: team.registrations[0]?.status ?? 'APPROVED',
      members: team.members.map((m) => ({
        name: m.participant.fullName,
        participantId: m.participant.participantId?.code ?? null,
        role: m.role,
      })),
      eventEdition: config?.edition ?? '2026',
      hackathonName: config?.hackathonName ?? 'ZERO-ONE HACKATHON',
    });
    return;
  }

  const participant = qrRecord.idCard.participant;
  if (!participant) {
    res.status(404).json({ valid: false, status: 'INVALID', message: 'Participant not found.' });
    return;
  }

  const teamInfo = participant.teamMembers[0];
  res.json({
    valid: true,
    type: 'INDIVIDUAL_ID',
    status: 'VALID',
    cardNumber: qrRecord.idCard.cardNumber,
    participantName: participant.fullName,
    participantId: participant.participantId?.code ?? null,
    teamName: teamInfo?.team.name ?? null,
    teamId: teamInfo?.team.teamId?.code ?? null,
    role: teamInfo?.role ?? 'INDIVIDUAL',
    registrationStatus: participant.registrations[0]?.status ?? 'APPROVED',
    eventEdition: config?.edition ?? '2026',
    hackathonName: config?.hackathonName ?? 'ZERO-ONE HACKATHON',
  });
});
