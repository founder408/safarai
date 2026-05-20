import { useEffect, useState, useMemo, useRef } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Calendar,
  DollarSign,
  Users,
  MapPin,
  Download,
  Share2,
  Loader2,
  MessageCircle,
  ArrowRight,
  Bus,
} from 'lucide-react';
import DayCard from '../components/DayCard.jsx';
import HotelCard from '../components/HotelCard.jsx';
import TipCard from '../components/TipCard.jsx';
import RestaurantCard from '../components/RestaurantCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorCard from '../components/ErrorCard.jsx';
import LoadingScreen from '../components/LoadingScreen.jsx';
import { exportPDF, translatePlan } from '../services/api.js';
import { useLang } from '../i18n/LanguageContext.jsx';
import { COUNTRY_I18N } from '../i18n/translations.js';
import {
  loadPlan,
  getCityMeta,
  collectHotels,
  collectRestaurants,
  extractRoute,
  groupRestaurantsByCity,
} from '../utils/planUtils.js';

function StatPill({ icon: Icon, label }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-line bg-bg-secondary px-4 py-2 text-sm text-text-secondary">
      <Icon className="h-4 w-4 text-gold" strokeWidth={1.5} />
      {label}
    </div>
  );
}

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

function planCacheKey(planId, targetLang) {
  return `plan_${planId}_${targetLang}`;
}

function getCountryLabel(cityKey, t) {
  const meta = getCityMeta(cityKey);
  const countryKey = COUNTRY_I18N[meta.country];
  return countryKey ? t(countryKey) : meta.country;
}

