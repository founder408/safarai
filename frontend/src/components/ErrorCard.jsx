import { AlertCircle, RefreshCw } from 'lucide-react';
import { useLang } from '../i18n/LanguageContext.jsx';

const VARIANTS = {
  light: {
    card: 'border-red-200/80 bg-red-50',
    iconBg: 'bg-red-100',
    icon: 'text-red-600',
    title: 'text-red-900',
    message: 'text-red-800/90',
    button: 'bg-red-600 hover:bg-red-700 focus:ring-red-500 focus:ring-offset-2',
  },
  dark: {
    card: 'border-red-500/30 bg-red-500/10',
    iconBg: 'bg-red-500/20',
    icon: 'text-red-400',
    title: 'text-red-200',
    message: 'text-red-200/80',
    button: 'bg-red-600 hover:bg-red-500 focus:ring-red-400 focus:ring-offset-[#0c1222]',
  },
};

export default function ErrorCard({
  title,
  message,
  onRetry,
  retryLabel,
  variant = 'light',
  className = '',
}) {
  const { t } = useLang();
  const v = VARIANTS[variant] || VARIANTS.light;

  return (
    <div
      role="alert"
      className={`rounded-2xl border p-5 text-left shadow-sm ${v.card} ${className}`}
    >
      <div className="flex gap-3">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${v.iconBg}`}>
          <AlertCircle className={`h-5 w-5 ${v.icon}`} aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className={`font-semibold ${v.title}`}>{title ?? t('error_title')}</h3>
          <p className={`mt-1.5 text-sm leading-relaxed ${v.message}`}>
            {message ?? t('error_network')}
          </p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className={`mt-4 inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition focus:outline-none focus:ring-2 ${v.button}`}
            >
              <RefreshCw className="h-4 w-4" />
              {retryLabel ?? t('error_retry')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
