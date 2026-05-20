import { useCallback, useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import { usePDFExport } from '../hooks/usePDFExport.js';
import { useLang } from '../i18n/LanguageContext.jsx';

export default function PDFExport({ plan, cityName, messages = [] }) {
  const { t } = useLang();
  const { exportItineraryPDF, buildItineraryHtml } = usePDFExport();
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState(null);

  const hasContent = plan || messages.some((m) => m.role === 'assistant' && m.content);

  const handleExport = useCallback(async () => {
    if (!hasContent) return;
    setExporting(true);
    setError(null);
    try {
      await exportItineraryPDF({ plan, cityName, messages });
    } catch (err) {
      setError(err.message || t('error_pdf'));
    } finally {
      setExporting(false);
    }
  }, [exportItineraryPDF, plan, cityName, messages, hasContent, t]);

  if (!hasContent) return null;

  return (
    <>
      <div
        id="itinerary-content"
        className="pointer-events-none fixed left-[-9999px] top-0 w-[794px] p-10"
        style={{ backgroundColor: '#080E1A', color: '#F5F0E8' }}
        dangerouslySetInnerHTML={{ __html: buildItineraryHtml({ plan, cityName, messages }) }}
        aria-hidden
      />

      <div className="mx-auto flex max-w-2xl flex-col items-start gap-2">
        <button
          type="button"
          onClick={handleExport}
          disabled={exporting}
          className="btn-gold px-4 py-2 text-sm transition-all duration-300 disabled:opacity-50"
        >
          {exporting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" strokeWidth={1.5} />
          )}
          {t('plan_export')}
        </button>
        {error && <p className="text-xs text-red-400">{error}</p>}
      </div>
    </>
  );
}
