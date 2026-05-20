const SECTIONS = [
  { id: 'section-stats', label: 'Statistika' },
  { id: 'section-itinerary', label: 'Marshrut' },
  { id: 'section-hotels', label: 'Mehmonxona' },
  { id: 'section-restaurants', label: 'Restoran' },
  { id: 'section-tips', label: 'Maslahat' },
  { id: 'section-transport', label: 'Transport' },
];

export default function PlanSectionNav({ hasTransport }) {
  const items = hasTransport ? SECTIONS : SECTIONS.filter((s) => s.id !== 'section-transport');

  function scrollTo(id) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <nav
      aria-label="Reja bo'limlari"
      className="sticky top-16 z-30 -mx-4 mb-6 flex gap-2 overflow-x-auto border-b border-slate-200/80 bg-slate-50/95 px-4 py-3 backdrop-blur-sm sm:-mx-6 sm:px-6"
    >
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => scrollTo(item.id)}
          className="shrink-0 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-[#10B981] hover:text-[#10B981]"
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}
