import { DifficultyLevel, RoleType } from '@prisma/client';
import { hashPassword } from '../lib/crypto.js';
import { prisma } from '../lib/prisma.js';

export async function seedDatabase() {
  // 1. Default EventConfig (all official details configurable via Admin Control Centre)
  await prisma.eventConfig.upsert({
    where: { id: 'default' },
    update: {
      hackathonName: 'ZERO-ONE HACKATHON',
      tagline: 'BEYOND THE BINARY.',
      venue: 'AK BLOCK, Kuppam Engineering College, Kuppam, Andhra Pradesh, India',
      eventStartDate: new Date('2027-01-27T09:00:00+05:30'),
      eventEndDate: new Date('2027-01-28T17:00:00+05:30'),
    },
    create: {
      id: 'default',
      hackathonName: 'ZERO-ONE HACKATHON',
      edition: '2027',
      tagline: 'BEYOND THE BINARY.',
      idPrefix: 'KEC27',
      institutionName: 'Kuppam Engineering College',
      departmentName:
        'Computer Science and Engineering (Artificial Intelligence & Machine Learning)',
      venue: 'AK BLOCK, Kuppam Engineering College, Kuppam, Andhra Pradesh, India',
      eventStartDate: new Date('2027-01-27T09:00:00+05:30'),
      eventEndDate: new Date('2027-01-28T17:00:00+05:30'),
      minTeamSize: 2,
      maxTeamSize: 4,
      registrationFeeEnabled: false,
      registrationFeeAmount: 0,
      currency: 'INR',
      officialEmail: '[OFFICIAL_EMAIL]',
      emergencyContact: '[EMERGENCY_CONTACT]',
      websiteUrl: '[WEBSITE_URL]',
      winnersPublished: false,
      prizesJson: [
        {
          rank: 'First Prize',
          amount: '[CONFIGURABLE_PRIZE_1]',
          perks: 'Trophy, Merit Certificates & Incubation Support',
        },
        {
          rank: 'Second Prize',
          amount: '[CONFIGURABLE_PRIZE_2]',
          perks: 'Trophy & Merit Certificates',
        },
        {
          rank: 'Third Prize',
          amount: '[CONFIGURABLE_PRIZE_3]',
          perks: 'Trophy & Merit Certificates',
        },
        {
          rank: 'Special & Innovation Awards',
          amount: '[CONFIGURABLE_SPECIAL_AWARD]',
          perks: 'Best AI/ML Architecture, Best Social Impact & Sponsor Awards',
        },
      ],
      judgingCriteriaJson: [
        { key: 'innovation', label: 'Innovation & Originality', maxScore: 20 },
        { key: 'technical', label: 'Technical Implementation', maxScore: 25 },
        { key: 'relevance', label: 'Problem Relevance', maxScore: 15 },
        { key: 'creativity', label: 'Creativity & UX', maxScore: 15 },
        { key: 'impact', label: 'Real-World Impact', maxScore: 15 },
        { key: 'presentation', label: 'Presentation & Demo', maxScore: 10 },
      ],
    },
  });

  // 2. Seed 12 Tracks
  const tracksData = [
    {
      slug: 'artificial-intelligence',
      name: 'Artificial Intelligence',
      shortDesc: 'Autonomous reasoning, planning, and multi-agent intelligent systems.',
      description:
        'Design next-generation AI systems capable of reasoning, decision-making, and autonomous orchestration across real-world domains.',
      icon: 'Brain',
      accentColor: '#8B5CF6',
      orderIndex: 1,
    },
    {
      slug: 'machine-learning',
      name: 'Machine Learning',
      shortDesc: 'Predictive modeling, tabular intelligence, and scalable ML pipelines.',
      description:
        'Build high-precision machine learning models, feature engineering pipelines, and interpretable predictive analytics.',
      icon: 'Cpu',
      accentColor: '#22D3EE',
      orderIndex: 2,
    },
    {
      slug: 'deep-learning',
      name: 'Deep Learning',
      shortDesc: 'Neural architectures, representation learning, and edge inference.',
      description:
        'Explore custom neural network architectures, transformer optimizations, and efficient deep learning deployment.',
      icon: 'Network',
      accentColor: '#8B5CF6',
      orderIndex: 3,
    },
    {
      slug: 'generative-ai',
      name: 'Generative AI',
      shortDesc: 'Multimodal synthesis, creative tooling, and controllable generation.',
      description:
        'Create novel generative workflows spanning text, audio, code, and structured synthesis with strong safety guardrails.',
      icon: 'Sparkles',
      accentColor: '#F59E0B',
      orderIndex: 4,
    },
    {
      slug: 'large-language-models',
      name: 'Large Language Models',
      shortDesc: 'RAG architectures, domain-tuned LLMs, and agentic tool use.',
      description:
        'Engineer grounded LLM applications with retrieval-augmented generation, evaluation harnesses, and low-latency inference.',
      icon: 'Terminal',
      accentColor: '#22D3EE',
      orderIndex: 5,
    },
    {
      slug: 'computer-vision',
      name: 'Computer Vision',
      shortDesc: 'Visual perception, spatial understanding, and real-time detection.',
      description:
        'Solve complex visual inspection, segmentation, OCR, and video understanding challenges in real time.',
      icon: 'Eye',
      accentColor: '#8B5CF6',
      orderIndex: 6,
    },
    {
      slug: 'healthcare-innovation',
      name: 'Healthcare Innovation',
      shortDesc: 'Clinical decision support, diagnostics, and accessible patient care.',
      description:
        'Develop ethical, privacy-preserving AI tools that improve diagnostics, triage, and rural healthcare accessibility.',
      icon: 'HeartPulse',
      accentColor: '#22D3EE',
      orderIndex: 7,
    },
    {
      slug: 'smart-agriculture',
      name: 'Smart Agriculture',
      shortDesc: 'Precision farming, crop health vision, and yield intelligence.',
      description:
        'Empower farmers with AI-driven soil monitoring, disease detection, irrigation optimization, and market forecasting.',
      icon: 'Sprout',
      accentColor: '#F59E0B',
      orderIndex: 8,
    },
    {
      slug: 'cybersecurity',
      name: 'Cybersecurity',
      shortDesc: 'Threat detection, anomaly intelligence, and zero-trust defense.',
      description:
        'Build intelligent defense mechanisms for malware analysis, phishing prevention, and real-time network anomaly detection.',
      icon: 'ShieldCheck',
      accentColor: '#8B5CF6',
      orderIndex: 9,
    },
    {
      slug: 'fintech',
      name: 'FinTech',
      shortDesc: 'Fraud prevention, financial inclusion, and algorithmic risk.',
      description:
        'Reimagine digital finance with intelligent fraud detection, credit scoring for the unbanked, and automated compliance.',
      icon: 'Landmark',
      accentColor: '#22D3EE',
      orderIndex: 10,
    },
    {
      slug: 'smart-education',
      name: 'Smart Education',
      shortDesc: 'Adaptive tutoring, vernacular learning, and skill assessment.',
      description:
        'Build personalized learning companions, automated lab evaluators, and accessible multilingual educational platforms.',
      icon: 'GraduationCap',
      accentColor: '#F59E0B',
      orderIndex: 11,
    },
    {
      slug: 'open-innovation',
      name: 'Open Innovation',
      shortDesc: 'Cross-disciplinary breakthroughs beyond predefined boundaries.',
      description:
        'Pitch and build high-impact engineering solutions for sustainability, civic tech, accessibility, or developer productivity.',
      icon: 'Compass',
      accentColor: '#8B5CF6',
      orderIndex: 12,
    },
  ];

  const trackMap = new Map<string, string>();
  for (const t of tracksData) {
    const record = await prisma.track.upsert({
      where: { slug: t.slug },
      update: {},
      create: t,
    });
    trackMap.set(t.slug, record.id);
  }

  // 3. Seed Exactly 3 Official Problem Statements
  const problemsData = [
    {
      code: 'PS-LLM-01',
      title: 'Multilingual Campus & Rural Knowledge Assistant',
      trackSlug: 'large-language-models',
      difficulty: DifficultyLevel.INTERMEDIATE,
      description:
        'Build a retrieval-augmented generation (RAG) assistant that answers technical and administrative queries accurately with source citations across regional languages.',
      requirements:
        'Support document ingestion (PDF/Markdown), verifiable citation links, hallucination guardrails, and low-latency streaming responses.',
      expectedOutcomes:
        'Working web interface with evaluation metrics showing citation precision and multilingual accuracy.',
      submissionReqs: 'GitHub repo, architecture diagram, live demo URL, and 3-minute walkthrough video.',
    },
    {
      code: 'PS-CV-01',
      title: 'Real-Time Crop Leaf Pathology & Advisory Engine',
      trackSlug: 'smart-agriculture',
      difficulty: DifficultyLevel.INTERMEDIATE,
      description:
        'Develop a lightweight computer vision model capable of identifying crop diseases from smartphone imagery in low-connectivity rural environments.',
      requirements:
        'Edge-friendly inference or compressed model, confidence scoring, and actionable remediation steps.',
      expectedOutcomes:
        'Mobile-ready web/app prototype with confusion matrix and latency benchmarks.',
      submissionReqs: 'Trained model weights/repo, dataset citation, and live camera test demo.',
    },
    {
      code: 'PS-SEC-01',
      title: 'Zero-Trust API Anomaly & Prompt-Injection Firewall',
      trackSlug: 'cybersecurity',
      difficulty: DifficultyLevel.ADVANCED,
      description:
        'Create a middleware security layer that detects anomalous API traffic patterns and LLM prompt-injection attempts in real time.',
      requirements:
        'Sub-50ms inspection overhead, configurable rule engine, and structured security audit logs.',
      expectedOutcomes:
        'Deployable proxy/SDK with automated red-team test suite results.',
      submissionReqs: 'Source code, benchmark report, and reproducible attack-mitigation demo.',
    },
  ];

  // Ensure any extra sample problems are unpublished so only 3 official problems are shown
  await prisma.problemStatement.updateMany({
    where: { code: { notIn: problemsData.map((p) => p.code) } },
    data: { isPublished: false },
  });

  for (const p of problemsData) {
    const trackId = trackMap.get(p.trackSlug);
    if (!trackId) continue;
    await prisma.problemStatement.upsert({
      where: { code: p.code },
      update: {},
      create: {
        code: p.code,
        title: p.title,
        trackId,
        difficulty: p.difficulty,
        description: p.description,
        requirements: p.requirements,
        expectedOutcomes: p.expectedOutcomes,
        submissionReqs: p.submissionReqs,
        isPublished: true,
      },
    });
  }

  // 4. Seed Event Schedule for January 27 & 28, 2027
  await prisma.eventSchedule.deleteMany({});
  const phases = [
    {
      title: 'Registration & Check-In Desk Opens',
      phase: 'Registration',
      description: 'Team verification, QR badge scan, and kit distribution at AK BLOCK.',
      startTime: new Date('2027-01-27T08:30:00+05:30'),
      venue: 'AK BLOCK, Kuppam Engineering College',
    },
    {
      title: 'Inauguration & Problem Briefing',
      phase: 'Inauguration',
      description: 'Official kickoff of ZERO-ONE HACKATHON by KEC & CSE (AI & ML) leadership.',
      startTime: new Date('2027-01-27T09:30:00+05:30'),
      venue: 'AK BLOCK Auditorium, KEC',
    },
    {
      title: 'Hackathon Build Phase I Begins',
      phase: 'Hacking',
      description: 'Teams begin architecting and building solutions across the 3 official challenges.',
      startTime: new Date('2027-01-27T10:30:00+05:30'),
      venue: 'AK BLOCK Innovation Bays',
    },
    {
      title: 'Mentoring & Architecture Review I',
      phase: 'Mentoring',
      description: '1-on-1 feedback from AI/ML faculty and industry mentors.',
      startTime: new Date('2027-01-27T16:00:00+05:30'),
      venue: 'AK BLOCK Innovation Bays',
    },
    {
      title: 'Mid-Point Progress Evaluation',
      phase: 'Review',
      description: 'Checkpoint validation of prototype architecture and implementation.',
      startTime: new Date('2027-01-28T09:00:00+05:30'),
      venue: 'AK BLOCK Review Desk',
    },
    {
      title: 'Final Project Submission Deadline',
      phase: 'Evaluation',
      description: 'Lock GitHub repositories, live demos, and presentation decks on the portal.',
      startTime: new Date('2027-01-28T12:30:00+05:30'),
      venue: 'ZERO-ONE Platform Portal',
    },
    {
      title: 'Final Jury Presentation',
      phase: 'Finale',
      description: 'Shortlisted teams present live demos to the technical jury.',
      startTime: new Date('2027-01-28T14:00:00+05:30'),
      venue: 'AK BLOCK Auditorium, KEC',
    },
    {
      title: 'Winner Announcement & Valedictory',
      phase: 'Valedictory',
      description: 'Prize distribution, merit certificates, and closing ceremony.',
      startTime: new Date('2027-01-28T16:30:00+05:30'),
      venue: 'AK BLOCK Auditorium, KEC',
    },
  ];
  for (let i = 0; i < phases.length; i++) {
    await prisma.eventSchedule.create({
      data: {
        ...phases[i],
        orderIndex: i + 1,
        isPublished: true,
      },
    });
  }

  // 5. Seed FAQs
  const faqCount = await prisma.fAQ.count();
  if (faqCount === 0) {
    const faqs = [
      {
        category: 'Registration',
        question: 'Who can participate in the hackathon?',
        answer:
          'Undergraduate and postgraduate engineering students from recognized institutions across India can register individually or as a team within the configured team size limits.',
      },
      {
        category: 'Teams',
        question: 'Can we form a team across different departments or colleges?',
        answer:
          'Yes, interdisciplinary teams are encouraged. Ensure every team member completes email verification so their individual Digital ID Card can be issued upon approval.',
      },
      {
        category: 'ID Cards & Check-In',
        question: 'How do I receive my Digital ID Card and Team Pass?',
        answer:
          'Once your registration is email-verified and approved by the organizing committee, your unique Participant ID, Digital ID Card (PDF/PNG), and Team Pass are automatically generated in your Participant Dashboard.',
      },
      {
        category: 'Submissions',
        question: 'What do we need to submit before the deadline?',
        answer:
          'Teams must submit their project title, abstract, solution description, GitHub repository URL, and optional live demo/video/presentation PDF through the Participant Dashboard before the submission deadline.',
      },
    ];
    for (let i = 0; i < faqs.length; i++) {
      await prisma.fAQ.create({
        data: { ...faqs[i], orderIndex: i + 1, isPublished: true },
      });
    }
  }

  // 6. Seed Default Super Admin & Staff Accounts (for initial platform access)
  const defaultPassword = await hashPassword('KEC@Admin2026!');
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@kec-hackathon.local' },
    update: {},
    create: {
      email: 'admin@kec-hackathon.local',
      passwordHash: defaultPassword,
      fullName: 'Platform Super Admin',
      emailVerified: true,
      isActive: true,
    },
  });
  await prisma.adminRole.upsert({
    where: { userId_role: { userId: adminUser.id, role: RoleType.SUPER_ADMIN } },
    update: {},
    create: { userId: adminUser.id, role: RoleType.SUPER_ADMIN, grantedBy: 'SYSTEM' },
  });

  const checkinUser = await prisma.user.upsert({
    where: { email: 'checkin@kec-hackathon.local' },
    update: {},
    create: {
      email: 'checkin@kec-hackathon.local',
      passwordHash: defaultPassword,
      fullName: 'Venue Check-In Desk',
      emailVerified: true,
      isActive: true,
    },
  });
  await prisma.adminRole.upsert({
    where: { userId_role: { userId: checkinUser.id, role: RoleType.CHECK_IN_STAFF } },
    update: {},
    create: { userId: checkinUser.id, role: RoleType.CHECK_IN_STAFF, grantedBy: 'SYSTEM' },
  });

  const judgeUser = await prisma.user.upsert({
    where: { email: 'judge@kec-hackathon.local' },
    update: {},
    create: {
      email: 'judge@kec-hackathon.local',
      passwordHash: defaultPassword,
      fullName: 'Lead Jury Member',
      emailVerified: true,
      isActive: true,
    },
  });
  await prisma.adminRole.upsert({
    where: { userId_role: { userId: judgeUser.id, role: RoleType.JUDGE } },
    update: {},
    create: { userId: judgeUser.id, role: RoleType.JUDGE, grantedBy: 'SYSTEM' },
  });
  await prisma.judge.upsert({
    where: { userId: judgeUser.id },
    update: {},
    create: {
      userId: judgeUser.id,
      fullName: 'Lead Jury Member',
      organization: '[CONFIGURABLE_ORGANIZATION]',
      designation: '[CONFIGURABLE_DESIGNATION]',
      expertise: 'Artificial Intelligence & Machine Learning',
    },
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  seedDatabase()
    .then(() => {
      console.log('Seed completed.');
      process.exit(0);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
