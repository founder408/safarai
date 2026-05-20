import { useEffect, useState } from 'react';

const LOADING_ICONS = ['✈️', '🗺️', '📋'];

const LOADING_MESSAGES = [
  "Shahar ma'lumotlari yuklanmoqda...",
  'Marshrut optimallashtirilmoqda...',
  'Mehmonxonalar tanlanmoqda...',
  'Reja tayyorlanmoqda...',
];

export default function TravelPlanLoading({ className = '' }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStep((s) => (s + 1) % LOADING_MESSAGES.length);
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  const icon = LOADING_ICONS[step % LOADING_ICONS.length];
  const message = LOADING_MESSAGES[step];

  return (
    <div className={`flex items-start gap-3 ${className}`}>
      <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
        <span
          key={icon}
          className="travel-icon-pop text-2xl"
          role="img"
          aria-hidden
        >
          {icon}
        </span>
        <span className="absolute inset-0 rounded-full border-2 border-[#10B981]/30 border-t-[#10B981] animate-spin" />
      </div>
      <div className="min-w-0 flex-1 pt-1">
        <p className="text-xs font-semibold text-[#10B981]">SafarAI</p>
        <p key={message} className="loading-message-fade mt-1 text-sm text-slate-300">
          {message}
        </p>
        <div className="mt-3 flex gap-1">
          {LOADING_ICONS.map((emoji, i) => (
            <span
              key={emoji}
              className={`text-sm transition-opacity duration-300 ${
                i === step % LOADING_ICONS.length ? 'opacity-100' : 'opacity-30'
              }`}
              aria-hidden
            >
              {emoji}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
