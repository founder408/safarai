import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Play,
  MapPin,
  Cpu,
  Download,
  Brain,
  Route,
  Wallet,
  Globe,
  FileText,
  RefreshCw,
} from 'lucide-react';
import AIPreviewCard from '../components/landing/AIPreviewCard.jsx';
import DestinationCard from '../components/landing/DestinationCard.jsx';
import Footer from '../components/Footer.jsx';
import { useLang } from '../i18n/LanguageContext.jsx';

const DESTINATION_META = [
  {
    slug: 'samarkand',
    name: 'Samarkand',
    chatCity: 'Samarkand',
    countryKey: 'country_uzbekistan',
    flag: '🇺🇿',
    descKey: 'dest_samarkand_desc',
    tint: 'bg-purple-950/40',
    tagKeys: ['tag_history', 'tag_culture'],
  },
  {
    slug: 'bukhara',
    name: 'Bukhara',
    chatCity: 'Bukhara',
    countryKey: 'country_uzbekistan',
    flag: '🇺🇿',
    descKey: 'dest_bukhara_desc',
    tint: 'bg-amber-950/40',
    tagKeys: ['tag_history', 'tag_architecture'],
  },
  {
    slug: 'khiva',
    name: 'Khiva',
    chatCity: 'Khiva',
    countryKey: 'country_uzbekistan',
    flag: '🇺🇿',
    descKey: 'dest_khiva_desc',
    tint: 'bg-teal-950/40',
    tagKeys: ['tag_history', 'tag_culture'],
  },
  {
    slug: 'almaty',
    name: 'Almaty',
    chatCity: 'Almaty',
    countryKey: 'country_kazakhstan',
    flag: '🇰🇿',
    descKey: 'dest_almaty_desc',
    tint: 'bg-blue-950/40',
    tagKeys: ['tag_nature', 'tag_adventure'],
  },
];

const STEP_META = [
  { number: '01', icon: MapPin, titleKey: 'step_1_title', descKey: 'step_1_desc' },
  { number: '02', icon: Cpu, titleKey: 'step_2_title', descKey: 'step_2_desc' },
  { number: '03', icon: Download, titleKey: 'step_3_title', descKey: 'step_3_desc' },
];

const FEATURE_META = [
  { emoji: '🧠', icon: Brain, titleKey: 'feat_1_title', descKey: 'feat_1_desc' },
  { emoji: '🗺️', icon: Route, titleKey: 'feat_2_title', descKey: 'feat_2_desc' },
  { emoji: '💰', icon: Wallet, titleKey: 'feat_3_title', descKey: 'feat_3_desc' },
  { emoji: '🌍', icon: Globe, titleKey: 'feat_4_title', descKey: 'feat_4_desc' },
  { emoji: '📄', icon: FileText, titleKey: 'feat_5_title', descKey: 'feat_5_desc' },
  { emoji: '🔄', icon: RefreshCw, titleKey: 'feat_6_title', descKey: 'feat_6_desc' },
];

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.5 },
};

