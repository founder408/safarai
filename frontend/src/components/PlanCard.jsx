import { MapPin, Wallet, Download } from 'lucide-react';
import DayCard from './DayCard.jsx';
import TipsCard from './TipsCard.jsx';

export default function PlanCard({ plan, onExportPdf }) {
  if (!plan) return null;

  const city = plan.city || plan.destination || 'Travel Plan';
  const itinerary = plan.itinerary || plan.days || [];

  return (
    <div className="space-y-8">
      <header className="card border-0 bg-primary text-white">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-wide text-white/70">
              Sayohat rejangiz
            </p>
            <h2 className="mt-1 flex items-center gap-2 text-2xl font-bold sm:text-3xl">
              <MapPin className="h-7 w-7" />
              {city}
            </h2>
            <p className="mt-2 text-sm text-white/80">
              {plan.days} kun · Byudjet: {plan.budget}
            </p>
          </div>
          {onExportPdf && (
            <button
              type="button"
              onClick={onExportPdf}
              className="btn-secondary !border-white/30 !bg-white/10 !text-white hover:!bg-white/20 shrink-0"
            >
              <Download className="h-4 w-4" />
              PDF
            </button>
          )}
        </div>

        {plan.estimated_total_cost_usd != null && (
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-sm">
            <Wallet className="h-4 w-4" />
            ${plan.estimated_total_cost_usd} USD
          </span>
        )}
      </header>

      {itinerary.length > 0 && (
        <section>
          <h3 className="mb-4 text-xl font-semibold text-primary">Kunlik marshrut</h3>
          <div className="grid gap-4 md:grid-cols-2">
            {itinerary.map((day) => (
              <DayCard key={day.day} day={day} />
            ))}
          </div>
        </section>
      )}

      <TipsCard tips={plan.general_tips} />

      {plan.transport_tips && (
        <section className="card border-amber-200 bg-amber-50">
          <h3 className="font-semibold text-amber-900">Transport</h3>
          <p className="mt-2 text-sm text-amber-800">{plan.transport_tips}</p>
        </section>
      )}
    </div>
  );
}
