import { Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { Send, Compass, Loader2, ArrowRight, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';
import ErrorCard from '../ErrorCard.jsx';
import PlanMessageCard from './PlanMessageCard.jsx';
import TypingIndicator from './TypingIndicator.jsx';
import { getCityDisplayName, CITIES, MORE_CITIES } from './constants.js';
import { useLang } from '../../i18n/LanguageContext.jsx';

function CityChip({ cityId }) {
  const cityName = getCityDisplayName(cityId);
  const cityMeta =
    CITIES.find((c) => c.id === cityId) || MORE_CITIES.find((c) => c.id === cityId);

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold-muted px-3 py-1 text-xs font-medium text-gold">
      <MapPin className="h-3 w-3" strokeWidth={2} />
      {cityMeta?.flag && <span>{cityMeta.flag}</span>}
      {cityName}
    </span>
  );
}

export default function ChatPanel({
  cityId,
  formData,
  messages,
  isLoading,
  loadingText,
  chatLoading,
  error,
  isDemoSession = false,
  followUpInput,
  setFollowUpInput,
  onSend,
  onViewPlan,
  onRetry,
  bottomRef,
}) {
  const { t } = useLang();

  return (
    <section className="flex min-h-0 min-w-0 flex-1 flex-col bg-bg-primary">
      {/* Header with city context chip */}
      <div className="shrink-0 border-b border-line px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs text-text-muted">
              <Link to="/" className="transition-colors hover:text-text-secondary">
                SafarAI
              </Link>
              <span>/</span>
              <span className="text-text-secondary">{t('chat_planning')}</span>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {cityId && <CityChip cityId={cityId} />}
              {formData && (
                <span className="text-xs text-text-muted">
                  {formData.days}d · {formData.budget} · {formData.travelers}{' '}
                  {t('form_travelers').toLowerCase()}
                </span>
              )}
              {isDemoSession && (
                <span className="rounded-full bg-gold-muted px-2 py-0.5 text-xs text-gold">
                  {t('chat_live_demo')}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Message thread */}
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
        {messages.length === 0 && !isLoading && !error && (
          <div className="flex h-full min-h-[280px] flex-col items-center justify-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gold-muted">
              <Compass className="h-7 w-7 text-gold" strokeWidth={1.5} />
            </div>
            <p className="mt-5 text-base font-medium text-text-secondary">
              {t('chat_empty')}
            </p>
            <p className="mt-2 max-w-sm text-sm text-text-muted">
              {t('chat_empty_sub')}
            </p>
          </div>
        )}

        {error && !isLoading && (
          <ErrorCard
            variant="dark"
            title={t('chat_error_title')}
            message={error}
            onRetry={onRetry}
            className="mb-4"
          />
        )}

        <div className="mx-auto max-w-2xl space-y-4">
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[90%] sm:max-w-[85%] ${
                  msg.role === 'user'
                    ? 'rounded-2xl rounded-tr-sm border border-gold/50 bg-bg-card/40 px-4 py-3'
                    : msg.isError
                      ? 'rounded-2xl rounded-tl-sm border border-red-500/30 bg-red-500/10 px-4 py-3'
                      : 'rounded-2xl rounded-tl-sm border border-line/40 bg-[#111827] px-4 py-4'
                }`}
              >
                {msg.role === 'assistant' && !msg.isError && (
                  <p className="mb-2 text-label font-medium uppercase tracking-label text-gold">
                    SafarAI
                  </p>
                )}

                {msg.role === 'user' ? (
                  <p className="text-sm leading-relaxed text-text-primary">{msg.content}</p>
                ) : msg.plan ? (
                  <div>
                    <div className="prose prose-sm prose-invert max-w-none text-text-secondary">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                    <button
                      type="button"
                      onClick={() => onViewPlan(msg.plan)}
                      className="btn-gold mt-4 w-full py-2.5 text-sm"
                    >
                      {t('chat_view_plan')}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                ) : msg.type === 'plan' && msg.plan ? (
                  <PlanMessageCard plan={msg.plan} onViewPlan={() => onViewPlan(msg.plan)} />
                ) : (
                  <div className="prose prose-sm prose-invert max-w-none text-text-secondary">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                )}
              </div>
            </motion.div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="rounded-2xl rounded-tl-sm border border-line/40 bg-[#111827] px-5 py-4">
                <p className="mb-1 text-label font-medium uppercase tracking-label text-gold">
                  SafarAI
                </p>
                <div className="flex items-center gap-3">
                  <Loader2 className="h-4 w-4 animate-spin text-gold" />
                  <span
                    key={loadingText}
                    className="loading-message-fade text-sm text-text-secondary"
                  >
                    {loadingText}
                  </span>
                </div>
              </div>
            </div>
          )}

          {chatLoading && !isLoading && (
            <div className="flex justify-start">
              <div className="rounded-2xl rounded-tl-sm border border-line/40 bg-[#111827] px-5 py-4">
                <p className="mb-2 text-label font-medium uppercase tracking-label text-gold">
                  SafarAI
                </p>
                <TypingIndicator />
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* Fixed input bar */}
      <div className="shrink-0 border-t border-line bg-bg-secondary px-4 py-4 sm:px-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSend();
          }}
          className="mx-auto flex max-w-2xl gap-2"
        >
          <input
            type="text"
            value={followUpInput}
            onChange={(e) => setFollowUpInput(e.target.value)}
            placeholder={t('chat_followup')}
            disabled={chatLoading || isLoading}
            className="flex-1 rounded-lg border border-line bg-bg-card px-4 py-3 text-sm text-text-primary placeholder:text-text-muted focus:border-gold focus:outline-none disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={chatLoading || isLoading || !followUpInput.trim()}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-gold text-bg-primary transition-colors hover:bg-gold-light disabled:opacity-40"
            aria-label="Send message"
          >
            {chatLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>
        </form>
        <p className="mx-auto mt-2 max-w-2xl text-center text-[10px] text-text-muted">
          {t('chat_powered_by')}
        </p>
      </div>
    </section>
  );
}
