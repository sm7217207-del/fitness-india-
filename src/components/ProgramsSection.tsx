import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useCms } from '../context/CmsContext';
import type { EditableServiceItem } from '../types/cms';
import { getSafeMediaUrl } from '../utils/safeUrl';
import { ResilientImage } from './ResilientImage';

interface ProgramsSectionProps {
  onSelectProgram: (programTitle: string) => void;
}

export const ProgramsSection: React.FC<ProgramsSectionProps> = ({
  onSelectProgram,
}) => {
  const { config } = useCms();
  const { services, contact } = config;
  const [activeProgram, setActiveProgram] =
    useState<EditableServiceItem | null>(null);

  useEffect(() => {
    if (!activeProgram) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveProgram(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeProgram]);

  return (
    <section
      id="services"
      className="py-20 lg:py-28 bg-surfacealt border-t border-white/5"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 lg:mb-16">
          <div>
            <p className="text-xs font-semibold tracking-[0.22em] text-gold uppercase mb-3">
              {services.kicker}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-tight text-ink text-balance">
              {services.headingMain}{' '}
              <span className="text-crimson">{services.headingHighlight}</span>
            </h2>
          </div>
          <p className="text-sm sm:text-base text-inkmuted/80 max-w-md leading-relaxed">
            {services.subtitle}
          </p>
        </div>

        {/* Service Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {services.items.map((program, idx) => (
            <motion.article
              key={program.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.4,
                delay: idx * 0.05,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="group bg-charcoal border border-crimson/50 hover:border-gold rounded-sm overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-1 shadow-xl"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-surfacealt">
                <ResilientImage
                  src={getSafeMediaUrl(program.image)}
                  alt={program.imageAlt}
                  fallbackLabel={program.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-transparent to-black/25" />
                <span className="absolute top-4 left-4 font-display text-sm font-bold tracking-widest text-gold bg-obsidian/90 px-2.5 py-1 border border-crimson/50 tabular-nums">
                  {program.indexLabel}
                </span>
              </div>

              <div className="p-6 sm:p-7 flex flex-col flex-1">
                <h3 className="font-display text-2xl font-bold uppercase tracking-wide text-ink group-hover:text-gold transition-colors mb-2.5">
                  {program.title}
                </h3>
                <p className="text-sm text-inkmuted leading-relaxed flex-1 mb-6">
                  {program.shortDescription}
                </p>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => setActiveProgram(program)}
                    className="inline-flex items-center gap-2 text-xs sm:text-sm font-display font-bold tracking-wider uppercase text-gold hover:text-ink transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>Explore More</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectProgram(program.title)}
                    className="text-xs font-medium text-inkmuted/80 hover:text-gold underline underline-offset-4 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Enquire
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Service Details Modal */}
      {activeProgram && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="program-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={() => setActiveProgram(null)}
        >
          <div
            className="relative w-full max-w-2xl bg-charcoal border border-white/15 rounded-sm overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveProgram(null)}
              aria-label="Close service details"
              className="absolute top-4 right-4 z-10 w-10 h-10 bg-obsidian/85 hover:bg-crimson text-ink border border-white/15 rounded-sm flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="aspect-[16/9] bg-surfacealt relative">
              <ResilientImage
                src={getSafeMediaUrl(activeProgram.image)}
                alt={activeProgram.imageAlt}
                fallbackLabel={activeProgram.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/30 to-transparent" />
              <div className="absolute bottom-4 left-6">
                <p className="text-xs font-semibold tracking-[0.2em] text-gold uppercase">
                  {activeProgram.indexLabel}. Royal Fitness Service
                </p>
                <h3
                  id="program-modal-title"
                  className="font-display text-3xl font-bold uppercase text-ink mt-1"
                >
                  {activeProgram.title}
                </h3>
              </div>
            </div>

            <div className="p-6 sm:p-8">
              <p className="text-inkmuted text-sm sm:text-base leading-relaxed mb-6">
                {activeProgram.focusSummary}
              </p>

              <ul className="space-y-2.5 mb-8">
                {activeProgram.highlights.map((point, idx) => (
                  <li
                    key={`${point}-${idx}`}
                    className="flex items-start gap-3 text-sm text-inkmuted"
                  >
                    <CheckCircle2 className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-white/10">
                <span className="text-xs text-inkmuted/80">
                  {contact.availability} · {contact.openingTime} –{' '}
                  {contact.closingTime} · {contact.locationShort}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const selected = activeProgram.title;
                    setActiveProgram(null);
                    onSelectProgram(selected);
                  }}
                  className="inline-flex items-center gap-2 bg-gold hover:brightness-110 text-obsidian font-display font-bold tracking-wider uppercase text-sm px-6 py-3 rounded-sm transition-all cursor-pointer"
                >
                  <span>Enquire About {activeProgram.title}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
