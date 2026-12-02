import { Router } from 'express';
import { z } from 'zod';
import { writeAuditLog } from '../lib/audit.js';
import { prisma } from '../lib/prisma.js';
import { AuthenticatedRequest, optionalAuth } from '../middleware/auth.js';

export const chatRouter = Router();

const chatSchema = z.object({
  message: z.string().min(1).max(600),
  lang: z.enum(['en', 'te', 'ta', 'kn', 'hi']).default('en'),
});

type LangCode = 'en' | 'te' | 'ta' | 'kn' | 'hi';

function detectIntent(input: string): string {
  const q = input.toLowerCase();
  if (
    /where|location|reach|route|map|direction|ak block|kuppam|venue|address|స్థలం|దారి|ఎలా|இடம்|வழி|ಸ್ಥಳ|ದಾರಿ|कहाँ|रास्ता|स्थान/.test(
      q
    )
  ) {
    return 'location';
  }
  if (/register|sign up|join|team|member|రిజిస్టర్|నమోదు|பதிவு|ನೋಂದಣಿ|रजिस्टर/.test(q)) {
    return 'register';
  }
  if (/problem|statement|challenge|ps-|track|సమస్య|சவால்|ಸಮಸ್ಯೆ|प्रॉब्लम/.test(q)) {
    return 'problems';
  }
  if (/id card|badge|qr|pass|download|pdf|status|కార్డ్|கார்டு|ಕಾರ್ಡ್|कार्ड/.test(q)) {
    return 'idcard';
  }
  if (/schedule|date|time|prize|award|when|తేదీ|బహుమతి|நேரம்|பரிசு|ದಿನಾಂಕ|ಬಹುಮಾನ|कब|पुरस्कार/.test(q)) {
    return 'schedule';
  }
  if (/contact|help|email|support|phone|సహాయం|உதவி|ಸಹಾಯ|मदद/.test(q)) {
    return 'contact';
  }
  return 'general';
}

