import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Landmark, Building2, Castle, Mountain } from 'lucide-react';

const ICONS = {
  samarkand: Landmark,
  bukhara: Building2,
  khiva: Castle,
  almaty: Mountain,
};

export default function DestinationCard({ destination, index }) {
  const Icon = ICONS[destination.slug];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      <Link
        to={`/chat?city=${encodeURIComponent(destination.chatCity)}`}
        className="group block overflow-hidden rounded-lg border border-line bg-bg-card transition-all duration-300 hover:-translate-y-1 hover:border-line-hover"
      >
        <div
          className={`flex aspect-[4/3] items-center justify-center ${destination.tint}`}
        >
          <Icon className="h-12 w-12 text-text-primary/20" strokeWidth={1} />
        </div>

        <div className="p-5">
          <p className="text-xs text-text-secondary">
            {destination.flag} {destination.country}
          </p>
          <h3 className="mt-1 text-lg font-medium tracking-heading text-text-primary">
            {destination.name}
          </h3>
          <p className="mt-2 line-clamp-2 text-sm text-text-secondary">
            {destination.description}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {destination.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-sm bg-gold-muted px-2 py-0.5 text-xs text-gold"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
