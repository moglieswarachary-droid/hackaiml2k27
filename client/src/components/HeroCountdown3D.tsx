import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Calendar, MapPin } from 'lucide-react';

const TARGET_JAN_28 = new Date('2027-01-28T09:00:00+05:30').getTime();

export function HeroCountdown3D() {
  const [now, setNow] = useState(Date.now());
  const cardRef = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [7, -7]), {
    stiffness: 180,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-8, 8]), {
    stiffness: 180,
    damping: 22,
  });

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const diff = Math.max(0, TARGET_JAN_28 - now);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  const units = [
    { label: 'DAYS', value: days },
    { label: 'HOURS', value: hours },
    { label: 'MINUTES', value: minutes },
    { label: 'SECONDS', value: seconds },
  ];

  return (
    <div style={{ perspective: 1100 }} className="w-full">
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="glass-frosted relative overflow-hidden rounded-3xl p-6 sm:p-7"
      >
        {/* Subtle 3D glassmorphic inner light rim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-[#596BFF]/18 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-[#C6FF45]/12 blur-3xl"
        />

        <div className="relative z-10 flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#C6FF45]">
            <span className="h-2 w-2 rounded-full bg-[#C6FF45]" />
            <span>Countdown to Jan 28</span>
          </div>
          <span className="rounded-md border border-white/12 bg-white/5 px-2.5 py-1 font-mono-tech text-[10px] text-[#A6ABB1]">
            LIVE SYNC
          </span>
        </div>

        <div className="relative z-10 mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {units.map((u) => (
            <div
              key={u.label}
              style={{ transform: 'translateZ(20px)' }}
              className="rounded-2xl border border-white/12 bg-[#240916]/75 p-3.5 text-center shadow-inner backdrop-blur-md"
            >
              <div className="font-mono-tech text-2xl font-semibold tracking-tight text-[#F5F3EC] sm:text-3xl">
                {String(u.value).padStart(2, '0')}
              </div>
              <div className="mt-1 font-mono-tech text-[9px] tracking-[0.2em] text-[#A6ABB1]">
                {u.label}
              </div>
            </div>
          ))}
        </div>

        <div className="relative z-10 mt-6 space-y-2 border-t border-white/10 pt-4 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-[#A6ABB1]">
              <Calendar className="h-3.5 w-3.5 text-[#C6FF45]" />
              Event Dates
            </span>
            <span className="font-mono-tech font-semibold text-[#F5F3EC]">
              JAN 27 – 28, 2027
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-[#A6ABB1]">
              <MapPin className="h-3.5 w-3.5 text-[#596BFF]" />
              Venue
            </span>
            <span className="font-mono-tech text-[#F5F3EC]">AK BLOCK • KEC</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
