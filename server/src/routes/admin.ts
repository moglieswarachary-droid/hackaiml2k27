import { IDCardStatus, RegistrationStatus, RoleType, SubmissionStatus } from '@prisma/client';
import { Router } from 'express';
import * as XLSX from 'xlsx';
import { writeAuditLog } from '../lib/audit.js';
import { hashPassword } from '../lib/crypto.js';
import { devEmailOutbox, sendEmail } from '../lib/email.js';
import { prisma } from '../lib/prisma.js';
import { authenticate, AuthenticatedRequest, requireRoles } from '../middleware/auth.js';
import { uploadPhoto } from '../middleware/upload.js';
import {
  approveRegistrationAndIssueIDs,
  issueIndividualIDCardInTx,
  issueTeamPassInTx,
  nextSequenceCode,
} from '../services/idGenerator.js';

export const adminRouter = Router();
adminRouter.use(authenticate);

const ALL_ADMIN_ROLES = [
  RoleType.SUPER_ADMIN,
  RoleType.EVENT_ADMIN,
  RoleType.REGISTRATION_MANAGER,
  RoleType.ID_CARD_MANAGER,
];

// 1. Dashboard Metrics
adminRouter.get('/metrics', requireRoles(...ALL_ADMIN_ROLES), async (_req, res) => {
  const [
    totalRegistrations,
    individualParticipants,
    totalTeams,
    verifiedParticipants,
    pendingApprovals,
    approvedRegistrations,
    totalSubmissions,
    totalCheckedIn,
    tracks,
  ] = await Promise.all([
    prisma.registration.count(),
    prisma.participant.count(),
    prisma.team.count(),
    prisma.user.count({ where: { emailVerified: true, participant: { isNot: null } } }),
    prisma.registration.count({ where: { status: RegistrationStatus.PENDING_APPROVAL } }),
    prisma.registration.count({ where: { status: RegistrationStatus.APPROVED } }),
    prisma.projectSubmission.count({ where: { status: { not: SubmissionStatus.DRAFT } } }),
    prisma.checkIn.count(),
    prisma.track.findMany({
      include: { _count: { select: { registrations: true, submissions: true } } },
      orderBy: { orderIndex: 'asc' },
    }),
  ]);

  res.json({
    metrics: {
      totalRegistrations,
      individualParticipants,
      totalTeams,
      verifiedParticipants,
      pendingApprovals,
      approvedRegistrations,
      totalSubmissions,
      totalCheckedIn,
      trackStats: tracks.map((t) => ({
        id: t.id,
        name: t.name,
        registrations: t._count.registrations,
        submissions: t._count.submissions,
      })),
    },
  });
});

// 2. Event Config
adminRouter.put(
  '/config',
  requireRoles(RoleType.EVENT_ADMIN, RoleType.SUPER_ADMIN),
  async (req: AuthenticatedRequest, res) => {
    const data = { ...req.body };
    delete data.id;
    delete data.updatedAt;
    const dateFields = [
      'eventStartDate',
      'eventEndDate',
      'registrationOpenDate',
      'registrationCloseDate',
      'submissionDeadline',
    ];
    for (const f of dateFields) {
      if (data[f] === '' || data[f] === null) data[f] = null;
      else if (typeof data[f] === 'string') data[f] = new Date(data[f]);
    }
    const config = await prisma.eventConfig.update({
      where: { id: 'default' },
      data,
    });
    await writeAuditLog({
      actorId: req.user!.id,
      action: 'EVENT_CONFIG_UPDATED',
      entityType: 'EventConfig',
      entityId: 'default',
    });
    res.json({ config });
  }
);

