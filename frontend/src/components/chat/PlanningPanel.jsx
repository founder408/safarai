import { Link } from 'react-router-dom';
import { ArrowLeft, Sparkles, Loader2, Minus, Plus, Check, ChevronDown } from 'lucide-react';
import {
  CITIES,
  MORE_CITIES,
  DURATIONS,
  BUDGETS,
  INTERESTS,
} from './constants.js';
import { useLang } from '../../i18n/LanguageContext.jsx';
import { BUDGET_I18N, INTEREST_I18N, QUICK_PROMPT_KEYS, COUNTRY_I18N } from '../../i18n/translations.js';

export default function PlanningPanel({
  formRef,
  formData,
  setFormData,
  isLoading,
  showMoreCities,
  setShowMoreCities,
  isCustomDays,
  setIsCustomDays,
  onSubmit,
  onQuickPrompt,
}) {
  const { t } = useLang();

  function toggleInterest(id) {
    setFormData((prev) => ({
      ...prev,
      interests: prev.interests.includes(id)
        ? prev.interests.filter((i) => i !== id)
        : [...prev.interests, id],
    }));
  }

  function selectDuration(d) {
    setIsCustomDays(false);
    setFormData((prev) => ({ ...prev, days: d }));
  }

  function selectCustomDays() {
    setIsCustomDays(true);
  }

  const visibleCities = showMoreCities ? [...CITIES, ...MORE_CITIES] : CITIES.slice(0, 4);

  return (
    <aside className="flex h-full max-h-[42vh] w-full shrink-0 flex-col border-b border-line bg-bg-secondary lg:max-h-none lg:w-[420px] lg:border-b-0 lg:border-r">
      <form
        ref={formRef}
        onSubmit={onSubmit}
        className="flex flex-1 flex-col overflow-y-auto"
      >
        <div className="sticky top-0 z-10 bg-bg-secondary px-5 pb-4 pt-5">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="flex h-8 w-8 items-center justify-center rounded-md border border-line text-text-secondary transition-colors hover:border-line-hover hover:text-text-primary"
              aria-label="Back to home"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
            </Link>
            <h1 className="text-base font-medium tracking-heading text-text-primary">
              {t('form_title')}
            </h1>
          </div>
          <div className="mt-4 h-px bg-line" />
        </div>

        <div className="flex-1 space-y-6 px-5 pb-5">
          {/* Destination */}
          <fieldset>
            <legend className="label-upper mb-3 block">{t('form_where')}</legend>
            <div className="grid grid-cols-2 gap-2">
              {visibleCities.map((city) => (
                <button
                  key={city.id}
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, city: city.id }))}
                  className={`rounded-md border px-3 py-3 text-left transition-all ${
                    formData.city === city.id
                      ? 'border-gold bg-gold-muted'
                      : 'border-line bg-bg-card hover:border-line-hover'
                  }`}
                >
                  <span className="text-base">{city.flag}</span>
                  <p
                    className={`mt-1 text-sm font-medium ${
                      formData.city === city.id ? 'text-gold' : 'text-text-primary'
                    }`}
                  >
                    {city.name}
                  </p>
                  <p className="text-xs text-text-secondary">
                    {t(COUNTRY_I18N[city.country] || city.country)}
                  </p>
                </button>
              ))}
            </div>
            {!showMoreCities && (
              <button
                type="button"
                onClick={() => setShowMoreCities(true)}
                className="mt-2 flex w-full items-center justify-center gap-1 rounded-md border border-line py-2 text-xs text-text-secondary transition-colors hover:border-line-hover hover:text-text-primary"
              >
                {t('city_more')}
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
            )}
          </fieldset>

          {/* Duration */}
          <fieldset>
            <legend className="label-upper mb-3 block">{t('form_duration')}</legend>
            <div className="flex flex-wrap gap-2">
              {DURATIONS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => selectDuration(d)}
                  className={`rounded-full px-4 py-1.5 text-sm transition-all ${
                    !isCustomDays && formData.days === d
                      ? 'bg-gold text-bg-primary'
                      : 'border border-line bg-bg-card text-text-secondary hover:border-line-hover'
                  }`}
                >
                  {d}d
                </button>
              ))}
              <button
                type="button"
                onClick={selectCustomDays}
                className={`rounded-full px-4 py-1.5 text-sm transition-all ${
                  isCustomDays
                    ? 'bg-gold text-bg-primary'
                    : 'border border-line bg-bg-card text-text-secondary hover:border-line-hover'
                }`}
              >
                {t('custom')}
              </button>
            </div>
            {isCustomDays && (
              <input
                type="number"
                min={1}
                max={30}
                value={formData.days}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    days: Math.min(30, Math.max(1, Number(e.target.value) || 1)),
                  }))
                }
                className="mt-2 w-full rounded-md border border-line bg-bg-card px-3 py-2 text-sm text-text-primary focus:border-gold focus:outline-none"
              />
            )}
          </fieldset>

          {/* Budget */}
          <fieldset>
            <legend className="label-upper mb-3 block">{t('form_budget')}</legend>
            <div className="space-y-2">
              {BUDGETS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, budget: b.id }))}
                  className={`flex w-full items-center justify-between rounded-md border px-4 py-3 text-left transition-all ${
                    formData.budget === b.id
                      ? 'border-gold bg-gold-muted'
                      : 'border-line bg-bg-card hover:border-line-hover'
                  }`}
                >
                  <div>
                    <p
                      className={`text-sm font-medium ${
                        formData.budget === b.id ? 'text-gold' : 'text-text-primary'
                      }`}
                    >
                      {t(BUDGET_I18N[b.id])}
                    </p>
                    <p className="text-xs text-text-secondary">{b.range}</p>
                  </div>
                  {formData.budget === b.id && (
                    <Check className="h-4 w-4 text-gold" strokeWidth={2} />
                  )}
                </button>
              ))}
            </div>
          </fieldset>

          {/* Travelers */}
          <fieldset>
            <legend className="label-upper mb-3 block">{t('form_travelers')}</legend>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    travelers: Math.max(1, prev.travelers - 1),
                  }))
                }
                className="flex h-9 w-9 items-center justify-center rounded-md border border-line bg-bg-card text-text-primary transition-colors hover:border-line-hover"
                aria-label="Decrease travelers"
              >
                <Minus className="h-4 w-4" strokeWidth={1.5} />
              </button>
              <span className="min-w-[2rem] text-center text-xl font-medium text-text-primary">
                {formData.travelers}
              </span>
              <button
                type="button"
                onClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    travelers: Math.min(20, prev.travelers + 1),
                  }))
                }
                className="flex h-9 w-9 items-center justify-center rounded-md border border-line bg-bg-card text-text-primary transition-colors hover:border-line-hover"
                aria-label="Increase travelers"
              >
                <Plus className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          </fieldset>

          {/* Interests */}
          <fieldset>
            <legend className="label-upper mb-3 block">{t('form_interests')}</legend>
            <div className="flex flex-wrap gap-2">
              {INTERESTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleInterest(item.id)}
                  className={`rounded-full px-3 py-1.5 text-xs transition-all ${
                    formData.interests.includes(item.id)
                      ? 'bg-gold text-bg-primary'
                      : 'border border-line bg-bg-card text-text-secondary hover:border-line-hover'
                  }`}
                >
                  {t(INTEREST_I18N[item.id] || item.id)}
                </button>
              ))}
            </div>
          </fieldset>

          {/* Generate */}
          <button
            type="submit"
            disabled={isLoading}
            className="btn-gold w-full py-3.5 disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {t('form_loading')}
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                {t('form_btn')}
              </>
            )}
          </button>

          <div className="relative py-2">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-line" />
            </div>
            <p className="relative mx-auto w-fit bg-bg-secondary px-3 text-xs text-text-muted">
              {t('form_or_ask')}
            </p>
          </div>

          <div className="space-y-2">
            {QUICK_PROMPT_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => onQuickPrompt(t(key))}
                disabled={isLoading}
                className="block w-full rounded-md px-1 py-1 text-left text-xs text-text-muted transition-colors hover:text-text-secondary disabled:opacity-50"
              >
                &ldquo;{t(key)}&rdquo;
              </button>
            ))}
          </div>
        </div>
      </form>
    </aside>
  );
}
