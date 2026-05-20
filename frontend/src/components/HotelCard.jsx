import { motion } from 'framer-motion';
import { Hotel, MapPin, Star, Wifi, Coffee } from 'lucide-react';
import { useLang } from '../i18n/LanguageContext.jsx';

const AMENITY_ICONS = {
  'wi-fi': Wifi,
  wifi: Wifi,
  breakfast: Coffee,
  nonushta: Coffee,
};

function StarRating({ rating }) {
  const num = Math.min(5, Math.max(0, Math.round(Number(rating) || 0)));
  return (
    <div className="flex gap-0.5" aria-label={`${num} stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={`h-3.5 w-3.5 ${i < num ? 'fill-gold text-gold' : 'text-text-muted'}`}
          strokeWidth={1.5}
        />
      ))}
    </div>
  );
}

function AmenityIcon({ label }) {
  const key = label.toLowerCase();
  const Icon = AMENITY_ICONS[key] || Hotel;
  return <Icon className="h-3.5 w-3.5 text-text-secondary" strokeWidth={1.5} />;
}

export default function HotelCard({ hotel }) {
  const { t } = useLang();
  const amenities = hotel.amenities || ['Wi-Fi', 'Breakfast'];
  const distance = hotel.distance_to_center || hotel.distance || 'Near city center';

  return (
    <motion.article
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="flex flex-col rounded-md border border-line bg-bg-card p-5 transition-colors duration-200 ease-out hover:border-line-hover"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-medium tracking-heading text-text-primary">
            {hotel.name}
          </h3>
          <StarRating rating={hotel.rating ?? hotel.stars ?? 4} />
        </div>
        {hotel.price_usd_per_night != null && (
          <div className="text-right">
            <p className="text-2xl font-medium text-gold">${hotel.price_usd_per_night}</p>
            <p className="text-xs text-text-muted">{t('plan_per_night')}</p>
          </div>
        )}
      </div>

      {hotel.description && (
        <p className="mt-3 text-sm text-text-secondary">{hotel.description}</p>
      )}

      <p className="mt-3 flex items-center gap-1.5 text-xs text-text-secondary">
        <MapPin className="h-3.5 w-3.5 shrink-0 text-gold" strokeWidth={1.5} />
        {distance}
      </p>

      <div className="mt-4 flex flex-wrap gap-3">
        {amenities.map((label) => (
          <span
            key={label}
            className="inline-flex items-center gap-1.5 text-xs text-text-secondary"
          >
            <AmenityIcon label={label} />
            {label}
          </span>
        ))}
      </div>

      <button
        type="button"
        className="btn-outline mt-5 w-full py-2.5 text-sm transition-all duration-200 ease-out hover:scale-[1.02]"
      >
        {t('plan_book')}
      </button>
    </motion.article>
  );
}
