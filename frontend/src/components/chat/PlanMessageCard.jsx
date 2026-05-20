import { ArrowRight, Hotel, Info } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const SLOTS = ['morning', 'afternoon', 'evening'];

export default function PlanMessageCard({ plan, onViewPlan }) {
  if (!plan) return null;

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-medium text-text-primary">
          Your {plan.city} itinerary is ready
        </p>
        {plan.estimated_total_cost_usd != null && (
          <p className="mt-1 text-xs text-text-secondary">
            Estimated total: ${plan.estimated_total_cost_usd} USD · {plan.days} days
          </p>
        )}
      </div>

      {plan.itinerary?.map((day) => (
        <div key={day.day} className="space-y-2">
          <h4 className="text-sm font-medium text-gold">
            Day {day.day}
            {day.title ? ` — ${day.title}` : ''}
          </h4>

          <div className="space-y-2">
            {SLOTS.map((slot) => {
              const activity = day[slot];
              if (!activity?.activity) return null;
              return (
                <div
                  key={slot}
                  className="flex gap-3 border-b border-line pb-2 last:border-0"
                >
                  <span className="w-24 shrink-0 text-xs text-text-muted">{activity.time}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-text-primary">{activity.activity}</p>
                    {activity.description && (
                      <p className="mt-0.5 text-xs text-text-secondary line-clamp-2">
                        {activity.description}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-text-muted">
                      {[activity.duration, activity.price_usd != null && `$${activity.price_usd}`]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {day.hotel?.name && (
            <div className="rounded-md border border-line bg-bg-secondary p-3">
              <div className="mb-1 flex items-center gap-1.5">
                <Hotel className="h-3.5 w-3.5 text-gold" strokeWidth={1.5} />
                <span className="text-label font-medium uppercase tracking-label text-gold">
                  Hotel
                </span>
              </div>
              <p className="text-sm text-text-primary">{day.hotel.name}</p>
              <p className="mt-0.5 text-xs text-text-secondary">
                {[
                  day.hotel.rating && `${day.hotel.rating}★`,
                  day.hotel.price_usd_per_night != null &&
                    `$${day.hotel.price_usd_per_night}/night`,
                  day.hotel.distance_to_center,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
          )}
        </div>
      ))}

      {plan.general_tips?.length > 0 && (
        <div className="rounded-md border border-line bg-gold-muted p-4">
          <div className="mb-2 flex items-center gap-1.5">
            <Info className="h-3.5 w-3.5 text-gold" strokeWidth={1.5} />
            <span className="text-label font-medium uppercase tracking-label text-gold">
              Cultural Tips
            </span>
          </div>
          <ul className="space-y-1.5">
            {plan.general_tips.slice(0, 3).map((tip, i) => (
              <li key={i} className="text-xs text-text-secondary">
                · {tip}
              </li>
            ))}
          </ul>
        </div>
      )}

      {plan.summary && (
        <div className="prose prose-sm prose-invert max-w-none text-text-secondary">
          <ReactMarkdown>{plan.summary}</ReactMarkdown>
        </div>
      )}

      {onViewPlan && (
        <button
          type="button"
          onClick={onViewPlan}
          className="btn-gold w-full py-2.5 text-sm"
        >
          View Full Itinerary
          <ArrowRight className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
