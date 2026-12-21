import React from 'react';
import { CalendarDays, Clock, Dumbbell, MapPin } from 'lucide-react';
import { motion } from 'motion/react';
import { useCms } from '../context/CmsContext';

const ICONS = [Clock, CalendarDays, Dumbbell, MapPin];

export const WhyChooseSection: React.FC = () => {
  const { config } = useCms();
  const { whyChoose } = config;

  return (
    <section className="py-20 lg:py-24 bg-obsidian border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-xs font-semibold tracking-[0.22em] text-crimson uppercase mb-3">
            {whyChoose.kicker}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-tight text-ink text-balance">
            {whyChoose.headingMain}{' '}
            <span className="text-gold">{whyChoose.headingHighlight}</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {whyChoose.items.map((item, idx) => {
            const Icon = ICONS[idx % ICONS.length];
            return (
              <motion.div
                key={`${item.number}-${idx}`}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.4,
                  delay: idx * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="p-6 sm:p-7 bg-charcoal border border-white/10 hover:border-gold/60 rounded-sm transition-all duration-200 hover:-translate-y-1 flex flex-col"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="w-12 h-12 rounded-sm bg-crimson/15 border border-crimson/50 flex items-center justify-center">
                    <Icon className="w-6 h-6 text-gold" />
                  </div>
                  <span className="font-display text-xl font-bold text-inkmuted/60 tabular-nums">
                    {item.number}
                  </span>
                </div>

                <h3 className="font-display text-xl font-bold uppercase tracking-wide text-ink mb-3">
                  {item.title}
                </h3>
                <p className="text-sm text-inkmuted leading-relaxed">
                  {item.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
