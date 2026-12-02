import { RegistrationStatus } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';

export const publicRouter = Router();

publicRouter.get('/config', async (_req, res) => {
  const config = await prisma.eventConfig.findUnique({ where: { id: 'default' } });
  res.json({ config });
});

publicRouter.get('/stats', async (_req, res) => {
  const [totalParticipants, totalTeams, totalTracks, totalProblems] = await Promise.all([
    prisma.participant.count(),
    prisma.team.count(),
    prisma.track.count({ where: { isActive: true } }),
    prisma.problemStatement.count({ where: { isPublished: true } }),
  ]);
  const approvedRegistrations = await prisma.registration.count({
    where: { status: RegistrationStatus.APPROVED },
  });
  res.json({
    stats: {
      totalParticipants,
      totalTeams,
      totalTracks,
      totalProblems,
      approvedRegistrations,
    },
  });
});

publicRouter.get('/tracks', async (_req, res) => {
  const tracks = await prisma.track.findMany({
    where: { isActive: true },
    orderBy: { orderIndex: 'asc' },
    include: {
      _count: { select: { problems: { where: { isPublished: true } } } },
    },
  });
  res.json({ tracks });
});

publicRouter.get('/tracks/:slug', async (req, res) => {
  const track = await prisma.track.findUnique({
    where: { slug: String(req.params.slug) },
    include: {
      problems: {
        where: { isPublished: true },
        orderBy: { code: 'asc' },
      },
    },
  });
  if (!track || !track.isActive) {
    res.status(404).json({ error: 'Track not found.' });
    return;
  }
  res.json({ track });
});

publicRouter.get('/problems', async (req, res) => {
  const trackSlug = typeof req.query.track === 'string' ? req.query.track : undefined;
  const difficulty = typeof req.query.difficulty === 'string' ? req.query.difficulty : undefined;
  const search = typeof req.query.q === 'string' ? req.query.q.trim() : undefined;

  const problems = await prisma.problemStatement.findMany({
    where: {
      isPublished: true,
      ...(trackSlug ? { track: { slug: trackSlug } } : {}),
      ...(difficulty ? { difficulty: difficulty as never } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { code: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    },
    include: { track: { select: { id: true, name: true, slug: true, accentColor: true } } },
    orderBy: { code: 'asc' },
    take: 3,
  });
  res.json({ problems });
});

publicRouter.get('/schedule', async (_req, res) => {
  const schedule = await prisma.eventSchedule.findMany({
    where: { isPublished: true },
    orderBy: [{ orderIndex: 'asc' }, { startTime: 'asc' }],
  });
  res.json({ schedule });
});

publicRouter.get('/sponsors', async (_req, res) => {
  const sponsors = await prisma.sponsor.findMany({
    where: { isPublished: true },
    orderBy: [{ orderIndex: 'asc' }, { name: 'asc' }],
  });
  res.json({ sponsors });
});

publicRouter.get('/coordinators', async (_req, res) => {
  const coordinators = await prisma.coordinator.findMany({
    where: { isPublished: true },
    orderBy: [{ orderIndex: 'asc' }, { name: 'asc' }],
  });
  res.json({ coordinators });
});

publicRouter.get('/faqs', async (_req, res) => {
  const faqs = await prisma.fAQ.findMany({
    where: { isPublished: true },
    orderBy: { orderIndex: 'asc' },
  });
  res.json({ faqs });
});

publicRouter.get('/announcements', async (_req, res) => {
  const announcements = await prisma.announcement.findMany({
    where: { isPublished: true, audience: { in: ['ALL', 'PARTICIPANTS'] } },
    orderBy: { publishedAt: 'desc' },
    take: 20,
  });
  res.json({ announcements });
});

publicRouter.get('/winners', async (_req, res) => {
  const config = await prisma.eventConfig.findUnique({ where: { id: 'default' } });
  if (!config?.winnersPublished) {
    res.json({ published: false, winners: [] });
    return;
  }
  const winners = await prisma.projectSubmission.findMany({
    where: { status: 'WINNER' },
    include: {
      team: { select: { name: true, collegeName: true, teamId: { select: { code: true } } } },
      track: { select: { name: true, slug: true } },
      evaluations: { select: { totalScore: true } },
    },
  });
  res.json({ published: true, winners });
});

const contactSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  subject: z.string().min(3).max(200),
  message: z.string().min(10).max(3000),
});

publicRouter.post('/contact', async (req, res) => {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid contact form input.', details: parsed.error.flatten() });
    return;
  }
  const enquiry = await prisma.contactEnquiry.create({ data: parsed.data });
  res.status(201).json({ message: 'Your enquiry has been submitted.', id: enquiry.id });
});
