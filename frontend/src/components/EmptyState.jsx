export default function EmptyState({
  emoji = '📭',
  title,
  description,
  className = '',
  variant = 'dark',
}) {
  const styles =
    variant === 'dark'
      ? 'border-line bg-bg-card text-text-primary'
      : 'border-slate-200 bg-white/60 text-slate-800';

  return (
    <div
      className={`flex flex-col items-center justify-center rounded-md border border-dashed px-6 py-12 text-center ${styles} ${className}`}
    >
      <span className="text-4xl" role="img" aria-hidden>
        {emoji}
      </span>
      <p className="mt-3 font-medium">{title}</p>
      {description && (
        <p className="mt-1.5 max-w-sm text-sm text-text-secondary">{description}</p>
      )}
    </div>
  );
}