export default function Plan() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { t, lang } = useLang();
  const [basePlan, setBasePlan] = useState(null);
  const [plan, setPlan] = useState(null);
  const [translating, setTranslating] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState(null);
  const translateRequestRef = useRef(0);

  useEffect(() => {
    const data = loadPlan(id, location.state);
    if (data) {
      const normalized = { ...data, lang: data.lang || 'uz' };
      setBasePlan(normalized);
      sessionStorage.setItem(`plan_${id}`, JSON.stringify(normalized));
      localStorage.setItem(`plan_${id}`, JSON.stringify(normalized));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate('/chat', { replace: true });
    }
  }, [id, location.state, navigate]);

  useEffect(() => {
    if (!basePlan) return undefined;

    const requestId = ++translateRequestRef.current;

    async function applyLanguage() {
      if (basePlan.lang === lang) {
        setPlan(basePlan);
        setTranslating(false);
        return;
      }

      const cacheKey = planCacheKey(id, lang);
      try {
        const cached = sessionStorage.getItem(cacheKey);
        if (cached) {
          setPlan(JSON.parse(cached));
          setTranslating(false);
          return;
        }
      } catch {
        /* ignore bad cache */
      }

      setTranslating(true);
      try {
        const translated = await translatePlan(basePlan, lang);
        if (translateRequestRef.current !== requestId) return;

        const next = { ...translated, lang };
        setPlan(next);
        sessionStorage.setItem(cacheKey, JSON.stringify(next));
      } catch {
        if (translateRequestRef.current !== requestId) return;
        setPlan(basePlan);
      } finally {
        if (translateRequestRef.current === requestId) {
          setTranslating(false);
        }
      }
    }

    applyLanguage();
  }, [basePlan, lang, id]);

  const itinerary = plan?.itinerary || [];
  const cityMeta = getCityMeta(plan?.city);
  const countryLabel = getCountryLabel(plan?.city, t);
  const hotels = useMemo(() => collectHotels(itinerary), [itinerary]);
  const restaurants = useMemo(
    () => collectRestaurants(itinerary, cityMeta.display),
    [itinerary, cityMeta.display]
  );
  const restaurantGroups = useMemo(
    () => groupRestaurantsByCity(restaurants),
    [restaurants]
  );
  const route = useMemo(() => extractRoute(plan), [plan]);

  const days = plan?.days || itinerary.length || 0;
  const travelers = plan?.travelers || 2;

  async function handleExportPdf() {
    if (!plan) return;
    setExporting(true);
    setExportError(null);
    try {
      await exportPDF(plan, lang);
    } catch {
      setExportError(t('error_pdf'));
    } finally {
      setExporting(false);
    }
  }

  async function handleShare() {
    const text = `${cityMeta.display} — ${days} ${t('plan_share_text')}`;
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'SafarAI Travel Plan', text, url });
      } catch {
        /* cancelled */
      }
    } else {
      await navigator.clipboard.writeText(url);
    }
  }

  if (!plan || translating) {
    return <LoadingScreen message={translating ? t('plan_translating') : undefined} />;
  }

  const hasTips = (plan.general_tips?.length ?? 0) > 0;
  const hasTransport = Boolean(plan.transport_tips?.trim()) || route.cities.length > 1;

  function legLabel(mode) {
    if (/train|poyezd|поезд/i.test(mode || '')) return t('transport_train');
    return t('transport_generic');
  }

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      className="min-h-screen bg-bg-primary pb-28 lg:pb-16"
    >
      <div className="mx-auto max-w-[960px] px-6 py-8 sm:px-8">
        <motion.header
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="rounded-lg border border-line bg-bg-card p-6 sm:p-8"
        >
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <span className="text-3xl">{cityMeta.flag}</span>
                <div>
                  <h1 className="text-[2.5rem] font-medium leading-tight tracking-heading text-text-primary">
                    {cityMeta.display}
                  </h1>
                  <p className="mt-1 text-text-secondary">
                    {days} {t('plan_day_itinerary')} · {countryLabel}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 gap-2">
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.2 }}
                onClick={handleShare}
                className="btn-outline px-4 py-2.5 text-sm"
              >
                <Share2 className="h-4 w-4" strokeWidth={1.5} />
                {t('plan_share')}
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.2 }}
                onClick={handleExportPdf}
                disabled={exporting}
                className="btn-gold px-4 py-2.5 text-sm disabled:opacity-50"
              >
                {exporting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" strokeWidth={1.5} />
                )}
                {t('plan_export')}
              </motion.button>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <StatPill icon={Calendar} label={`${days} ${t('plan_days')}`} />
            <StatPill
              icon={DollarSign}
              label={
                plan.estimated_total_cost_usd != null
                  ? `${t('plan_cost')} $${plan.estimated_total_cost_usd}`
                  : `${t('plan_cost')} —`
              }
            />
            <StatPill icon={Users} label={`${travelers} ${t('plan_travelers')}`} />
            <StatPill
              icon={MapPin}
              label={`${route.cities.length} ${t('plan_cities')}`}
            />
          </div>
        </motion.header>

        {exportError && (
          <ErrorCard
            variant="dark"
            title={t('error_pdf')}
            message={exportError}
            onRetry={handleExportPdf}
            retryLabel={t('error_retry')}
            className="mt-6"
          />
        )}

        <section className="mt-12">
          <h2 className="label-upper mb-6">{t('plan_itinerary')}</h2>
          {itinerary.length > 0 ? (
            <div className="flex flex-col gap-6">
              {itinerary.map((day, index) => (
                <DayCard
                  key={day.day}
                  day={day}
                  cityName={cityMeta.display}
                  index={index}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              emoji="🗺️"
              title={t('plan_empty_itinerary_title')}
              description={t('plan_empty_itinerary_desc')}
            />
          )}
        </section>

        <section className="mt-12">
          <h2 className="label-upper mb-6">{t('plan_hotels')}</h2>
          {hotels.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {hotels.map((h) => (
                <HotelCard key={h.name} hotel={h} />
              ))}
            </div>
          ) : (
            <EmptyState
              emoji="🏨"
              title={t('plan_empty_hotels_title')}
              description={t('plan_empty_hotels_desc')}
            />
          )}
        </section>

        <section className="mt-12">
          <h2 className="label-upper mb-6">{t('plan_restaurants')}</h2>
          {restaurants.length > 0 ? (
            <div className="space-y-8">
              {Object.entries(restaurantGroups).map(([city, items]) => (
                <div key={city}>
                  <h3 className="mb-3 text-sm font-medium text-text-primary">{city}</h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {items.map((r) => (
                      <RestaurantCard key={r.name} restaurant={r} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              emoji="🍽️"
              title={t('plan_empty_restaurants_title')}
              description={t('plan_empty_restaurants_desc')}
            />
          )}
        </section>

        <section className="mt-12">
          <h2 className="label-upper mb-6">{t('plan_tips')}</h2>
          {hasTips ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {plan.general_tips.map((tip, i) => (
                <TipCard key={i} tip={tip} index={i} />
              ))}
            </div>
          ) : (
            <EmptyState
              emoji="💡"
              title={t('plan_empty_tips_title')}
              description={t('plan_empty_tips_desc')}
            />
          )}
        </section>

        <section className="mt-12">
          <h2 className="label-upper mb-6">{t('plan_transport')}</h2>
          {hasTransport ? (
            <div className="rounded-md border border-line bg-bg-card p-6">
              {route.cities.length > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4">
                  {route.cities.map((city, i) => (
                    <div key={city} className="flex items-center gap-2 sm:gap-4">
                      <span className="rounded-md border border-line bg-bg-secondary px-4 py-2 text-sm font-medium text-text-primary">
                        {city}
                      </span>
                      {i < route.cities.length - 1 && (
                        <div className="flex flex-col items-center gap-1">
                          <ArrowRight className="h-4 w-4 text-gold" strokeWidth={1.5} />
                          {route.legs[i] && (
                            <span className="whitespace-nowrap text-[10px] text-text-muted">
                              {legLabel(route.legs[i].mode)} · {route.legs[i].duration} ·{' '}
                              {route.legs[i].price}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {plan.transport_tips && (
                <div className="mt-6 flex gap-3 rounded-md border border-line bg-bg-secondary p-4">
                  <Bus className="mt-0.5 h-4 w-4 shrink-0 text-gold" strokeWidth={1.5} />
                  <p className="text-sm leading-relaxed text-text-secondary">
                    {plan.transport_tips}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <EmptyState
              emoji="🚌"
              title={t('plan_empty_transport_title')}
              description={t('plan_empty_transport_desc')}
            />
          )}
        </section>
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-line bg-bg-secondary/95 p-3 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-[960px] gap-2 px-3">
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={handleExportPdf}
            disabled={exporting}
            className="btn-gold flex-1 py-3 text-sm disabled:opacity-50"
          >
            {exporting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" strokeWidth={1.5} />
            )}
            {t('plan_export')}
          </motion.button>
          <Link
            to="/chat"
            className="btn-outline flex flex-1 items-center justify-center gap-2 py-3 text-sm transition-all duration-200 ease-out"
          >
            <MessageCircle className="h-4 w-4" strokeWidth={1.5} />
            {t('plan_ask_ai')}
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