// 3. Registrations Management
adminRouter.get(
  '/registrations',
  requireRoles(RoleType.REGISTRATION_MANAGER, RoleType.EVENT_ADMIN, RoleType.SUPER_ADMIN),
  async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const status = typeof req.query.status === 'string' ? req.query.status : '';
    const registrations = await prisma.registration.findMany({
      where: {
        ...(status ? { status: status as RegistrationStatus } : {}),
        ...(q
          ? {
              OR: [
                { registrationCode: { contains: q, mode: 'insensitive' } },
                { participant: { fullName: { contains: q, mode: 'insensitive' } } },
                { participant: { email: { contains: q, mode: 'insensitive' } } },
                { team: { name: { contains: q, mode: 'insensitive' } } },
              ],
            }
          : {}),
      },
      include: {
        participant: {
          include: {
            user: { select: { emailVerified: true } },
            participantId: true,
          },
        },
        team: { include: { teamId: true, _count: { select: { members: true } } } },
        track: { select: { id: true, name: true } },
        payment: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ registrations });
  }
);

adminRouter.post(
  '/registrations/:id/approve',
  requireRoles(RoleType.REGISTRATION_MANAGER, RoleType.EVENT_ADMIN, RoleType.SUPER_ADMIN),
  async (req: AuthenticatedRequest, res) => {
    try {
      const result = await approveRegistrationAndIssueIDs(String(req.params.id), req.user!.id);
      res.json({ message: 'Registration approved and ID cards generated.', ...result });
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  }
);

adminRouter.post(
  '/registrations/:id/reject',
  requireRoles(RoleType.REGISTRATION_MANAGER, RoleType.EVENT_ADMIN, RoleType.SUPER_ADMIN),
  async (req: AuthenticatedRequest, res) => {
    const reason = typeof req.body?.reason === 'string' ? req.body.reason : 'Rejected by admin.';
    const updated = await prisma.registration.update({
      where: { id: String(req.params.id) },
      data: {
        status: RegistrationStatus.REJECTED,
        reviewedBy: req.user!.id,
        reviewedAt: new Date(),
        rejectionReason: reason,
      },
    });
    await writeAuditLog({
      actorId: req.user!.id,
      action: 'REJECT_REGISTRATION',
      entityType: 'Registration',
      entityId: String(req.params.id),
      details: { reason },
    });
    res.json({ registration: updated });
  }
);

// 4. Participants & Teams Search + Export (CSV / XLSX)
adminRouter.get(
  '/participants',
  requireRoles(
    RoleType.REGISTRATION_MANAGER,
    RoleType.ID_CARD_MANAGER,
    RoleType.EVENT_ADMIN,
    RoleType.SUPER_ADMIN
  ),
  async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const participants = await prisma.participant.findMany({
      where: q
        ? {
            OR: [
              { fullName: { contains: q, mode: 'insensitive' } },
              { email: { contains: q, mode: 'insensitive' } },
              { collegeName: { contains: q, mode: 'insensitive' } },
              { participantId: { code: { contains: q, mode: 'insensitive' } } },
            ],
          }
        : {},
      include: {
        participantId: true,
        registrations: { orderBy: { createdAt: 'desc' }, take: 1 },
        teamMembers: { include: { team: { include: { teamId: true } } }, take: 1 },
        checkIns: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ participants });
  }
);

adminRouter.get(
  '/participants/export',
  requireRoles(RoleType.REGISTRATION_MANAGER, RoleType.EVENT_ADMIN, RoleType.SUPER_ADMIN),
  async (req, res) => {
    const format = req.query.format === 'csv' ? 'csv' : 'xlsx';
    const participants = await prisma.participant.findMany({
      include: {
        participantId: true,
        registrations: { orderBy: { createdAt: 'desc' }, take: 1 },
        teamMembers: { include: { team: { include: { teamId: true } } }, take: 1 },
        checkIns: true,
      },
    });

    const rows = participants.map((p) => ({
      ParticipantID: p.participantId?.code ?? 'PENDING',
      FullName: p.fullName,
      Email: p.email,
      Mobile: p.mobile,
      College: p.collegeName,
      Department: p.department,
      Year: p.academicYear,
      City: p.city,
      State: p.state,
      TeamName: p.teamMembers[0]?.team.name ?? 'Individual',
      TeamID: p.teamMembers[0]?.team.teamId?.code ?? '',
      RegistrationStatus: p.registrations[0]?.status ?? '',
      CheckedIn: p.checkIns.length > 0 ? 'YES' : 'NO',
    }));

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, 'Participants');

    if (format === 'csv') {
      const csv = XLSX.utils.sheet_to_csv(ws);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="participants.csv"');
      res.send(csv);
      return;
    }

    const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader('Content-Disposition', 'attachment; filename="participants.xlsx"');
    res.send(buf);
  }
);

