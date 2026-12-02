import { useEffect, useState } from 'react';

export function Countdown({ targetDate }: { targetDate: string | null }) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!targetDate) {
    return (
      <div className="font-display text-sm font-medium text-[#F5F3EC]">
        Details announced soon
      </div>
    );
  }

  const diff = Math.max(0, new Date(targetDate).getTime() - now);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return (
    <div className="flex items-baseline gap-4 font-mono-tech">
      {[
        { label: 'D', value: days },
        { label: 'H', value: hours },
        { label: 'M', value: minutes },
        { label: 'S', value: seconds },
      ].map((u) => (
        <div key={u.label} className="flex items-baseline gap-1">
          <span className="text-lg font-semibold text-[#F5F3EC] sm:text-xl">
            {String(u.value).padStart(2, '0')}
          </span>
          <span className="text-[10px] text-[#A6ABB1]">{u.label}</span>
        </div>
      ))}
    </div>
  );
}
