import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Compass, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLang } from '../i18n/LanguageContext.jsx';
import LanguageSwitcher from './LanguageSwitcher.jsx';

const NAV_LINKS = [
  { href: '#destinations', key: 'nav_destinations' },
  { href: '#how-it-works', key: 'nav_how' },
  { href: '#about', key: 'nav_about' },
];

export default function Navbar() {
  const { pathname } = useLocation();
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const isHome = pathname === '/';

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 20);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  function handleNavClick() {
    setOpen(false);
  }

  function scrollToHash(e, href) {
    if (!isHome) return;
    e.preventDefault();
    const id = href.replace('#', '');
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    setOpen(false);
  }

  return (
    <header
      className={`sticky top-0 z-50 h-16 transition-all duration-300 ${
        scrolled
          ? 'border-b border-line bg-bg-primary/80 backdrop-blur-xl'
          : 'bg-transparent'
      }`}
    >
      <nav className="mx-auto flex h-full max-w-content items-center justify-between px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-text-primary transition-opacity hover:opacity-80"
          onClick={handleNavClick}
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gold-muted">
            <Compass className="h-4 w-4 text-gold" strokeWidth={1.5} />
          </div>
          <span className="text-lg font-medium tracking-heading">SafarAI</span>
        </Link>

        <ul className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map(({ href, key }) => (
            <li key={href}>
              {isHome ? (
                <a
                  href={href}
                  onClick={(e) => scrollToHash(e, href)}
                  className="text-sm font-normal text-text-secondary transition-colors hover:text-text-primary"
                >
                  {t(key)}
                </a>
              ) : (
                <Link
                  to={`/${href}`}
                  className="text-sm font-normal text-text-secondary transition-colors hover:text-text-primary"
                >
                  {t(key)}
                </Link>
              )}
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-3 md:flex">
          <LanguageSwitcher />
          <Link to="/chat" className="btn-gold px-5 py-2.5 text-sm">
            {t('nav_cta')}
          </Link>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <LanguageSwitcher />
          <button
            type="button"
            className="rounded-md p-2 text-text-secondary transition-colors hover:text-text-primary"
            onClick={() => setOpen(!open)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-line bg-bg-primary/95 backdrop-blur-xl md:hidden"
          >
            <ul className="flex flex-col gap-1 px-6 py-4">
              {NAV_LINKS.map(({ href, key }) => (
                <li key={href}>
                  {isHome ? (
                    <a
                      href={href}
                      onClick={(e) => scrollToHash(e, href)}
                      className="block rounded-md px-3 py-2.5 text-sm text-text-secondary transition-colors hover:text-text-primary"
                    >
                      {t(key)}
                    </a>
                  ) : (
                    <Link
                      to={`/${href}`}
                      onClick={handleNavClick}
                      className="block rounded-md px-3 py-2.5 text-sm text-text-secondary transition-colors hover:text-text-primary"
                    >
                      {t(key)}
                    </Link>
                  )}
                </li>
              ))}
              <li className="pt-2">
                <Link to="/chat" onClick={handleNavClick} className="btn-gold w-full">
                  {t('nav_cta')}
                </Link>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
