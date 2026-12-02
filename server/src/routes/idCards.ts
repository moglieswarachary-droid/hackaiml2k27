import { IDCardStatus, RoleType } from '@prisma/client';
import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authenticate, AuthenticatedRequest, requireRoles } from '../middleware/auth.js';
import {
  buildBulkIDCardsPdf,
  buildIndividualIDCardPdf,
  buildTeamPassPdf,
  IndividualCardPayload,
} from '../services/pdfService.js';

export const idCardsRouter = Router();

idCardsRouter.get('/my', authenticate, async (req: AuthenticatedRequest, res) => {
  if (!req.user?.participantId) {
    res.json({ individualCard: null, teamPass: null });
    return;
  }

  const individualCard = await prisma.iDCard.findFirst({
    where: {
      participantId: req.user.participantId,
      isTeamPass: false,
      status: IDCardStatus.ACTIVE,
    },
    include: {
      verificationToken: { select: { token: true, isRevoked: true } },
      participant: {
        include: {
          participantId: true,
          teamMembers: {
            include: {
              team: { include: { teamId: true, track: true } },
            },
          },
        },
      },
    },
  });

  const teamId = individualCard?.participant?.teamMembers[0]?.teamId;
  const teamPass = teamId
    ? await prisma.iDCard.findFirst({
        where: { teamId, isTeamPass: true, status: IDCardStatus.ACTIVE },
        include: {
          verificationToken: { select: { token: true, isRevoked: true } },
          team: {
            include: {
              teamId: true,
              track: true,
              leader: { include: { participantId: true } },
              members: {
                include: {
                  participant: { include: { participantId: true } },
                },
              },
            },
          },
        },
      })
    : null;

  res.json({ individualCard, teamPass });
});

idCardsRouter.get(
  '/bulk/pdf',
  authenticate,
  requireRoles(RoleType.ID_CARD_MANAGER, RoleType.EVENT_ADMIN, RoleType.SUPER_ADMIN),
  async (_req, res) => {
    const config = await prisma.eventConfig.findUnique({ where: { id: 'default' } });
    const cards = await prisma.iDCard.findMany({
      where: { isTeamPass: false, status: IDCardStatus.ACTIVE },
      include: {
        verificationToken: true,
        participant: {
          include: {
            participantId: true,
            teamMembers: {
              include: { team: { include: { teamId: true } } },
            },
          },
        },
      },
      orderBy: { issuedAt: 'asc' },
    });

    const payloads: IndividualCardPayload[] = cards
      .filter((c) => c.participant && c.verificationToken)
      .map((c) => {
        const p = c.participant!;
        const tm = p.teamMembers[0];
        return {
          cardNumber: c.cardNumber,
          participantCode: p.participantId?.code ?? 'PENDING',
          fullName: p.fullName,
          collegeName: p.collegeName,
          department: p.department,
          teamName: tm?.team.name ?? null,
          teamCode: tm?.team.teamId?.code ?? null,
          role: tm ? (tm.role === 'LEADER' ? 'Team Leader' : 'Team Member') : 'Individual',
          photoUrl: p.photoUrl,
          verifyToken: c.verificationToken!.token,
          hackathonName: config?.hackathonName ?? 'ZERO-ONE HACKATHON',
          edition: config?.edition ?? '2026',
          institutionName: config?.institutionName ?? 'Kuppam Engineering College',
          departmentName:
            config?.departmentName ??
            'Computer Science and Engineering (Artificial Intelligence & Machine Learning)',
          venue: config?.venue ?? 'Kuppam Engineering College, Kuppam, Andhra Pradesh',
          officialEmail: config?.officialEmail ?? '[OFFICIAL_EMAIL]',
          emergencyContact: config?.emergencyContact ?? '[EMERGENCY_CONTACT]',
        };
      });

    if (payloads.length === 0) {
      res.status(404).json({ error: 'No active ID cards found to export.' });
      return;
    }

    const pdf = await buildBulkIDCardsPdf(payloads);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="kec-hackathon-bulk-id-cards.pdf"');
    res.send(pdf);
  }
);