export default function Home() {
  const navigate = useNavigate();
  const { t } = useLang();

  const STATS = [
    { value: '12M+', label: t('hero_stat_1') },
    { value: '5', label: t('hero_stat_2') },
    { value: '30sec', label: t('hero_stat_3') },
    { value: '100%', label: t('hero_stat_4') },
  ];

  const destinations = DESTINATION_META.map((item) => ({
    ...item,
    country: t(item.countryKey),
    description: t(item.descKey),
    tags: item.tagKeys.map((key) => t(key)),
  }));

  function startLiveDemo() {
    navigate('/chat', {
      state: {
        demo: true,
        city: 'Samarkand',
        days: 3,
        budget: 'mid',
      },
    });
  }

  return (
    <div className="bg-bg-primary text-text-primary">
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 star-pattern" />

        <div className="relative mx-auto max-w-content px-6 pb-20 pt-12 lg:px-8 lg:pb-28 lg:pt-16">
          <div className="grid items-center gap-12 lg:grid-cols-[55%_45%] lg:gap-8">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-line bg-bg-card px-4 py-1.5">
                <span className="h-2 w-2 rounded-full bg-success" />
                <span className="text-xs text-text-secondary">{t('hero_badge')}</span>
              </div>

              <h1 className="text-[2.75rem] font-medium leading-[1.1] tracking-heading sm:text-[3.25rem]">
                {t('hero_title_1')}
                <br />
                <span className="text-gold">{t('hero_title_2')}</span>
              </h1>

              <p className="mt-6 max-w-lg text-[17px] text-text-secondary">
                {t('hero_subtitle')}
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <Link to="/chat" className="btn-gold group">
                  {t('hero_btn_primary')}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <button type="button" onClick={startLiveDemo} className="demo-btn">
                  <Play className="h-4 w-4" />
                  {t('hero_btn_demo')}
                </button>
              </div>

              <div className="mt-12 grid grid-cols-2 gap-6 border-t border-line pt-8 sm:grid-cols-4">
                {STATS.map(({ value, label }) => (
                  <div key={label}>
                    <p className="text-xl font-medium text-gold sm:text-2xl">{value}</p>
                    <p className="mt-1 text-xs text-text-secondary">{label}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            <AIPreviewCard />
          </div>
        </div>
      </section>

      <section id="destinations" className="section-anchor bg-bg-secondary py-24">
        <div className="mx-auto max-w-content px-6 lg:px-8">
          <motion.div {...fadeUp} className="text-center">
            <p className="label-upper">{t('section_explore')}</p>
            <h2 className="mt-3 text-3xl font-medium tracking-heading sm:text-4xl">
              {t('section_explore_title')}
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-text-secondary">
              {t('section_explore_sub')}
            </p>
          </motion.div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {destinations.map((destination, index) => (
              <DestinationCard
                key={destination.slug}
                destination={destination}
                index={index}
              />
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="section-anchor py-24">
        <div className="mx-auto max-w-content px-6 lg:px-8">
          <motion.div {...fadeUp} className="text-center">
            <p className="label-upper">{t('section_process')}</p>
            <h2 className="mt-3 text-3xl font-medium tracking-heading sm:text-4xl">
              {t('section_process_title')}
            </h2>
          </motion.div>

          <div className="relative mt-16 grid gap-10 md:grid-cols-3 md:gap-8">
            <div className="absolute left-[20%] right-[20%] top-10 hidden h-px bg-line-hover md:block" />

            {STEP_META.map(({ number, icon: Icon, titleKey, descKey }, index) => (
              <motion.div
                key={number}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
                className="relative text-center"
              >
                <span
                  className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 select-none text-7xl font-medium text-gold/10"
                  aria-hidden
                >
                  {number}
                </span>

                <div className="relative mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-lg border border-line bg-bg-card">
                  <Icon className="h-6 w-6 text-gold" strokeWidth={1.5} />
                </div>

                <h3 className="text-lg font-medium tracking-heading text-text-primary">
                  {t(titleKey)}
                </h3>
                <p className="mx-auto mt-3 max-w-xs text-sm text-text-secondary">
                  {t(descKey)}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-bg-secondary py-24">
        <div className="mx-auto max-w-content px-6 lg:px-8">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURE_META.map(({ emoji, icon: Icon, titleKey, descKey }, index) => (
              <motion.div
                key={titleKey}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                className="rounded-lg border border-line bg-bg-card p-6 transition-colors hover:border-line-hover hover:bg-bg-card-hover"
              >
                <div className="mb-4 flex items-center gap-3">
                  <span className="text-xl" role="img" aria-hidden>
                    {emoji}
                  </span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-md bg-gold-muted">
                    <Icon className="h-4 w-4 text-gold" strokeWidth={1.5} />
                  </div>
                </div>
                <h3 className="font-medium text-text-primary">{t(titleKey)}</h3>
                <p className="mt-2 text-sm text-text-secondary">{t(descKey)}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="mx-auto max-w-content px-6 lg:px-8">
          <motion.div
            {...fadeUp}
            className="rounded-xl border border-line-hover px-8 py-16 text-center sm:px-16"
            style={{
              background:
                'linear-gradient(135deg, rgba(201, 169, 110, 0.18) 0%, rgba(201, 169, 110, 0.06) 50%, rgba(8, 14, 26, 0.4) 100%)',
            }}
          >
            <h2 className="text-3xl font-medium tracking-heading text-text-primary sm:text-4xl">
              {t('section_cta')}
            </h2>
            <Link to="/chat" className="btn-gold mt-8 px-8 py-3.5 text-base">
              {t('section_cta_btn')}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
