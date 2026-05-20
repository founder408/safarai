import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Loader2, MapPin, MessageCircle, Download } from 'lucide-react';
import PlanCard from '../components/PlanCard.jsx';
import ChatBox from '../components/ChatBox.jsx';
import { exportPDF } from '../services/api.js';

export default function PlanDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [plan, setPlan] = useState(null);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem(`plan_${id}`);
    if (stored) {
      try {
        setPlan(JSON.parse(stored));
        return;
      } catch {
        /* fall through */
      }
    }
    navigate('/', { replace: true });
  }, [id, navigate]);

  async function handleExportPdf() {
    if (!plan) return;
    setExporting(true);
    try {
      await exportPDF(plan);
    } catch (err) {
      console.error(err);
      alert('PDF yuklab olishda xatolik');
    } finally {
      setExporting(false);
    }
  }

  if (!plan) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-primary">
            <MapPin className="h-7 w-7 text-accent" />
            {plan.city} — {plan.days} kun
          </h1>
          <p className="mt-1 text-slate-600">
            Byudjet: {plan.budget} · ${plan.estimated_total_cost_usd ?? '—'} USD
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportPdf}
            disabled={exporting}
            className="btn-primary"
          >
            {exporting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            PDF yuklab olish
          </button>
          <Link to="/chat" className="btn-secondary">
            <MessageCircle className="h-4 w-4" />
            Yordamchi chat
          </Link>
        </div>
      </header>

      <PlanCard plan={plan} onExport={handleExportPdf} />

      <section className="mt-10">
        <h2 className="mb-4 text-lg font-semibold text-primary">Reja haqida savol bering</h2>
        <ChatBox planId={id} />
      </section>
    </div>
  );
}
