import { motion } from 'framer-motion';
import { Clock, MapPin, Info } from 'lucide-react';
import { useLang } from '../i18n/LanguageContext.jsx';

const SLOT_KEYS = [
  { key: 'morning', labelKey: 'morning' },
  { key: 'afternoon', labelKey: 'afternoon' },
  { key: 'evening', labelKey: 'evening' },
];

function parseTime(block, fallback = '09:00') {
  if (!block || typeof block !== 'object') return fallback;
  const match = String(block.time || '').match(/(\d{1,2}:\d{2})/);
  return match ? match[1] : fallback;
}

function ActivityRow({ block, isLast }) {
  if (!block) return null;
  const b = typeof block === 'string' ? { activity: block } : block;
  const time = parseTime(b);

  return (
    <div className={`relative pl-8 ${!isLast ? 'pb-6' : ''}`}>
      <span className="absolute left-[7px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-gold bg-bg-card" />
      <div className="rounded-md border border-line bg-bg-secondary p-4 transition-all duration-200 ease-out hover:border-line-hover">
        <p className="text-xs text-text-muted">{time}</p>
        <h4 className="mt-1 text-sm font-medium text-text-primary">{b.activity}</h4>
        {b.description && b.description !== b.activity && (
          <p className="mt-1 flex items-start gap-1.5 text-xs text-text-secondary">
            <MapPin className="mt-0.5 h-3 w-3 shrink-0" strokeWidth={1.5} />
            {b.description}
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          {b.duration && (
            <span className="inline-flex items-center gap-1 rounded-sm bg-bg-card px-2 py-0.5 text-xs text-text-secondary">
              <Clock className="h-3 w-3" strokeWidth={1.5} />
              {b.duration}
            </span>
          )}
          {b.price_usd != null && (
            <span className="rounded-sm bg-gold-muted px-2 py-0.5 text-xs text-gold">
              ${b.price_usd}
            </span>
          )}
        </div>
        {b.tips && (
          <p className="mt-3 flex items-start gap-1.5 text-xs text-gold/80">
            <Info className="mt-0.5 h-3 w-3 shrink-0" strokeWidth={1.5} />
            {b.tips}
          </p>
        )}
      </div>
    </div>
  );
}

function getDayDate(dayNum, lang = 'uz') {
  const d = new Date();
  d.setDate(d.getDate() + dayNum - 1);
  const locale = lang === 'ru' ? 'ru-RU' : lang === 'en' ? 'en-US' : 'uz-UZ';
  return d.toLocaleDateString(locale, { weekday: 'short', month: 'short', day: 'numeric' });
}

function extractCityFromDay(day, fallback) {
  const travelBlock = [day.morning, day.afternoon, day.evening].find(
    (b) => b?.activity && /travel|→/i.test(b.activity)
  );
  if (travelBlock) {
    const match = travelBlock.activity.match(/→\s*([^,(]+)/);
    if (match) return match[1].trim();
  }
  return fallback;
}

export default function DayCard({ day, cityName, index = 0 }) {
  const { t, lang } = useLang();
  const displayCity = extractCityFromDay(day, cityName);

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="overflow-hidden rounded-md border border-line border-l-4 border-l-gold bg-bg-card"
    >
      <header className="border-b border-line px-5 py-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-gold-muted px-3 py-0.5 text-xs font-medium text-gold">
            {t('day')} {day.day}
          </span>
          <div>
            <h3 className="text-base font-medium tracking-heading text-text-primary">
              {day.title || displayCity}
            </h3>
            <p className="text-xs text-text-muted">
              {displayCity} · {getDayDate(day.day, lang)}
            </p>
          </div>
        </div>
      </header>

      <div className="relative px-5 py-5">
        <div className="absolute bottom-5 left-[19px] top-5 w-px bg-gold/40" />

        {SLOT_KEYS.map(({ key, labelKey }, slotIndex) => {
          const block = day[key];
          if (!block) return null;
          const isLastSlot =
            !SLOT_KEYS.slice(slotIndex + 1).some(({ key: k }) => day[k]) &&
            !(day.restaurants?.length > 0);

          return (
            <div key={key}>
              {slotIndex > 0 && SLOT_KEYS.slice(0, slotIndex).some(({ key: k }) => day[k]) && (
                <div className="my-1 border-t border-line/60" />
              )}
              <p className="mb-3 pl-8 text-label font-medium uppercase tracking-label text-text-muted">
                {t(labelKey)}
              </p>
              <ActivityRow block={block} isLast={isLastSlot} />
            </div>
          );
        })}

        {day.restaurants?.length > 0 && (
          <div className="relative mt-2 pl-8">
            <span className="absolute left-[7px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-gold bg-bg-card" />
            <p className="mb-2 text-label font-medium uppercase tracking-label text-text-muted">
              {t('plan_dining')}
            </p>
            <div className="space-y-2">
              {day.restaurants.map((r, i) => {
                const name = typeof r === 'string' ? r : r.name;
                return (
                  <div
                    key={i}
                    className="rounded-md border border-line bg-bg-secondary px-3 py-2 text-sm text-text-secondary"
                  >
                    <span className="font-medium text-text-primary">{name}</span>
                    {typeof r === 'object' && r.cuisine && (
                      <span className="text-text-muted"> · {r.cuisine}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </motion.article>
  );
}
