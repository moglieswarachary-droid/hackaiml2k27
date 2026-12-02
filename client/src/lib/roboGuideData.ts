export type LangCode = 'en' | 'te' | 'ta' | 'kn' | 'hi';

export interface LangOption {
  code: LangCode;
  label: string;
  nativeLabel: string;
  speechLang: string;
}

export const LANGUAGES: LangOption[] = [
  { code: 'en', label: 'English', nativeLabel: 'EN', speechLang: 'en-IN' },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు', speechLang: 'te-IN' },
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்', speechLang: 'ta-IN' },
  { code: 'kn', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ', speechLang: 'kn-IN' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी', speechLang: 'hi-IN' },
];

export type GuideIntent =
  | 'welcome'
  | 'location'
  | 'register'
  | 'problems'
  | 'idcard'
  | 'schedule'
  | 'contact'
  | 'fallback';

export const QUICK_TOPICS: Record<LangCode, Array<{ intent: GuideIntent; label: string }>> = {
  en: [
    { intent: 'location', label: 'How to reach AK BLOCK' },
    { intent: 'register', label: 'Registration' },
    { intent: 'problems', label: '3 Problem Statements' },
    { intent: 'idcard', label: 'ID Card & QR' },
    { intent: 'schedule', label: 'Schedule & Prizes' },
  ],
  te: [
    { intent: 'location', label: 'AK BLOCK కు ఎలా చేరుకోవాలి?' },
    { intent: 'register', label: 'రిజిస్ట్రేషన్' },
    { intent: 'problems', label: '3 ప్రాబ్లమ్ స్టేట్‌మెంట్స్' },
    { intent: 'idcard', label: 'డిజిటల్ ID కార్డ్ & QR' },
    { intent: 'schedule', label: 'షెడ్యూల్ & బహుమతులు' },
  ],
  ta: [
    { intent: 'location', label: 'AK BLOCK செல்வது எப்படி?' },
    { intent: 'register', label: 'பதிவு (Registration)' },
    { intent: 'problems', label: '3 சவால்கள்' },
    { intent: 'idcard', label: 'டிஜிட்டல் ID & QR' },
    { intent: 'schedule', label: 'அட்டவணை & பரிசுகள்' },
  ],
  kn: [
    { intent: 'location', label: 'AK BLOCK ತಲುಪುವುದು ಹೇಗೆ?' },
    { intent: 'register', label: 'ನೋಂದಣಿ (Register)' },
    { intent: 'problems', label: '3 ಸಮಸ್ಯೆ ಹೇಳಿಕೆಗಳು' },
    { intent: 'idcard', label: 'ಡಿಜಿಟಲ್ ID & QR' },
    { intent: 'schedule', label: 'ವೇಳಾಪಟ್ಟಿ ಮತ್ತು ಬಹುಮಾನ' },
  ],
  hi: [
    { intent: 'location', label: 'AK BLOCK कैसे पहुँचें?' },
    { intent: 'register', label: 'रजिस्ट्रेशन' },
    { intent: 'problems', label: '3 प्रॉब्लम स्टेटमेंट्स' },
    { intent: 'idcard', label: 'डिजिटल ID कार्ड और QR' },
    { intent: 'schedule', label: 'शेड्यूल और पुरस्कार' },
  ],
};

