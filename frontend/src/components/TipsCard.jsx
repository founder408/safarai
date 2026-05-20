import { Lightbulb } from 'lucide-react';

const TIP_EMOJIS = ['🕌', '🤝', '👔', '📸', '💵', '🧭', '🍵', '🎒'];

const PASTELS = [
  'bg-rose-50 border-rose-100 text-rose-900',
  'bg-sky-50 border-sky-100 text-sky-900',
  'bg-violet-50 border-violet-100 text-violet-900',
  'bg-amber-50 border-amber-100 text-amber-900',
  'bg-teal-50 border-teal-100 text-teal-900',
  'bg-indigo-50 border-indigo-100 text-indigo-900',
];

export default function TipsCard({ tips = [], title = 'Madaniy maslahatlar' }) {
  const list = tips
    .map((t) => (typeof t === 'string' ? t : t.tip || t.text || ''))
    .filter(Boolean);

  if (!list.length) return null;

  return (
    <section>
      <h3 className="mb-4 flex items-center gap-2 text-xl font-bold text-[#0F172A]">
        <Lightbulb className="h-6 w-6 text-[#10B981]" />
        {title}
      </h3>
      <div className="grid gap-3 sm:grid-cols-2">
        {list.map((tip, i) => (
          <div
            key={i}
            className={`flex gap-3 rounded-xl border p-4 ${PASTELS[i % PASTELS.length]}`}
          >
            <span className="shrink-0 text-2xl" role="img" aria-hidden>
              {TIP_EMOJIS[i % TIP_EMOJIS.length]}
            </span>
            <p className="text-sm leading-relaxed">{tip}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
