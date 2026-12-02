import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Brain,
  Compass,
  Cpu,
  Eye,
  GraduationCap,
  HeartPulse,
  Landmark,
  Network,
  ShieldCheck,
  Sparkles,
  Sprout,
  Terminal,
} from 'lucide-react';
import { TrackItem } from '../context/EventContext';

const iconMap: Record<string, React.ElementType> = {
  Brain,
  Cpu,
  Network,
  Sparkles,
  Terminal,
  Eye,
  HeartPulse,
  Sprout,
  ShieldCheck,
  Landmark,
  GraduationCap,
  Compass,
};

export function TrackCard({
  track,
  index,
  featured = false,
}: {
  track: TrackItem;
  index: number;
  featured?: boolean;
}) {
  const Icon = iconMap[track.icon] || Cpu;
  const num = String(index + 1).padStart(2, '0');
  const isDarkCard = index % 3 === 2;
  const isCobalt = index % 3 === 1;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.03, 0.2) }}
      whileHover={{ y: -3 }}
      className={featured ? 'md:col-span-2' : ''}
    >
      <Link
        to={`/tracks/${track.slug}`}
        className={`group flex h-full flex-col justify-between rounded-2xl border p-6 transition-all ${
          isDarkCard
            ? 'border-[#0B0D0F] bg-[#997E67] text-[#F5F3EC] hover:border-[#C6FF45]'
            : 'border-[#0B0D0F]/10 bg-white text-[#0B0D0F] hover:border-[#0B0D0F]'
        }`}
      >
        <div>
          <div className="flex items-center justify-between gap-3">
            <span
              className={`font-mono-tech text-[11px] font-medium tracking-widest ${
                isDarkCard
                  ? 'text-[#C6FF45]'
                  : isCobalt
                  ? 'text-[#596BFF]'
                  : 'text-[#292D32]/65'
              }`}
            >
              {num}
            </span>
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
                isDarkCard
                  ? 'bg-[#856C57] text-[#F5F3EC] group-hover:text-[#C6FF45]'
                  : isCobalt
                  ? 'bg-[#596BFF]/10 text-[#596BFF]'
                  : 'bg-[#F5F3EC] text-[#0B0D0F]'
              }`}
            >
              <Icon className="h-4 w-4" />
            </div>
          </div>

          <h3 className="mt-6 font-display text-xl font-semibold tracking-[-0.02em]">
            {track.name}
          </h3>
          <p
            className={`mt-2 text-sm leading-relaxed ${
              isDarkCard ? 'text-[#A6ABB1]' : 'text-[#292D32]/75'
            }`}
          >
            {track.shortDesc}
          </p>
        </div>

        <div
          className={`mt-6 flex items-center justify-between border-t pt-4 ${
            isDarkCard ? 'border-white/10' : 'border-[#0B0D0F]/10'
          }`}
        >
          <span className="font-mono-tech text-[11px] opacity-70">
            {track._count?.problems ?? 0} Challenges
          </span>
          <span
            className={`inline-flex items-center gap-1 font-mono-tech text-xs font-medium ${
              isDarkCard ? 'text-[#C6FF45]' : 'text-[#0B0D0F]'
            }`}
          >
            Explore <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </Link>
    </motion.div>
  );
}
