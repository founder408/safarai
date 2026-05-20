import { motion } from 'framer-motion';
import { UtensilsCrossed } from 'lucide-react';
import { useLang } from '../i18n/LanguageContext.jsx';

export default function RestaurantCard({ restaurant }) {
  const { t } = useLang();
  const dishes = restaurant.must_try || restaurant.dishes || [];  return (
    <div className="rounded-md border border-line bg-bg-card p-4 transition-all duration-200 ease-out hover:border-line-hover">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-gold-muted">
          <UtensilsCrossed className="h-4 w-4 text-gold" strokeWidth={1.5} />
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="font-medium text-text-primary">{restaurant.name}</h4>
          <p className="text-xs text-text-secondary">{restaurant.cuisine || 'Local cuisine'}</p>
        </div>
        {restaurant.price_usd != null && (
          <span className="shrink-0 text-sm text-gold">~${restaurant.price_usd}</span>
        )}
      </div>
      {dishes.length > 0 && (
        <p className="mt-3 text-xs text-text-muted">
          <span className="text-text-secondary">{t('plan_must_try')}:</span>{' '}          {Array.isArray(dishes) ? dishes.join(', ') : dishes}
        </p>
      )}
    </div>
  );
}
