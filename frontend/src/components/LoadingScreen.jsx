import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLang } from '../i18n/LanguageContext.jsx';
import { LOADING_SCREEN_KEYS } from '../i18n/translations.js';

export default function LoadingScreen({ message }) {
  const { t } = useLang();
  const [step, setStep] = useState(0);
  const messages = LOADING_SCREEN_KEYS.map((key) => t(key));

  useEffect(() => {
    if (message) return undefined;
    const timer = setInterval(() => {
      setStep((s) => (s + 1) % messages.length);
    }, 2000);
    return () => clearInterval(timer);
  }, [message, messages.length]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-6">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
        className="flex h-12 w-12 items-center justify-center rounded-full border border-line"
      >
        <Loader2 className="h-5 w-5 text-gold" strokeWidth={1.5} />
      </motion.div>
      <p key={message || step} className="loading-message-fade mt-5 text-sm text-text-secondary">
        {message || messages[step]}
      </p>
    </div>
  );
}
