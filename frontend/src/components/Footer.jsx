import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { useLang } from '../i18n/LanguageContext.jsx';

export default function Footer() {
  const { t } = useLang();

  return (
    <footer id="about" className="section-anchor border-t border-line bg-bg-secondary">
      <div className="mx-auto max-w-content px-6 py-16 lg:px-8">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div>
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gold-muted">
                <Compass className="h-4 w-4 text-gold" strokeWidth={1.5} />
              </div>
              <span className="text-lg font-medium tracking-heading text-text-primary">
                SafarAI
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-sm text-text-secondary">{t('footer_tagline')}</p>
          </div>
        </div>

        <div className="mt-12 border-t border-line pt-8">
          <p className="text-sm text-text-muted">{t('footer_rights')}</p>
        </div>
      </div>
    </footer>
  );
}
