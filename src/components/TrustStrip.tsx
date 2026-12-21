import React from 'react';
import { CalendarDays, MapPin, Moon, Sunrise } from 'lucide-react';
import { motion } from 'motion/react';
import { useCms } from '../context/CmsContext';

const ICONS = [Sunrise, Moon, CalendarDays, MapPin];

export const TrustStrip: React.FC = () => {
  const { config } = useCms();

  return (
    <section
      aria-label="Gym timings and location highlights"
      className="bg-surfacealt border-y border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          {config.highlights.map((item, idx) => {
            const Icon = ICONS[idx % ICONS.length];
            return (
              <motion.div
                key={`${item.value}-${idx}`}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.35,
                  delay: idx * 0.05,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="bg-charcoal border border-white/10 hover:border-gold/60 rounded-sm px-5 py-5 flex items-center gap-4 transition-colors duration-150"
              >
                <div className="w-12 h-12 rounded-sm bg-crimson/15 border border-crimson/50 flex items-center justify-center shrink-0">
                  <Icon className="w-6 h-6 text-gold" />
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-gold tracking-wide uppercase tabular-nums leading-none">
                    {item.value}
                  </p>
                  <p className="text-xs sm:text-sm text-inkmuted font-medium mt-1.5">
                    {item.label}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
