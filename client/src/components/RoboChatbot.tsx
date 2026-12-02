import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  MapPin,
  Send,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import {
  GuideIntent,
  LANGUAGES,
  LangCode,
  QUICK_TOPICS,
  RESPONSES,
  speakText,
} from '../lib/roboGuideData';
import { AK_BLOCK_MAPS_URL } from './VenueSection';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  intent?: GuideIntent | string;
  lang: LangCode;
}

function RoboSvgIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <line x1="24" y1="7" x2="24" y2="13" stroke="#A6ABB1" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="24" cy="5.5" r="2.4" fill="#C6FF45" />
      <rect
        x="10"
        y="13"
        width="28"
        height="22"
        rx="7.5"
        fill="#856C57"
        stroke="#F5F3EC"
        strokeOpacity="0.32"
        strokeWidth="1.5"
      />
      <rect x="6" y="19.5" width="3.5" height="9" rx="1.75" fill="#596BFF" />
      <rect x="38.5" y="19.5" width="3.5" height="9" rx="1.75" fill="#596BFF" />
      <rect x="14" y="18" width="20" height="9" rx="4" fill="#0B0D0F" />
      <circle cx="19.5" cy="22.5" r="2" fill="#C6FF45" />
      <circle cx="28.5" cy="22.5" r="2" fill="#C6FF45" />
      <line x1="18.5" y1="30.5" x2="29.5" y2="30.5" stroke="#A6ABB1" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function RoboChatbot() {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<LangCode>('en');
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init',
      sender: 'bot',
      text: RESPONSES.en.welcome,
      intent: 'welcome',
      lang: 'en',
    },
  ]);

  const endRef = useRef<HTMLDivElement>(null);
  const constraintsRef = useRef<HTMLDivElement>(null);
  const draggedRef = useRef(false);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, loading]);

  const sendToBackend = async (textToAsk: string, targetLang: LangCode) => {
    setLoading(true);
    try {
      const res = await apiFetch<{ reply: string; intent: string }>('/api/chat', {
        method: 'POST',
        body: JSON.stringify({ message: textToAsk, lang: targetLang }),
      });
      const botMsg: ChatMessage = {
        id: `${Date.now()}-b`,
        sender: 'bot',
        text: res.reply,
        intent: res.intent,
        lang: targetLang,
      };
      setMessages((prev) => [...prev, botMsg]);
      if (voiceEnabled) speakText(res.reply, targetLang);
    } catch {
      const fallback = RESPONSES[targetLang].fallback;
      setMessages((prev) => [
        ...prev,
        { id: `${Date.now()}-b`, sender: 'bot', text: fallback, lang: targetLang },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleLanguageChange = (nextLang: LangCode) => {
    setLang(nextLang);
    const welcomeText = RESPONSES[nextLang].welcome;
    setMessages((prev) => [
      ...prev,
      {
        id: `${Date.now()}-lang`,
        sender: 'bot',
        text: welcomeText,
        intent: 'welcome',
        lang: nextLang,
      },
    ]);
    if (voiceEnabled) speakText(welcomeText, nextLang);
  };

  const handleQuickTopic = (label: string) => {
    setMessages((prev) => [
      ...prev,
      { id: `${Date.now()}-u`, sender: 'user', text: label, lang },
    ]);
    sendToBackend(label, lang);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;
    setMessages((prev) => [
      ...prev,
      { id: `${Date.now()}-u`, sender: 'user', text: trimmed, lang },
    ]);
    setInput('');
    sendToBackend(trimmed, lang);
  };

  return (
    <div
      ref={constraintsRef}
      className="pointer-events-none fixed inset-3 z-50 flex items-end justify-end sm:inset-6"
    >
      <motion.div
        drag
        dragConstraints={constraintsRef}
        dragElastic={0.06}
        dragMomentum={false}
        onDragStart={() => {
          draggedRef.current = true;
        }}
        onDragEnd={() => {
          setTimeout(() => {
            draggedRef.current = false;
          }, 120);
        }}
        className="pointer-events-auto flex flex-col items-end"
      >
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              onPointerDownCapture={(e) => e.stopPropagation()}
              className="mb-3 flex h-[480px] w-[calc(100vw-24px)] max-w-[376px] flex-col overflow-hidden rounded-2xl border border-white/12 bg-[#997E67]/95 shadow-[0_24px_64px_-16px_rgba(0,0,0,0.9)] backdrop-blur-xl"
            >
              {/* Clean Header */}
              <div className="flex items-center justify-between border-b border-white/10 bg-[#856C57] px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full border border-white/12 bg-[#997E67]">
                    <RoboSvgIcon size={22} />
                  </div>
                  <div>
                    <div className="font-display text-xs font-semibold tracking-wide text-[#F5F3EC]">
                      ZERO-ONE Assistant
                    </div>
                    <div className="flex items-center gap-1.5 font-mono-tech text-[10px] text-[#A6ABB1]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#C6FF45]" />
                      <span>LIVE • 5 LANGUAGES</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      const next = !voiceEnabled;
                      setVoiceEnabled(next);
                      if (!next && typeof window !== 'undefined' && 'speechSynthesis' in window) {
                        window.speechSynthesis.cancel();
                      }
                    }}
                    title={voiceEnabled ? 'Mute Voice' : 'Enable Voice'}
                    className={`rounded-lg p-1.5 transition cursor-pointer ${
                      voiceEnabled
                        ? 'bg-white/10 text-[#C6FF45]'
                        : 'text-[#A6ABB1] hover:text-[#F5F3EC]'
                    }`}
                  >
                    {voiceEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close Robo Assistant"
                    className="rounded-lg p-1.5 text-[#A6ABB1] hover:bg-white/5 hover:text-[#F5F3EC] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Clean Segmented 5-Language Bar (No Scrollbar) */}
              <div className="grid grid-cols-5 gap-1 border-b border-white/10 bg-[#997E67] p-1.5">
                {LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => handleLanguageChange(l.code)}
                    className={`rounded-lg py-1.5 font-mono-tech text-[11px] font-medium transition cursor-pointer ${
                      lang === l.code
                        ? 'bg-[#F5F3EC] font-semibold text-[#0B0D0F]'
                        : 'text-[#A6ABB1] hover:bg-white/5 hover:text-[#F5F3EC]'
                    }`}
                  >
                    {l.nativeLabel}
                  </button>
                ))}
              </div>

              {/* Messages */}
              <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3.5 text-xs [scrollbar-width:thin] [scrollbar-color:#292D32_transparent]">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex flex-col ${
                      m.sender === 'user' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                        m.sender === 'user'
                          ? 'bg-[#596BFF] text-white'
                          : 'border border-white/10 bg-[#856C57] text-[#F5F3EC]'
                      }`}
                    >
                      <p>{m.text}</p>
                      {m.sender === 'bot' && (
                        <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-white/8 pt-2">
                          <button
                            type="button"
                            onClick={() => speakText(m.text, m.lang)}
                            className="inline-flex items-center gap-1 font-mono-tech text-[10px] text-[#A6ABB1] hover:text-[#C6FF45] cursor-pointer"
                          >
                            <Volume2 className="h-3 w-3" /> Listen
                          </button>
                          {m.intent === 'location' && (
                            <a
                              href={AK_BLOCK_MAPS_URL}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 rounded-md bg-[#F5F3EC] px-2 py-0.5 font-mono-tech text-[10px] font-semibold text-[#0B0D0F] hover:bg-[#C6FF45]"
                            >
                              <MapPin className="h-3 w-3" /> Directions on Google Maps
                            </a>
                          )}
                          {m.intent === 'register' && (
                            <Link
                              to="/register"
                              onClick={() => setOpen(false)}
                              className="inline-flex items-center gap-1 rounded-md bg-[#F5F3EC] px-2 py-0.5 font-mono-tech text-[10px] font-semibold text-[#0B0D0F] hover:bg-[#C6FF45]"
                            >
                              Register <ArrowUpRight className="h-3 w-3" />
                            </Link>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="flex items-start">
                    <div className="rounded-2xl border border-white/10 bg-[#856C57] px-3.5 py-2 font-mono-tech text-[11px] text-[#A6ABB1]">
                      Thinking...
                    </div>
                  </div>
                )}
                <div ref={endRef} />
              </div>

              {/* Clean Wrapped Quick Topics (No Ugly Horizontal Scrollbar) */}
              <div className="flex flex-wrap gap-1.5 border-t border-white/8 bg-[#856C57]/60 px-3 py-2.5">
                {QUICK_TOPICS[lang].map((t) => (
                  <button
                    key={t.intent}
                    type="button"
                    onClick={() => handleQuickTopic(t.label)}
                    className="rounded-lg border border-white/10 bg-[#997E67] px-2.5 py-1 text-[11px] text-[#A6ABB1] transition hover:border-white/25 hover:text-[#F5F3EC] cursor-pointer"
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Input */}
              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-2 border-t border-white/10 bg-[#997E67] px-3.5 py-2.5"
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about AK BLOCK, routes, ID card..."
                  className="flex-1 bg-transparent text-xs text-[#F5F3EC] placeholder:text-[#A6ABB1]/60 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loading}
                  aria-label="Send message"
                  className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F5F3EC] text-[#0B0D0F] transition hover:bg-[#C6FF45] disabled:opacity-40 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Sleek Circular Draggable Robo Orb */}
        <motion.button
          type="button"
          onClick={() => {
            if (draggedRef.current) return;
            setOpen((v) => !v);
          }}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          aria-label="Open ZERO-ONE Robo Guide"
          title="ZERO-ONE Robo Guide — Drag to move • Click to open"
          className="group relative flex h-14 w-14 items-center justify-center rounded-full border border-white/18 bg-[#856C57]/90 shadow-[0_14px_36px_-8px_rgba(0,0,0,0.85)] backdrop-blur-xl transition-colors hover:border-[#C6FF45] cursor-grab active:cursor-grabbing"
        >
          <motion.div
            animate={open ? { y: 0 } : { y: [0, -3, 0] }}
            transition={
              open
                ? { duration: 0.2 }
                : { duration: 2.5, repeat: Infinity, ease: 'easeInOut' }
            }
          >
            {open ? <X className="h-5 w-5 text-[#F5F3EC]" /> : <RoboSvgIcon size={30} />}
          </motion.div>
          {!open && (
            <span className="absolute right-0.5 top-0.5 flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C6FF45] opacity-70" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#C6FF45]" />
            </span>
          )}
        </motion.button>
      </motion.div>
    </div>
  );
}
