import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { ArrowRight } from 'lucide-react';
import LocalBadge from './LocalBadge.jsx';
import { useLang } from '../i18n/LanguageContext.jsx';

export default function MessageBubble({
  message,
  onViewPlan,
  viewPlanLabel,
}) {
  const { t } = useLang();
  const { role, content, plan, isError, usedLocalData, isReplan } = message;
  const isUser = role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: isReplan ? 0.5 : 0.3 }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      <div
        className={`max-w-[90%] sm:max-w-[85%] transition-all duration-300 ${
          isUser
            ? 'rounded-2xl rounded-tr-sm border border-gold/50 bg-bg-card/40 px-4 py-3'
            : isError
              ? 'rounded-2xl rounded-tl-sm border border-red-500/30 bg-red-500/10 px-4 py-3'
              : `rounded-2xl rounded-tl-sm border border-[#1E2D4A] bg-[#111827] px-4 py-4 ${
                  usedLocalData ? 'border-l-2 border-l-gold' : ''
                }`
        }`}
      >
        {!isUser && !isError && (
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <p className="text-label font-medium uppercase tracking-label text-gold">SafarAI</p>
            {usedLocalData && <LocalBadge />}
            {isReplan && (
              <span className="text-[10px] text-gold/80">♻️ {t('chat_replanned')}</span>
            )}
          </div>
        )}

        {isUser ? (
          <p className="font-sans text-sm leading-relaxed text-text-primary">{content}</p>
        ) : plan ? (
          <div>
            <div className="prose prose-sm prose-invert max-w-none font-sans text-text-secondary">
              <ReactMarkdown>{content}</ReactMarkdown>
            </div>
            {onViewPlan && (
              <button
                type="button"
                onClick={() => onViewPlan(plan)}
                className="btn-gold mt-4 w-full py-2.5 text-sm transition-all duration-300"
              >
                {viewPlanLabel ?? t('chat_view_plan')}
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        ) : (
          <div className="prose prose-sm prose-invert max-w-none font-sans text-text-secondary">
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>
        )}
      </div>
    </motion.div>
  );
}