adminRouter.get(
  '/teams',
  requireRoles(
    RoleType.REGISTRATION_MANAGER,
    RoleType.ID_CARD_MANAGER,
    RoleType.EVENT_ADMIN,
    RoleType.SUPER_ADMIN
  ),
  async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const teams = await prisma.team.findMany({
      where: q
        ? {
            OR: [
              { name: { contains: q, mode: 'insensitive' } },
              { teamId: { code: { contains: q, mode: 'insensitive' } } },
            ],
          }
        : {},
      include: {
        teamId: true,
        track: true,
        leader: { include: { participantId: true } },
        members: { include: { participant: { include: { participantId: true } } } },
        registrations: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ teams });
  }
);

// 5. ID Card Management (View, Revoke, Reissue)
adminRouter.get(
  '/id-cards',
  requireRoles(RoleType.ID_CARD_MANAGER, RoleType.EVENT_ADMIN, RoleType.SUPER_ADMIN),
  async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const cards = await prisma.iDCard.findMany({
      where: q
        ? {
            OR: [
              { cardNumber: { contains: q, mode: 'insensitive' } },
              { participant: { fullName: { contains: q, mode: 'insensitive' } } },
              { participant: { participantId: { code: { contains: q, mode: 'insensitive' } } } },
              { team: { name: { contains: q, mode: 'insensitive' } } },
              { team: { teamId: { code: { contains: q, mode: 'insensitive' } } } },
            ],
          }
        : {},
      include: {
        verificationToken: { select: { token: true, isRevoked: true } },
        participant: { include: { participantId: true } },
        team: { include: { teamId: true } },
      },
      orderBy: { issuedAt: 'desc' },
    });
    res.json({ cards });
  }
);

adminRouter.post(
  '/id-cards/:id/revoke',
  requireRoles(RoleType.ID_CARD_MANAGER, RoleType.SUPER_ADMIN),
  async (req: AuthenticatedRequest, res) => {
    const reason = typeof req.body?.reason === 'string' ? req.body.reason : 'Revoked by admin';
    const card = await prisma.$transaction(async (tx) => {
      const updated = await tx.iDCard.update({
        where: { id: String(req.params.id) },
        data: { status: IDCardStatus.REVOKED, revokedReason: reason },
      });
      await tx.qRVerificationToken.updateMany({
        where: { idCardId: String(req.params.id) },
        data: { isRevoked: true },
      });
      return updated;
    });
    await writeAuditLog({
      actorId: req.user!.id,
      action: 'ID_CARD_REVOKED',
      entityType: 'IDCard',
      entityId: card.id,
      details: { reason },
    });
    res.json({ card });
  }
);

adminRouter.post(
  '/id-cards/:id/reissue',
  requireRoles(RoleType.ID_CARD_MANAGER, RoleType.SUPER_ADMIN),
  async (req: AuthenticatedRequest, res) => {
    const oldCard = await prisma.iDCard.findUnique({ where: { id: String(req.params.id) } });
    if (!oldCard) {
      res.status(404).json({ error: 'ID card not found.' });
      return;
    }

    const newCard = await prisma.$transaction(async (tx) => {
      await tx.iDCard.update({
        where: { id: oldCard.id },
        data: { status: IDCardStatus.REISSUED, revokedReason: 'Reissued' },
      });
      await tx.qRVerificationToken.updateMany({
        where: { idCardId: oldCard.id },
        data: { isRevoked: true },
      });
      const cfg = await tx.eventConfig.findUnique({ where: { id: 'default' } });
      const prefix = cfg?.idPrefix || 'KEC26';

      if (oldCard.isTeamPass && oldCard.teamId) {
        return issueTeamPassInTx(tx, oldCard.teamId, prefix, oldCard.id);
      }
      if (oldCard.participantId) {
        return issueIndividualIDCardInTx(tx, oldCard.participantId, prefix, oldCard.id);
      }
      throw new Error('Invalid card target.');
    });

    await writeAuditLog({
      actorId: req.user!.id,
      action: 'ID_CARD_REISSUED',
      entityType: 'IDCard',
      entityId: newCard.id,
      details: { previousCardId: oldCard.id },
    });

    res.json({ card: newCard });
  }
);

