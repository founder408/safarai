import { Link } from 'react-router-dom';
import { Send, Compass, Loader2, MapPin } from 'lucide-react';
import ErrorCard from './ErrorCard.jsx';
import MessageBubble from './MessageBubble.jsx';
import TypingIndicator from './TypingIndicator.jsx';
import QuickChangeChips from './QuickChangeChips.jsx';
import PDFExport from './PDFExport.jsx';
import { getCityDisplayName, CITIES, MORE_CITIES } from './chat/constants.js';

function CityChip({ cityId }) {
  const cityName = getCityDisplayName(cityId);
  const cityMeta =
    CITIES.find((c) => c.id === cityId) || MORE_CITIES.find((c) => c.id === cityId);

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold-muted px-3 py-1 text-xs font-medium text-gold transition-all duration-300">
      <MapPin className="h-3 w-3" strokeWidth={2} />
      {cityMeta?.flag && <span>{cityMeta.flag}</span>}
      📍 {cityName}
    </span>
  );
}

export default function ChatInterface({
  cityId,
  formData,
  messages,
  isLoading,
  loadingText,
  chatLoading,
  error,
  isDemoSession,
  input,
  setInput,
  currentPlan,
  bottomRef,
  showQuickChanges,
  onSend,
  onQuickChange,
  onViewPlan,
  onRetry,
  t,
}) {
  const cityName = getCityDisplayName(cityId);
  const hasAssistantReply = messages.some((m) => m.role === 'assistant' && !m.isError);

  return (
    <section className="flex min-h-0 min-w-0 flex-1 flex-col bg-bg-primary">
      {/* Header + city context chip */}
      <div className="shrink-0 border-b border-[#1E2D4A] px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 font-sans text-xs text-text-muted">
              <Link to="/" className="transition-all duration-300 hover:text-text-secondary">
                SafarAI
              </Link>
              <span>/</span>
              <span className="text-text-secondary">{t('chat_planning')}</span>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {cityId && <CityChip cityId={cityId} />}
              {formData && (
                <span className="font-sans text-xs text-text-muted">
                  {formData.days}d · {formData.budget} · {formData.travelers} {t('form_travelers').toLowerCase()}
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

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
        {messages.length === 0 && !isLoading && !error && (
          <div className="flex h-full min-h-[280px] flex-col items-center justify-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gold-muted">
              <Compass className="h-7 w-7 text-gold" strokeWidth={1.5} />
            </div>
            <h2 className="font-display mt-5 text-base font-medium text-text-secondary">
              {t('chat_empty')}
            </h2>
            <p className="mt-2 max-w-sm font-sans text-sm text-text-muted">{t('chat_empty_sub')}</p>
          </div>
        )}

        {error && !isLoading && (
          <ErrorCard
            variant="dark"
            title={t('chat_error_title')}
            message={error}
            onRetry={onRetry}
            retryLabel={t('error_retry')}
            className="mb-4"
          />
        )}

        <div className="mx-auto max-w-2xl space-y-4">
          {messages.map((msg, i) => (
            <MessageBubble
              key={i}
              message={msg}
              onViewPlan={msg.plan ? () => onViewPlan(msg.plan) : undefined}
              viewPlanLabel={t('chat_view_plan')}
            />
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="rounded-2xl rounded-tl-sm border border-[#1E2D4A] bg-[#111827] px-5 py-4 transition-all duration-300">
                <p className="mb-1 text-label font-medium uppercase tracking-label text-gold">
                  SafarAI
                </p>
                <div className="flex items-center gap-3">
                  <Loader2 className="h-4 w-4 animate-spin text-gold" />
                  <span key={loadingText} className="loading-message-fade font-sans text-sm text-text-secondary">
                    {loadingText}
                  </span>
                </div>
              </div>
            </div>
          )}

          {chatLoading && !isLoading && (
            <div className="flex justify-start">
              <div className="rounded-2xl rounded-tl-sm border border-[#1E2D4A] bg-[#111827] px-5 py-4">
                <p className="mb-2 text-label font-medium uppercase tracking-label text-gold">
                  SafarAI
                </p>
                <TypingIndicator />
              </div>
            </div>
          )}

          {hasAssistantReply && (
            <div className="pt-2">
              <PDFExport plan={currentPlan} cityName={cityName} messages={messages} />
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input + quick change chips */}
      <div className="shrink-0 border-t border-[#1E2D4A] bg-bg-secondary px-4 py-4 sm:px-6">
        {showQuickChanges && (
          <div className="mb-3">
            <QuickChangeChips onSelect={onQuickChange} disabled={chatLoading || isLoading} />
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSend();
          }}
          className="mx-auto flex max-w-2xl gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t('chat_followup')}
            disabled={chatLoading || isLoading}
            className="flex-1 rounded-lg border border-[#1E2D4A] bg-bg-card px-4 py-3 font-sans text-sm text-text-primary placeholder:text-text-muted transition-all duration-300 focus:border-gold focus:outline-none disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={chatLoading || isLoading || !input.trim()}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-gold text-bg-primary transition-all duration-300 hover:bg-gold-light disabled:opacity-40"
            aria-label="Send message"
          >
            {chatLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>
        </form>
        <p className="mx-auto mt-2 max-w-2xl text-center font-sans text-[10px] text-text-muted">
          {t('chat_powered_by')}
        </p>
      </div>
    </section>
  );
}
