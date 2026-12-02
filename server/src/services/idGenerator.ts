import { IDCardStatus, Prisma, RegistrationStatus } from '@prisma/client';
import { env } from '../config/env.js';
import { writeAuditLog } from '../lib/audit.js';
import { generateRandomToken, signQRToken } from '../lib/crypto.js';
import { sendEmail } from '../lib/email.js';
import { prisma } from '../lib/prisma.js';

function pad6(num: number): string {
  return String(num).padStart(6, '0');
}

export async function nextSequenceCode(
  tx: Prisma.TransactionClient,
  key: 'PARTICIPANT' | 'TEAM' | 'REGISTRATION' | 'CARD' | 'PASS' | 'CERT',
  prefix: string
): Promise<string> {
  const seq = await tx.iDSequence.upsert({
    where: { key },
    update: { value: { increment: 1 } },
    create: { key, value: 1 },
  });
  const tagMap = {
    PARTICIPANT: 'P',
    TEAM: 'T',
    REGISTRATION: 'R',
    CARD: 'CARD',
    PASS: 'PASS',
    CERT: 'CERT',
  };
  return `${prefix}-${tagMap[key]}-${pad6(seq.value)}`;
}

async function getEventPrefix(tx: Prisma.TransactionClient): Promise<string> {
  const cfg = await tx.eventConfig.findUnique({ where: { id: 'default' } });
  return cfg?.idPrefix || 'KEC26';
}

export async function ensureParticipantIDInTx(
  tx: Prisma.TransactionClient,
  participantId: string,
  prefix: string
) {
  const existing = await tx.participantID.findUnique({
    where: { participantId },
  });
  if (existing) return existing;

  const code = await nextSequenceCode(tx, 'PARTICIPANT', prefix);
  return tx.participantID.create({
    data: { code, participantId },
  });
}

export async function ensureTeamIDInTx(
  tx: Prisma.TransactionClient,
  teamId: string,
  prefix: string
) {
  const existing = await tx.teamID.findUnique({
    where: { teamId },
  });
  if (existing) return existing;

  const code = await nextSequenceCode(tx, 'TEAM', prefix);
  return tx.teamID.create({
    data: { code, teamId },
  });
}

export async function issueIndividualIDCardInTx(
  tx: Prisma.TransactionClient,
  participantId: string,
  prefix: string,
  reissuedFrom?: string
) {
  const activeExisting = await tx.iDCard.findFirst({
    where: {
      participantId,
      isTeamPass: false,
      status: IDCardStatus.ACTIVE,
    },
    include: { verificationToken: true },
  });
  if (activeExisting && !reissuedFrom) {
    return activeExisting;
  }

  const cardNumber = await nextSequenceCode(tx, 'CARD', prefix);
  const card = await tx.iDCard.create({
    data: {
      cardNumber,
      isTeamPass: false,
      participantId,
      status: IDCardStatus.ACTIVE,
      reissuedFrom: reissuedFrom ?? null,
    },
  });

  const token = generateRandomToken(24);
  const signature = signQRToken(token, card.id);
  const qr = await tx.qRVerificationToken.create({
    data: {
      token,
      signature,
      idCardId: card.id,
    },
  });

  return { ...card, verificationToken: qr };
}

export async function issueTeamPassInTx(
  tx: Prisma.TransactionClient,
  teamId: string,
  prefix: string,
  reissuedFrom?: string
) {
  const activeExisting = await tx.iDCard.findFirst({
    where: {
      teamId,
      isTeamPass: true,
      status: IDCardStatus.ACTIVE,
    },
    include: { verificationToken: true },
  });
  if (activeExisting && !reissuedFrom) {
    return activeExisting;
  }

  const cardNumber = await nextSequenceCode(tx, 'PASS', prefix);
  const card = await tx.iDCard.create({
    data: {
      cardNumber,
      isTeamPass: true,
      teamId,
      status: IDCardStatus.ACTIVE,
      reissuedFrom: reissuedFrom ?? null,
    },
  });

  const token = generateRandomToken(24);
  const signature = signQRToken(token, card.id);
  const qr = await tx.qRVerificationToken.create({
    data: {
      token,
      signature,
      idCardId: card.id,
    },
  });

  return { ...card, verificationToken: qr };
}

export async function approveRegistrationAndIssueIDs(
  registrationId: string,
  reviewerUserId: string
) {
  const result = await prisma.$transaction(async (tx) => {
    const reg = await tx.registration.findUnique({
      where: { id: registrationId },
      include: {
        participant: { include: { user: true } },
        team: {
          include: {
            members: { include: { participant: { include: { user: true } } } },
          },
        },
      },
    });

    if (!reg) {
      throw new Error('Registration not found.');
    }
    if (!reg.participant.user.emailVerified) {
      throw new Error(
        'Cannot approve registration before participant email verification is complete.'
      );
    }

    const prefix = await getEventPrefix(tx);

    const updatedReg = await tx.registration.update({
      where: { id: registrationId },
      data: {
        status: RegistrationStatus.APPROVED,
        reviewedBy: reviewerUserId,
        reviewedAt: new Date(),
        rejectionReason: null,
      },
    });

    const pId = await ensureParticipantIDInTx(tx, reg.participantId, prefix);
    const card = await issueIndividualIDCardInTx(tx, reg.participantId, prefix);

    let teamIdRecord = null;
    let teamPass = null;
    const memberCards: Array<{ email: string; fullName: string; participantCode: string }> = [];

    if (reg.teamId && reg.team) {
      teamIdRecord = await ensureTeamIDInTx(tx, reg.teamId, prefix);
      teamPass = await issueTeamPassInTx(tx, reg.teamId, prefix);

      for (const m of reg.team.members) {
        const mPid = await ensureParticipantIDInTx(tx, m.participantId, prefix);
        await issueIndividualIDCardInTx(tx, m.participantId, prefix);
        memberCards.push({
          email: m.participant.email,
          fullName: m.participant.fullName,
          participantCode: mPid.code,
        });
      }
    }

    return {
      registration: updatedReg,
      participantCode: pId.code,
      cardNumber: card.cardNumber,
      teamCode: teamIdRecord?.code ?? null,
      teamPassNumber: teamPass?.cardNumber ?? null,
      recipientEmail: reg.participant.email,
      recipientName: reg.participant.fullName,
      memberCards,
    };
  });

  await writeAuditLog({
    actorId: reviewerUserId,
    action: 'APPROVE_REGISTRATION_AND_ISSUE_IDS',
    entityType: 'Registration',
    entityId: registrationId,
    details: {
      participantCode: result.participantCode,
      teamCode: result.teamCode,
      cardNumber: result.cardNumber,
    },
  });

  await sendEmail({
    to: result.recipientEmail,
    subject: 'Registration Approved — Your Digital Hackathon ID Card is Ready',
    html: `<p>Hello ${result.recipientName},</p>
      <p>Your hackathon registration has been <strong>approved</strong>.</p>
      <p><strong>Participant ID:</strong> ${result.participantCode}</p>
      ${result.teamCode ? `<p><strong>Team ID:</strong> ${result.teamCode}</p>` : ''}
      <p>Log in to your <a href="${env.clientUrl}/dashboard">Participant Dashboard</a> to preview and download your Digital ID Card (PDF & PNG).</p>`,
  });

  return result;
}
