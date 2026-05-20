import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { translations, SUPPORTED_LANGS } from './translations.js';

const STORAGE_KEY = 'safarai-lang';
const LangContext = createContext(null);

function getInitialLang() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && translations[stored]) return stored;
  } catch {
    /* ignore */
  }

  const browser = navigator.language?.slice(0, 2).toLowerCase();
  if (browser === 'ru') return 'ru';
  if (browser === 'en') return 'en';
  return 'uz';
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(getInitialLang);

  const setLang = useCallback((next) => {
    if (!translations[next]) return;
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  function t(key) {
    return (
      translations[lang]?.[key] ??
      translations.uz[key] ??
      translations.en[key] ??
      key
    );
  }

  return (
    <LangContext.Provider value={{ lang, setLang, t, langs: SUPPORTED_LANGS }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) {
    throw new Error('useLang must be used within LanguageProvider');
  }
  return ctx;
}
