import { useLang } from '../i18n/LanguageContext.jsx';

export default function LocalBadge() {
  const { t } = useLang();

  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-gold/30 bg-gold-muted px-2 py-0.5 text-[10px] font-medium text-gold">
      🏷️ {t('local_badge')}
    </span>
  );
}
