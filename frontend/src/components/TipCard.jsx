const TIP_EMOJIS = ['🕌', '🤝', '👔', '📸', '💵', '🧭', '🍵', '🎒'];

export default function TipCard({ tip, index = 0 }) {
  const text = typeof tip === 'string' ? tip : tip.tip || tip.text || '';
  if (!text) return null;

  return (
    <div className="flex gap-3 rounded-md border border-line bg-gold-muted p-4 transition-all duration-200 ease-out hover:border-line-hover">
      <span className="shrink-0 text-xl" role="img" aria-hidden>
        {TIP_EMOJIS[index % TIP_EMOJIS.length]}
      </span>
      <p className="text-sm leading-relaxed text-text-secondary">{text}</p>
    </div>
  );
}