// 6. Problem Statements & Tracks Management
adminRouter.post(
  '/problems',
  requireRoles(RoleType.EVENT_ADMIN, RoleType.SUPER_ADMIN),
  async (req, res) => {
    const problem = await prisma.problemStatement.create({ data: req.body });
    res.status(201).json({ problem });
  }
);

adminRouter.put(
  '/problems/:id',
  requireRoles(RoleType.EVENT_ADMIN, RoleType.SUPER_ADMIN),
  async (req, res) => {
    const problem = await prisma.problemStatement.update({
      where: { id: String(req.params.id) },
      data: req.body,
    });
    res.json({ problem });
  }
);

adminRouter.delete(
  '/problems/:id',
  requireRoles(RoleType.EVENT_ADMIN, RoleType.SUPER_ADMIN),
  async (req, res) => {
    await prisma.problemStatement.delete({ where: { id: String(req.params.id) } });
    res.json({ message: 'Deleted.' });
  }
);

// 7. Submissions, Judges, Assignments, Leaderboard & Winners
adminRouter.get(
  '/submissions',
  requireRoles(RoleType.EVENT_ADMIN, RoleType.SUPER_ADMIN),
  async (_req, res) => {
    const submissions = await prisma.projectSubmission.findMany({
      include: {
        team: { include: { teamId: true } },
        track: true,
        problemStatement: true,
        evaluations: { include: { judge: { select: { fullName: true } } } },
      },
      orderBy: { updatedAt: 'desc' },
    });
    res.json({ submissions });
  }
);

adminRouter.patch(
  '/submissions/:id/status',
  requireRoles(RoleType.EVENT_ADMIN, RoleType.SUPER_ADMIN),
  async (req, res) => {
    const status = req.body?.status as SubmissionStatus;
    const submission = await prisma.projectSubmission.update({
      where: { id: String(req.params.id) },
      data: { status },
    });
    res.json({ submission });
  }
);

adminRouter.get(
  '/judges',
  requireRoles(RoleType.EVENT_ADMIN, RoleType.SUPER_ADMIN),
  async (_req, res) => {
    const judges = await prisma.judge.findMany({
      include: {
        user: { select: { email: true } },
        assignments: { include: { team: { include: { teamId: true } } } },
      },
    });
    res.json({ judges });
  }
);

adminRouter.post(
  '/judges',
  requireRoles(RoleType.EVENT_ADMIN, RoleType.SUPER_ADMIN),
  async (req, res) => {
    const { email, fullName, organization, designation, expertise, password } = req.body;
    const passwordHash = await hashPassword(password || 'KEC@Judge2026!');
    const judge = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: email.toLowerCase().trim(),
          fullName,
          passwordHash,
          emailVerified: true,
        },
      });
      await tx.adminRole.create({ data: { userId: user.id, role: RoleType.JUDGE } });
      return tx.judge.create({
        data: { userId: user.id, fullName, organization, designation, expertise },
      });
    });
    res.status(201).json({ judge });
  }
);

adminRouter.post(
  '/judges/assign',
  requireRoles(RoleType.EVENT_ADMIN, RoleType.SUPER_ADMIN),
  async (req, res) => {
    const { judgeId, teamId } = req.body;
    const assignment = await prisma.judgeAssignment.upsert({
      where: { judgeId_teamId: { judgeId, teamId } },
      update: {},
      create: { judgeId, teamId },
    });
    res.status(201).json({ assignment });
  }
);