chatRouter.post('/', optionalAuth, async (req: AuthenticatedRequest, res) => {
  const parsed = chatSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid chat message.' });
    return;
  }

  const { message, lang } = parsed.data;
  const intent = detectIntent(message);

  // Query live PostgreSQL data
  const [config, problems, tracksCount, schedule, faqs] = await Promise.all([
    prisma.eventConfig.findUnique({ where: { id: 'default' } }),
    prisma.problemStatement.findMany({
      where: { isPublished: true },
      include: { track: { select: { name: true } } },
      orderBy: { code: 'asc' },
      take: 3,
    }),
    prisma.track.count({ where: { isActive: true } }),
    prisma.eventSchedule.findMany({
      where: { isPublished: true },
      orderBy: { orderIndex: 'asc' },
      take: 4,
    }),
    prisma.fAQ.findMany({ where: { isPublished: true }, take: 5 }),
  ]);

  let participantSummary: string | null = null;
  if (req.user?.participantId) {
    const p = await prisma.participant.findUnique({
      where: { id: req.user.participantId },
      include: {
        participantId: true,
        registrations: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
    });
    if (p) {
      participantSummary = `Participant: ${p.fullName}, ID: ${p.participantId?.code || 'Pending Approval'}, Status: ${p.registrations[0]?.status || 'Submitted'}`;
    }
  }

  const eventName = config?.hackathonName || 'ZERO-ONE HACKATHON';
  const venue = 'AK BLOCK, Kuppam Engineering College, Kuppam, Andhra Pradesh';
  const problemList = problems.map((p) => `${p.code} (${p.title})`).join(', ');
  const dateStr = config?.eventStartDate
    ? new Date(config.eventStartDate).toLocaleDateString('en-IN', { dateStyle: 'long' })
    : 'Details announced soon';

  // Optional Gemini API grounding if GEMINI_API_KEY is configured in server/.env
  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    try {
      const langNames: Record<LangCode, string> = {
        en: 'English',
        te: 'Telugu',
        ta: 'Tamil',
        kn: 'Kannada',
        hi: 'Hindi',
      };
      const contextBlock = [
        `Event: ${eventName} (${config?.tagline || 'BEYOND THE BINARY.'})`,
        `Venue: ${venue}`,
        `Date: ${dateStr}`,
        `Tracks: ${tracksCount} tracks`,
        `3 Official Problems: ${problemList}`,
        `Schedule highlights: ${schedule.map((s) => s.title).join('; ')}`,
        `FAQs: ${faqs.map((f) => `${f.question} -> ${f.answer}`).join(' | ')}`,
        participantSummary ? `Current User: ${participantSummary}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      const aiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: `You are ZERO-ONE Robo, the concise hackathon assistant. Reply ONLY in ${langNames[lang]} in 2-3 short, helpful sentences using ONLY this verified event context:\n${contextBlock}\n\nUser question: ${message}`,
                  },
                ],
              },
            ],
          }),
        }
      );
      if (aiRes.ok) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const aiJson = (await aiRes.json()) as any;
        const text = aiJson?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) {
          await writeAuditLog({
            actorId: req.user?.id ?? null,
            action: 'CHATBOT_QUERY',
            entityType: 'Chatbot',
            details: { lang, intent, source: 'gemini+db' },
          });
          res.json({ reply: text, intent, source: 'live' });
          return;
        }
      }
    } catch {
      // fall through cleanly to deterministic DB-grounded response
    }
  }

  // Deterministic live DB-grounded multilingual responses
  const replies: Record<LangCode, Record<string, string>> = {
    en: {
      location: `Venue: ${venue}. Reach Kuppam via Kuppam Railway Station or NH-42, enter the main campus gate, and follow CSE (AI & ML) signs to AK BLOCK. Tap Directions below for Google Maps.`,
      register: `Register individually or as a team (${config?.minTeamSize ?? 2}–${config?.maxTeamSize ?? 4} members) on the Register Now page. Verify your email so the committee can approve your entry and issue your Digital ID Card.`,
      problems: `${eventName} has ${problems.length} official published challenges across ${tracksCount} tracks: ${problemList}. Open the Problems or Tracks page to view full requirements.`,
      idcard: participantSummary
        ? `Your account status — ${participantSummary}. Open your Participant Dashboard to preview and download your PDF/PNG Digital ID Card and Team Pass.`
        : `Once your email is verified and registration is approved, your Participant ID, Digital ID Card (PDF/PNG), and Team Pass with QR verification appear automatically in your Participant Dashboard.`,
      schedule: `Event date: ${dateStr}. All check-in, mentoring, and jury rounds run at ${venue}. Check the Schedule and Prizes pages for full details.`,
      contact: `Use the Contact page to send an enquiry directly to the CSE (AI & ML) organizing team—we reply straight to your email.`,
      general: `Welcome to ${eventName}! I can guide you to ${venue}, explain registration, share the ${problems.length} official problem statements, or help with your Digital ID Card.`,
    },
    te: {
      location: `వేదిక: ${venue}. కుప్పం రైల్వే స్టేషన్ లేదా NH-42 ద్వారా కాలేజ్ మెయిన్ గేట్‌కు వచ్చి AK BLOCK సైన్‌బోర్డులను అనుసరించండి. Google Maps కోసం దిగువ బటన్ నొక్కండి.`,
      register: `Register Now పేజీలో వ్యక్తిగతంగా లేదా టీమ్‌గా (${config?.minTeamSize ?? 2}–${config?.maxTeamSize ?? 4} సభ్యులు) నమోదు చేసుకోండి. ఆమోదం తర్వాత మీ డిజిటల్ ID కార్డ్ వస్తుంది.`,
      problems: `${eventName} లో ${problems.length} అధికారిక ప్రాబ్లమ్ స్టేట్‌మెంట్స్ ఉన్నాయి: ${problemList}. పూర్తి వివరాల కోసం Problems పేజీ చూడండి.`,
      idcard: `మీ రిజిస్ట్రేషన్ ఆమోదించబడిన తర్వాత Participant Dashboard లో QR కోడ్‌తో డిజిటల్ ID కార్డ్ (PDF & PNG) మరియు టీమ్ పాస్ డౌన్‌లోడ్ చేసుకోవచ్చు.`,
      schedule: `కార్యక్రమ తేదీ: ${dateStr}. అన్ని రౌండ్లు AK BLOCK లో జరుగుతాయి. వివరాల కోసం Schedule మరియు Prizes పేజీలు చూడండి.`,
      contact: `సహాయం కోసం Contact పేజీ ద్వారా సందేశం పంపండి, మా టీమ్ మీ ఈమెయిల్‌కు సమాధానం ఇస్తుంది.`,
      general: `${eventName} కు స్వాగతం! AK BLOCK దారి, రిజిస్ట్రేషన్, 3 ప్రాబ్లమ్ స్టేట్‌మెంట్స్ లేదా ID కార్డ్ గురించి నన్ను అడగండి.`,
    },
    ta: {
      location: `இடம்: ${venue}. குப்பம் ரயில் நிலையம் அல்லது NH-42 வழியாக கல்லூரி நுழைவாயிலை அடைந்து AK BLOCK பலகைகளைப் பின்பற்றவும். கீழே உள்ள Google Maps பொத்தானை அழுத்தவும்.`,
      register: `Register Now பக்கத்தில் தனிநபராகவோ குழுவாகவோ (${config?.minTeamSize ?? 2}–${config?.maxTeamSize ?? 4} பேர்) பதிவு செய்யலாம். ஒப்புதலுக்குப் பிறகு உங்கள் டிஜிட்டல் ID கார்டு கிடைக்கும்.`,
      problems: `${eventName}-ல் ${problems.length} அதிகாரப்பூர்வ சவால்கள் உள்ளன: ${problemList}. விவரங்களுக்கு Problems பக்கத்தைப் பார்க்கவும்.`,
      idcard: `பதிவு அங்கீகரிக்கப்பட்டதும், Participant Dashboard-ல் QR குறியீட்டுடன் கூடிய டிஜிட்டல் ID கார்டு (PDF & PNG) பதிவிறக்கம் செய்யலாம்.`,
      schedule: `நிகழ்வு தேதி: ${dateStr}. அனைத்து சுற்றுகளும் AK BLOCK-ல் நடைபெறும். Schedule மற்றும் Prizes பக்கங்களைப் பார்க்கவும்.`,
      contact: `உதவிக்கு Contact பக்கத்தில் தகவல் அனுப்பவும்; எங்கள் குழு மின்னஞ்சலில் பதிலளிக்கும்.`,
      general: `${eventName}-க்கு வரவேற்கிறோம்! AK BLOCK வழி, பதிவு, 3 சவால்கள் அல்லது ID கார்டு பற்றி கேளுங்கள்.`,
    },
    kn: {
      location: `ಸ್ಥಳ: ${venue}. ಕುಪ್ಪಂ ರೈಲ್ವೆ ನಿಲ್ದಾಣ ಅಥವಾ NH-42 ಮೂಲಕ ಕಾಲೇಜ್ ಗೇಟ್ ತಲುಪಿ AK BLOCK ಸೂಚನಾ ಫಲಕಗಳನ್ನು ಅನುಸರಿಸಿ. ಕೆಳಗಿನ Google Maps ಬಟನ್ ಒತ್ತಿರಿ.`,
      register: `Register Now ಪುಟದಲ್ಲಿ ವೈಯಕ್ತಿಕವಾಗಿ ಅಥವಾ ತಂಡವಾಗಿ (${config?.minTeamSize ?? 2}–${config?.maxTeamSize ?? 4} ಸದಸ್ಯರು) ನೋಂದಾಯಿಸಿ. ಅನುಮೋದನೆಯ ನಂತರ ಡಿಜಿಟಲ್ ID ಕಾರ್ಡ್ ಸಿಗುತ್ತದೆ.`,
      problems: `${eventName} ನಲ್ಲಿ ${problems.length} ಅಧಿಕೃತ ಸಮಸ್ಯೆ ಹೇಳಿಕೆಗಳಿವೆ: ${problemList}. ಪೂರ್ಣ ವಿವರಗಳಿಗಾಗಿ Problems ಪುಟ ನೋಡಿ.`,
      idcard: `ನೋಂದಣಿ ಅನುಮೋದನೆಯಾದ ನಂತರ Participant Dashboard ನಲ್ಲಿ QR ಕೋಡ್ ಇರುವ ಡಿಜಿಟಲ್ ID ಕಾರ್ಡ್ (PDF & PNG) ಡೌನ್‌ಲೋಡ್ ಮಾಡಬಹುದು.`,
      schedule: `ದಿನಾಂಕ: ${dateStr}. ಎಲ್ಲಾ ಸುತ್ತುಗಳು AK BLOCK ನಲ್ಲಿ ನಡೆಯುತ್ತವೆ. Schedule ಮತ್ತು Prizes ಪುಟಗಳನ್ನು ನೋಡಿ.`,
      contact: `ಸಹಾಯಕ್ಕಾಗಿ Contact ಪುಟದಲ್ಲಿ ಸಂದೇಶ ಕಳುಹಿಸಿ, ನಮ್ಮ ತಂಡ ಇಮೇಲ್ ಮೂಲಕ ಉತ್ತರಿಸುತ್ತದೆ.`,
      general: `${eventName} ಗೆ ಸ್ವಾಗತ! AK BLOCK ದಾರಿ, ನೋಂದಣಿ, 3 ಸವಾಲುಗಳು ಅಥವಾ ID ಕಾರ್ಡ್ ಬಗ್ಗೆ ಕೇಳಿ.`,
    },
    hi: {
      location: `स्थान: ${venue}। कुप्पम रेलवे स्टेशन या NH-42 से कॉलेज के मुख्य द्वार पर पहुँचें और AK BLOCK के साइनबोर्ड का पालन करें। नीचे Google Maps बटन पर क्लिक करें।`,
      register: `Register Now पेज पर व्यक्तिगत या टीम (${config?.minTeamSize ?? 2}–${config?.maxTeamSize ?? 4} सदस्य) के रूप में रजिस्टर करें। अप्रूवल के बाद आपका डिजिटल ID कार्ड बन जाएगा।`,
      problems: `${eventName} में ${problems.length} आधिकारिक प्रॉब्लम स्टेटमेंट्स हैं: ${problemList}। पूरी जानकारी के लिए Problems पेज देखें।`,
      idcard: `रजिस्ट्रेशन अप्रूव होने के बाद आप Participant Dashboard से QR कोड वाला डिजिटल ID कार्ड (PDF & PNG) और Team Pass डाउनलोड कर सकते हैं।`,
      schedule: `इवेंट की तारीख: ${dateStr}। सभी राउंड AK BLOCK में होंगे। विवरण के लिए Schedule और Prizes पेज देखें।`,
      contact: `सहायता के लिए Contact पेज पर संदेश भेजें, हमारी टीम आपको ईमेल पर उत्तर देगी।`,
      general: `${eventName} में आपका स्वागत है! मुझसे AK BLOCK का रास्ता, रजिस्ट्रेशन, 3 प्रॉब्लम स्टेटमेंट्स या ID कार्ड के बारे में पूछें।`,
    },
  };

  await writeAuditLog({
    actorId: req.user?.id ?? null,
    action: 'CHATBOT_QUERY',
    entityType: 'Chatbot',
    details: { lang, intent, source: 'db' },
  });

  res.json({
    reply: replies[lang][intent] || replies[lang].general,
    intent,
    source: 'db',
  });
});
