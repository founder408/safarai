import { motion } from 'framer-motion';
import { Landmark } from 'lucide-react';

export default function CityCard({ city, country, flag, description, tags = [], bgColor = 'from-purple-950/50' }) {
  return (
    <motion.article
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="overflow-hidden rounded-md border border-line bg-bg-card transition-colors duration-250 ease-out hover:border-line-hover"
    >
      <div
        className={`flex aspect-[16/7] items-center justify-center bg-gradient-to-b ${bgColor} to-transparent`}
      >
        <Landmark className="h-10 w-10 text-text-primary/15" strokeWidth={1} />
      </div>
      <div className="p-4">
        <p className="text-xs text-text-secondary">
          {flag} {country}
        </p>
        <h3 className="mt-1 text-base font-medium tracking-heading text-text-primary">{city}</h3>
        {description && (
          <p className="mt-2 line-clamp-2 text-sm text-text-secondary">{description}</p>
        )}
        {tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <span
                key={tag}
                className="rounded-sm bg-gold-muted px-2 py-0.5 text-xs text-gold"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </motion.article>
  );
}
