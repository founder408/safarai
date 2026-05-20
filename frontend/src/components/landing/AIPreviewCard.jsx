import { motion } from 'framer-motion';
import { Compass, Download } from 'lucide-react';
import { useLang } from '../../i18n/LanguageContext.jsx';

const ITINERARY_DAYS = [
  { day: 1, cityKey: null, city: 'Samarkand', activitiesKey: 'preview_d1_act' },
  { day: 2, cityKey: null, city: 'Samarkand', activitiesKey: 'preview_d2_act' },
  { day: 3, cityKey: 'preview_travel', city: null, activitiesKey: 'preview_d3_act' },
  { day: 4, cityKey: null, city: 'Bukhara', activitiesKey: 'preview_d4_act' },
  { day: 5, cityKey: null, city: 'Bukhara', activitiesKey: 'preview_d5_act' },
];

export default function AIPreviewCard() {
  const { t } = useLang();

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className="relative"
    >
      <div className="absolute -right-2 -top-3 z-10 rounded-full border border-line bg-bg-card px-3 py-1 text-xs font-medium text-gold">
        {t('preview_ready')}
      </div>

      <div className="rounded-[20px] border border-line-hover bg-bg-card p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3 border-b border-line pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gold">
            <Compass className="h-5 w-5 text-bg-primary" strokeWidth={1.5} />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-text-primary">{t('preview_assistant')}</p>
            <div className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-success" />
              <span className="text-xs text-text-secondary">{t('preview_online')}</span>
            </div>
          </div>
        </div>

        <div className="mb-4 flex justify-end">
          <div className="max-w-[85%] rounded-lg rounded-tr-sm bg-gold-muted px-4 py-2.5">
            <p className="text-sm text-text-primary">{t('preview_user_msg')}</p>
          </div>
        </div>

        <div className="rounded-lg bg-bg-secondary p-4">
          <p className="mb-3 text-sm font-medium text-text-primary">{t('preview_title')}</p>
          <div className="space-y-2.5">
            {ITINERARY_DAYS.map(({ day, city, cityKey, activitiesKey }) => (
              <div key={day} className="flex items-start gap-3 text-sm">
                <span className="shrink-0 rounded-full bg-gold-muted px-2 py-0.5 text-xs font-medium text-gold">
                  {t('day')} {day}
                </span>
                <span className="text-text-secondary">
                  <span className="text-text-primary">
                    {cityKey ? t(cityKey) : city}
                  </span>
                  {' — '}
                  {t(activitiesKey)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-md bg-success/15 px-4 py-2.5 text-sm font-medium text-success transition-colors hover:bg-success/25"
        >
          <Download className="h-4 w-4" />
          {t('preview_download')}
        </button>
      </div>
    </motion.div>
  );
}