// 8. Content Modules (Schedule, Sponsors, Coordinators, Announcements, FAQs, Certificates, Enquiries, Audit)
adminRouter.post('/schedule', requireRoles(RoleType.EVENT_ADMIN, RoleType.SUPER_ADMIN), async (req, res) => {
  const item = await prisma.eventSchedule.create({
    data: { ...req.body, startTime: new Date(req.body.startTime), endTime: req.body.endTime ? new Date(req.body.endTime) : null },
  });
  res.status(201).json({ item });
});
adminRouter.delete('/schedule/:id', requireRoles(RoleType.EVENT_ADMIN, RoleType.SUPER_ADMIN), async (req, res) => {
  await prisma.eventSchedule.delete({ where: { id: String(req.params.id) } });
  res.json({ message: 'Deleted.' });
});

adminRouter.post(
  '/sponsors/upload-logo',
  requireRoles(RoleType.EVENT_ADMIN, RoleType.SUPER_ADMIN),
  uploadPhoto.single('logo'),
  (req, res) => {
    if (!req.file) {
      res.status(400).json({ error: 'No logo file uploaded.' });
      return;
    }
    res.json({ logoUrl: `/uploads/${req.file.filename}` });
  }
);

adminRouter.post('/sponsors', requireRoles(RoleType.EVENT_ADMIN, RoleType.SUPER_ADMIN), async (req, res) => {
  const item = await prisma.sponsor.create({ data: req.body });
  res.status(201).json({ item });
});
adminRouter.put('/sponsors/:id', requireRoles(RoleType.EVENT_ADMIN, RoleType.SUPER_ADMIN), async (req, res) => {
  const item = await prisma.sponsor.update({
    where: { id: String(req.params.id) },
    data: req.body,
  });
  res.json({ item });
});
adminRouter.delete('/sponsors/:id', requireRoles(RoleType.EVENT_ADMIN, RoleType.SUPER_ADMIN), async (req, res) => {
  await prisma.sponsor.delete({ where: { id: String(req.params.id) } });
  res.json({ message: 'Deleted.' });
});

adminRouter.post('/coordinators', requireRoles(RoleType.EVENT_ADMIN, RoleType.SUPER_ADMIN), async (req, res) => {
  const item = await prisma.coordinator.create({ data: req.body });
  res.status(201).json({ item });
});
adminRouter.delete('/coordinators/:id', requireRoles(RoleType.EVENT_ADMIN, RoleType.SUPER_ADMIN), async (req, res) => {
  await prisma.coordinator.delete({ where: { id: String(req.params.id) } });
  res.json({ message: 'Deleted.' });
});

adminRouter.post('/announcements', requireRoles(RoleType.EVENT_ADMIN, RoleType.SUPER_ADMIN), async (req, res) => {
  const item = await prisma.announcement.create({ data: req.body });
  res.status(201).json({ item });
});
adminRouter.delete('/announcements/:id', requireRoles(RoleType.EVENT_ADMIN, RoleType.SUPER_ADMIN), async (req, res) => {
  await prisma.announcement.delete({ where: { id: String(req.params.id) } });
  res.json({ message: 'Deleted.' });
});

adminRouter.post('/faqs', requireRoles(RoleType.EVENT_ADMIN, RoleType.SUPER_ADMIN), async (req, res) => {
  const item = await prisma.fAQ.create({ data: req.body });
  res.status(201).json({ item });
});
adminRouter.delete('/faqs/:id', requireRoles(RoleType.EVENT_ADMIN, RoleType.SUPER_ADMIN), async (req, res) => {
  await prisma.fAQ.delete({ where: { id: String(req.params.id) } });
  res.json({ message: 'Deleted.' });
});

adminRouter.get('/certificates', requireRoles(RoleType.EVENT_ADMIN, RoleType.SUPER_ADMIN), async (_req, res) => {
  const certificates = await prisma.certificate.findMany({
    include: {
      participant: { select: { fullName: true, email: true, participantId: { select: { code: true } } } },
      team: { select: { name: true, teamId: { select: { code: true } } } },
    },
    orderBy: { issuedAt: 'desc' },
  });
  res.json({ certificates });
});

adminRouter.patch('/certificates/:id/publish', requireRoles(RoleType.EVENT_ADMIN, RoleType.SUPER_ADMIN), async (req, res) => {
  const cert = await prisma.certificate.update({
    where: { id: String(req.params.id) },
    data: { isPublished: Boolean(req.body?.isPublished) },
  });
  res.json({ certificate: cert });
});

