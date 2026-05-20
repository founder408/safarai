import { useLang } from '../i18n/LanguageContext.jsx';

const LANG_LABELS = { uz: 'UZ', ru: 'RU', en: 'EN' };

export default function LanguageSwitcher({ className = '' }) {
  const { lang, setLang, langs } = useLang();

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      {langs.map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => setLang(code)}
          className={`rounded-md px-2.5 py-1 text-xs font-medium uppercase transition-all duration-200 ${
            lang === code
              ? 'border border-gold/50 bg-gold-muted text-gold'
              : 'border border-transparent text-text-secondary hover:text-text-primary'
          }`}
        >
          {LANG_LABELS[code] || code}
        </button>
      ))}
    </div>
  );
}