export const RESPONSES: Record<LangCode, Record<GuideIntent, string>> = {
  en: {
    welcome:
      'Hello! I am ZERO-ONE Robo, your guide for the National Level Hackathon at Kuppam Engineering College (CSE AI & ML). Select your language above and ask me about directions to AK BLOCK, registration, problem statements, or Digital ID cards!',
    location:
      'Venue: AK BLOCK, Kuppam Engineering College, Kuppam, Andhra Pradesh. Arrive via Kuppam Railway Station or NH-42, enter the main campus gate, and follow the CSE (AI & ML) check-in signs to AK BLOCK. Tap "Directions on Google Maps" below for navigation.',
    register:
      'You can register individually or as a team on the Register Now page. After submitting, verify your email. Once approved by the committee, your Participant ID, Team ID, and Digital ID Card are generated automatically.',
    problems:
      'ZERO-ONE has 3 official published Problem Statements: PS-LLM-01 (Multilingual RAG Assistant), PS-CV-01 (Crop Leaf Pathology), and PS-SEC-01 (Zero-Trust API & Prompt-Injection Firewall). View full specs on the Problems page.',
    idcard:
      'Once your registration is email-verified and approved, open your Participant Dashboard to preview and download your official ZERO-ONE Digital ID Card (PDF & PNG) and Team Pass with QR verification for AK BLOCK check-in.',
    schedule:
      'Event dates and prize pool details are announced on the Schedule and Prizes pages. Check-in, mentoring rounds, and final jury presentations all take place at AK BLOCK.',
    contact:
      'For support, use the Contact page form and our organizing team will reply directly to your email. For urgent venue help, check the Contact & Venue page.',
    fallback:
      'I can help you with directions to AK BLOCK (Kuppam Engineering College), registration steps, the 3 official problem statements, Digital ID cards, or schedule details. Tap a quick topic below!',
  },
  te: {
    welcome:
      'నమస్కారం! నేను ZERO-ONE రోబోను. కుప్పం ఇంజనీరింగ్ కాలేజ్ (CSE AI & ML) నేషనల్ హాకథాన్‌కు స్వాగతం. AK BLOCK కు దారి, రిజిస్ట్రేషన్, ప్రాబ్లమ్ స్టేట్‌మెంట్స్ లేదా ID కార్డ్ గురించి నన్ను అడగండి!',
    location:
      'వేదిక: AK BLOCK, కుప్పం ఇంజనీరింగ్ కాలేజ్, కుప్పం, ఆంధ్రప్రదేశ్. కుప్పం రైల్వే స్టేషన్ లేదా NH-42 ద్వారా కాలేజ్ మెయిన్ గేట్‌కు వచ్చి, AK BLOCK సైన్‌బోర్డులను అనుసరించండి. దిగువ Google Maps బటన్ నొక్కండి.',
    register:
      'మీరు Register Now పేజీలో వ్యక్తిగతంగా లేదా టీమ్‌గా రిజిస్టర్ చేసుకోవచ్చు. రిజిస్ట్రేషన్ తర్వాత మీ ఈమెయిల్ వెరిఫై చేయండి. ఆమోదం పొందిన తర్వాత మీ డిజిటల్ ID కార్డ్ ఆటోమేటిక్‌గా వస్తుంది.',
    problems:
      'ZERO-ONE కోసం 3 అధికారిక ప్రాబ్లమ్ స్టేట్‌మెంట్స్ ఉన్నాయి: PS-LLM-01, PS-CV-01, మరియు PS-SEC-01. పూర్తి వివరాల కోసం Problems పేజీ చూడండి.',
    idcard:
      'మీ రిజిస్ట్రేషన్ ఆమోదించబడిన తర్వాత, మీ Participant Dashboard లో QR కోడ్‌తో కూడిన డిజిటల్ ID కార్డ్ (PDF & PNG) మరియు టీమ్ పాస్ డౌన్‌లోడ్ చేసుకోవచ్చు.',
    schedule:
      'హాకథాన్ తేదీలు మరియు బహుమతుల వివరాలు Schedule మరియు Prizes పేజీలలో అందుబాటులో ఉంటాయి. అన్ని రౌండ్లు AK BLOCK లో జరుగుతాయి.',
    contact:
      'సహాయం కోసం Contact పేజీలో మీ సందేశాన్ని పంపండి, మా టీమ్ మీ ఈమెయిల్‌కు సమాధానం ఇస్తుంది.',
    fallback:
      'AK BLOCK కు దారి, రిజిస్ట్రేషన్, 3 ప్రాబ్లమ్ స్టేట్‌మెంట్స్ లేదా ID కార్డ్ గురించి తెలుసుకోవడానికి క్రింది బటన్లను నొక్కండి.',
  },
  ta: {
    welcome:
      'வணக்கம்! நான் ZERO-ONE ரோபோ. குப்பம் பொறியியல் கல்லூரி (CSE AI & ML) தேசிய ஹேக்கத்தானுக்கு உங்களை வரவேற்கிறேன். AK BLOCK வழி, பதிவு, சவால்கள் அல்லது ID கார்டு பற்றி கேளுங்கள்!',
    location:
      'இடம்: AK BLOCK, குப்பம் பொறியியல் கல்லூரி, குப்பம், ஆந்திரப் பிரதேசம். குப்பம் ரயில் நிலையம் அல்லது NH-42 வழியாக கல்லூரி நுழைவாயிலை அடைந்து, AK BLOCK வழிகாட்டி பலகைகளைப் பின்பற்றவும். கீழே உள்ள Google Maps பொத்தானை அழுத்தவும்.',
    register:
      'Register Now பக்கத்தில் தனிநபராகவோ அல்லது குழுவாகவோ பதிவு செய்யலாம். பதிவு செய்த பிறகு உங்கள் மின்னஞ்சலை உறுதிப்படுத்தவும். ஒப்புதல் பெற்றவுடன் உங்கள் டிஜிட்டல் ID கார்டு தானாக உருவாகும்.',
    problems:
      'ZERO-ONE ஹேக்கத்தானில் 3 அதிகாரப்பூர்வ சவால்கள் உள்ளன: PS-LLM-01, PS-CV-01, மற்றும் PS-SEC-01. முழு விவரங்களுக்கு Problems பக்கத்தைப் பார்க்கவும்.',
    idcard:
      'பதிவு அங்கீகரிக்கப்பட்டதும், Participant Dashboard-ல் QR குறியீட்டுடன் கூடிய டிஜிட்டல் ID கார்டு (PDF & PNG) மற்றும் Team Pass-ஐ பதிவிறக்கம் செய்யலாம்.',
    schedule:
      'நிகழ்வு நேர அட்டவணை மற்றும் பரிசு விவரங்கள் Schedule மற்றும் Prizes பக்கங்களில் உள்ளன. அனைத்து சுற்றுகளும் AK BLOCK-ல் நடைபெறும்.',
    contact:
      'உதவிக்கு Contact பக்கத்தில் உங்கள் தகவலை அனுப்பவும். எங்கள் குழு மின்னஞ்சல் மூலம் பதிலளிக்கும்.',
    fallback:
      'AK BLOCK வழி, பதிவு, 3 சவால்கள் அல்லது டிஜிட்டல் ID கார்டு பற்றி அறிய கீழே உள்ள விருப்பங்களைத் தட்டவும்.',
  },
  kn: {
    welcome:
      'ನಮಸ್ಕಾರ! ನಾನು ZERO-ONE ರೋಬೋ. ಕುಪ್ಪಂ ಎಂಜಿನಿಯರಿಂಗ್ ಕಾಲೇಜ್ (CSE AI & ML) ರಾಷ್ಟ್ರೀಯ ಹ್ಯಾಕಥಾನ್‌ಗೆ ಸ್ವಾಗತ. AK BLOCK ದಾರಿ, ನೋಂದಣಿ, ಸವಾಲುಗಳು ಅಥವಾ ID ಕಾರ್ಡ್ ಬಗ್ಗೆ ಕೇಳಿ!',
    location:
      'ಸ್ಥಳ: AK BLOCK, ಕುಪ್ಪಂ ಎಂಜಿನಿಯರಿಂಗ್ ಕಾಲೇಜ್, ಕುಪ್ಪಂ, ಆಂಧ್ರಪ್ರದೇಶ. ಕುಪ್ಪಂ ರೈಲ್ವೆ ನಿಲ್ದಾಣ ಅಥವಾ NH-42 ಮೂಲಕ ಕಾಲೇಜ್ ಗೇಟ್ ತಲುಪಿ, AK BLOCK ಸೂಚನಾ ಫಲಕಗಳನ್ನು ಅನುಸರಿಸಿ. ಕೆಳಗಿನ Google Maps ಬಟನ್ ಒತ್ತಿರಿ.',
    register:
      'Register Now ಪುಟದಲ್ಲಿ ವೈಯಕ್ತಿಕವಾಗಿ ಅಥವಾ ತಂಡವಾಗಿ ನೋಂದಾಯಿಸಬಹುದು. ನಂತರ ನಿಮ್ಮ ಇಮೇಲ್ ಪರಿಶೀಲಿಸಿ. ಅನುಮೋದನೆಯ ನಂತರ ನಿಮ್ಮ ಡಿಜಿಟಲ್ ID ಕಾರ್ಡ್ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಸಿದ್ಧವಾಗುತ್ತದೆ.',
    problems:
      'ZERO-ONE ಹ್ಯಾಕಥಾನ್‌ನಲ್ಲಿ 3 ಅಧಿಕೃತ ಸಮಸ್ಯೆ ಹೇಳಿಕೆಗಳಿವೆ: PS-LLM-01, PS-CV-01, ಮತ್ತು PS-SEC-01. ಪೂರ್ಣ ವಿವರಗಳಿಗಾಗಿ Problems ಪುಟವನ್ನು ನೋಡಿ.',
    idcard:
      'ನೋಂದಣಿ ಅನುಮೋದನೆಯಾದ ನಂತರ, Participant Dashboard ನಲ್ಲಿ QR ಕೋಡ್ ಇರುವ ಡಿಜಿಟಲ್ ID ಕಾರ್ಡ್ (PDF & PNG) ಮತ್ತು Team Pass ಡೌನ್‌ಲೋಡ್ ಮಾಡಬಹುದು.',
    schedule:
      'ಕಾರ್ಯಕ್ರಮದ ವೇಳಾಪಟ್ಟಿ ಮತ್ತು ಬಹುಮಾನಗಳ ವಿವರಗಳು Schedule ಮತ್ತು Prizes ಪುಟಗಳಲ್ಲಿ ಲಭ್ಯವಿವೆ. ಎಲ್ಲಾ ಸುತ್ತುಗಳು AK BLOCK ನಲ್ಲಿ ನಡೆಯುತ್ತವೆ.',
    contact:
      'ಸಹಾಯಕ್ಕಾಗಿ Contact ಪುಟದಲ್ಲಿ ಸಂದೇಶ ಕಳುಹಿಸಿ, ನಮ್ಮ ತಂಡವು ಇಮೇಲ್ ಮೂಲಕ ಉತ್ತರಿಸುತ್ತದೆ.',
    fallback:
      'AK BLOCK ತಲುಪುವ ದಾರಿ, ನೋಂದಣಿ, 3 ಸವಾಲುಗಳು ಅಥವಾ ID ಕಾರ್ಡ್ ಬಗ್ಗೆ ತಿಳಿಯಲು ಕೆಳಗಿನ ಬಟನ್ ಒತ್ತಿರಿ.',
  },
  hi: {
    welcome:
      'नमस्ते! मैं ZERO-ONE रोबो हूँ। कुप्पम इंजीनियरिंग कॉलेज (CSE AI & ML) के राष्ट्रीय हैकथॉन में आपका स्वागत है। AK BLOCK पहुँचने का रास्ता, रजिस्ट्रेशन, चैलेंज या ID कार्ड के बारे में पूछें!',
    location:
      'स्थान: AK BLOCK, कुप्पम इंजीनियरिंग कॉलेज, कुप्पम, आंध्र प्रदेश। कुप्पम रेलवे स्टेशन या NH-42 से कॉलेज के मुख्य द्वार पर पहुँचें और AK BLOCK के साइनबोर्ड का पालन करें। नीचे दिए Google Maps बटन पर क्लिक करें।',
    register:
      'आप Register Now पेज पर व्यक्तिगत या टीम के रूप में रजिस्टर कर सकते हैं। सबमिट करने के बाद अपना ईमेल वेरिफाई करें। अप्रूवल के बाद आपका डिजिटल ID कार्ड अपने आप बन जाएगा।',
    problems:
      'ZERO-ONE हैकथॉन में 3 आधिकारिक प्रॉब्लम स्टेटमेंट्स हैं: PS-LLM-01, PS-CV-01, और PS-SEC-01। पूरी जानकारी के लिए Problems पेज देखें।',
    idcard:
      'रजिस्ट्रेशन अप्रूव होने के बाद, आप अपने Participant Dashboard से QR कोड वाला डिजिटल ID कार्ड (PDF & PNG) और Team Pass डाउनलोड कर सकते हैं।',
    schedule:
      'इवेंट की तारीखें और पुरस्कार विवरण Schedule और Prizes पेज पर उपलब्ध हैं। सभी राउंड AK BLOCK में होंगे।',
    contact:
      'किसी भी सहायता के लिए Contact पेज पर संदेश भेजें, हमारी टीम आपको ईमेल पर उत्तर देगी।',
    fallback:
      'AK BLOCK का रास्ता, रजिस्ट्रेशन, 3 प्रॉब्लम स्टेटमेंट्स या ID कार्ड के लिए नीचे दिए गए विकल्प चुनें।',
  },
};

export function detectIntent(input: string): GuideIntent {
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
  if (/id card|badge|qr|pass|download|pdf|కార్డ్|கார்டு|ಕಾರ್ಡ್|कार्ड/.test(q)) {
    return 'idcard';
  }
  if (/schedule|date|time|prize|award|when|తేదీ|బహుమతి|நேரம்|பரிசு|ದಿನಾಂಕ|ಬಹುಮಾನ|कब|पुरस्कार/.test(q)) {
    return 'schedule';
  }
  if (/contact|help|email|support|phone|సహాయం|உதவி|ಸಹಾಯ|मदद/.test(q)) {
    return 'contact';
  }
  return 'fallback';
}

export function speakText(text: string, langCode: LangCode): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const langObj = LANGUAGES.find((l) => l.code === langCode) || LANGUAGES[0];
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = langObj.speechLang;
    utterance.rate = 0.98;
    const voices = window.speechSynthesis.getVoices();
    const matched =
      voices.find((v) => v.lang.toLowerCase() === langObj.speechLang.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(langCode));
    if (matched) utterance.voice = matched;
    window.speechSynthesis.speak(utterance);
  } catch {
    // ignore speech errors on unsupported browsers
  }
}
