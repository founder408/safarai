const TOOLS = [
  {
    name: 'AlemLLM',
    href: 'https://alem.ai',
    description: 'AlemLLM — til modellari',
  },
  {
    name: 'RAGFlow',
    href: 'https://ragflow.io',
    description: 'RAGFlow — bilim bazasi',
  },
  {
    name: 'Langflow',
    href: 'https://www.langflow.org',
    description: 'Langflow — AI oqimlari',
  },
];

export default function AlemPlusBadge() {
  return (
    <div className="mt-4 flex flex-col items-center gap-3 border-t border-white/10 pt-4">
      <p className="text-xs font-medium uppercase tracking-wider text-white/40">
        Powered by AlemPlus
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {TOOLS.map((tool) => (
          <a
            key={tool.name}
            href={tool.href}
            target="_blank"
            rel="noopener noreferrer"
            title={tool.description}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/80 transition hover:border-[#10B981]/50 hover:bg-[#10B981]/10 hover:text-white"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" aria-hidden />
            {tool.name}
          </a>
        ))}
      </div>
    </div>
  );
}