idCardsRouter.get('/:id/pdf', authenticate, async (req: AuthenticatedRequest, res) => {
  const cardId = String(req.params.id);
  const card = await prisma.iDCard.findUnique({
    where: { id: cardId },
    include: {
      verificationToken: true,
      participant: {
        include: {
          participantId: true,
          teamMembers: {
            include: { team: { include: { teamId: true } } },
          },
        },
      },
      team: {
        include: {
          teamId: true,
          track: true,
          leader: true,
          members: {
            include: {
              participant: { include: { participantId: true } },
            },
          },
        },
      },
    },
  });

  if (!card || !card.verificationToken) {
    res.status(404).json({ error: 'ID card not found.' });
    return;
  }

  const isStaff = req.user!.roles.some((r) =>
    (
      [
        RoleType.SUPER_ADMIN,
        RoleType.EVENT_ADMIN,
        RoleType.ID_CARD_MANAGER,
        RoleType.REGISTRATION_MANAGER,
      ] as RoleType[]
    ).includes(r)
  );
  const isOwner =
    (card.participantId && card.participantId === req.user!.participantId) ||
    (card.team &&
      card.team.members.some((m) => m.participantId === req.user!.participantId));

  if (!isStaff && !isOwner) {
    res.status(403).json({ error: 'Forbidden.' });
    return;
  }

  if (card.status !== IDCardStatus.ACTIVE || card.verificationToken.isRevoked) {
    res.status(403).json({ error: 'This ID card has been revoked and cannot be downloaded.' });
    return;
  }

  const config = await prisma.eventConfig.findUnique({ where: { id: 'default' } });

  if (card.isTeamPass && card.team) {
    const pdf = await buildTeamPassPdf({
      cardNumber: card.cardNumber,
      teamCode: card.team.teamId?.code ?? 'PENDING',
      teamName: card.team.name,
      collegeName: card.team.collegeName,
      trackName: card.team.track?.name ?? 'Open Innovation',
      leaderName: card.team.leader.fullName,
      members: card.team.members.map((m) => ({
        fullName: m.participant.fullName,
        participantCode: m.participant.participantId?.code ?? 'PENDING',
        role: m.role,
      })),
      verifyToken: card.verificationToken.token,
      hackathonName: config?.hackathonName ?? 'ZERO-ONE HACKATHON',
      edition: config?.edition ?? '2026',
      institutionName: config?.institutionName ?? 'Kuppam Engineering College',
    });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${card.cardNumber}.pdf"`);
    res.send(pdf);
    return;
  }

  const p = card.participant!;
  const tm = p.teamMembers[0];
  const pdf = await buildIndividualIDCardPdf({
    cardNumber: card.cardNumber,
    participantCode: p.participantId?.code ?? 'PENDING',
    fullName: p.fullName,
    collegeName: p.collegeName,
    department: p.department,
    teamName: tm?.team.name ?? null,
    teamCode: tm?.team.teamId?.code ?? null,
    role: tm ? (tm.role === 'LEADER' ? 'Team Leader' : 'Team Member') : 'Individual',
    photoUrl: p.photoUrl,
    verifyToken: card.verificationToken.token,
    hackathonName: config?.hackathonName ?? 'ZERO-ONE HACKATHON',
    edition: config?.edition ?? '2026',
    institutionName: config?.institutionName ?? 'Kuppam Engineering College',
    departmentName:
      config?.departmentName ??
      'Computer Science and Engineering (Artificial Intelligence & Machine Learning)',
    venue: config?.venue ?? 'Kuppam Engineering College, Kuppam, Andhra Pradesh',
    officialEmail: config?.officialEmail ?? '[OFFICIAL_EMAIL]',
    emergencyContact: config?.emergencyContact ?? '[EMERGENCY_CONTACT]',
  });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${card.cardNumber}.pdf"`);
  res.send(pdf);
});
