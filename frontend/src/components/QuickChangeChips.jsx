import { useLang } from '../i18n/LanguageContext.jsx';
import { QUICK_CHANGE_KEYS } from '../i18n/translations.js';

export default function QuickChangeChips({ onSelect, disabled = false }) {
  const { t } = useLang();

  return (
    <div className="mx-auto flex max-w-2xl flex-wrap gap-2">
      {QUICK_CHANGE_KEYS.map(({ emoji, label, message }) => (
        <button
          key={label}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(t(message))}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#1E2D4A] bg-bg-card px-3 py-1.5 text-xs text-text-secondary transition-all duration-300 hover:border-gold/40 hover:bg-gold-muted hover:text-gold disabled:opacity-40"
        >
          <span>{emoji}</span>
          {t(label)}
        </button>
      ))}
    </div>
  );
}