adminRouter.post('/certificates/issue', requireRoles(RoleType.EVENT_ADMIN, RoleType.SUPER_ADMIN), async (req, res) => {
  const { participantId, teamId, type, title, isPublished } = req.body;
  const cert = await prisma.$transaction(async (tx) => {
    const cfg = await tx.eventConfig.findUnique({ where: { id: 'default' } });
    const code = await nextSequenceCode(tx, 'CERT', cfg?.idPrefix || 'KEC26');
    return tx.certificate.create({
      data: {
        certificateCode: code,
        participantId: participantId || null,
        teamId: teamId || null,
        type: type || 'PARTICIPATION',
        title: title || 'Certificate of Participation',
        isPublished: Boolean(isPublished),
      },
    });
  });
  res.status(201).json({ certificate: cert });
});

adminRouter.get('/enquiries', requireRoles(RoleType.EVENT_ADMIN, RoleType.SUPER_ADMIN), async (_req, res) => {
  const enquiries = await prisma.contactEnquiry.findMany({ orderBy: { createdAt: 'desc' } });
  res.json({ enquiries });
});

adminRouter.post('/enquiries/:id/reply', requireRoles(RoleType.EVENT_ADMIN, RoleType.SUPER_ADMIN), async (req: AuthenticatedRequest, res) => {
  const { subject, message } = req.body || {};
  if (!message || typeof message !== 'string') {
    res.status(400).json({ error: 'Reply message is required.' });
    return;
  }
  const enquiry = await prisma.contactEnquiry.findUnique({ where: { id: String(req.params.id) } });
  if (!enquiry) {
    res.status(404).json({ error: 'Enquiry not found.' });
    return;
  }
  const mailSubject = subject || `Re: ${enquiry.subject} — ZERO-ONE HACKATHON`;
  await sendEmail({
    to: enquiry.email,
    subject: mailSubject,
    html: `<p>Hello ${enquiry.name},</p><p>${message.replace(/\n/g, '<br/>')}</p><hr/><p><small>ZERO-ONE HACKATHON • Kuppam Engineering College, CSE (AI & ML)</small></p>`,
  });
  const updated = await prisma.contactEnquiry.update({
    where: { id: enquiry.id },
    data: { status: 'RESOLVED', replyNote: message },
  });
  await writeAuditLog({
    actorId: req.user!.id,
    action: 'ENQUIRY_MANUAL_REPLY_SENT',
    entityType: 'ContactEnquiry',
    entityId: enquiry.id,
    details: { to: enquiry.email, subject: mailSubject },
  });
  res.json({ enquiry: updated, message: 'Manual email reply sent.' });
});

adminRouter.get('/emails', requireRoles(RoleType.EVENT_ADMIN, RoleType.SUPER_ADMIN), (_req, res) => {
  res.json({ emails: devEmailOutbox });
});

adminRouter.post('/emails/send', requireRoles(RoleType.EVENT_ADMIN, RoleType.SUPER_ADMIN), async (req: AuthenticatedRequest, res) => {
  const { to, subject, message } = req.body || {};
  if (!to || !subject || !message) {
    res.status(400).json({ error: 'Recipient (to), subject, and message are required.' });
    return;
  }
  await sendEmail({
    to: String(to).trim(),
    subject: String(subject).trim(),
    html: `<p>${String(message).replace(/\n/g, '<br/>')}</p><hr/><p><small>ZERO-ONE HACKATHON • Kuppam Engineering College, CSE (AI & ML)</small></p>`,
  });
  await writeAuditLog({
    actorId: req.user!.id,
    action: 'MANUAL_EMAIL_SENT',
    entityType: 'Email',
    details: { to, subject },
  });
  res.json({ message: 'Email sent successfully.' });
});

adminRouter.get('/audit-logs', requireRoles(RoleType.SUPER_ADMIN), async (_req, res) => {
  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: { actor: { select: { email: true, fullName: true } } },
  });
  res.json({ logs });
});
