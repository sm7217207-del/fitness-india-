import React from 'react';
import { ArrowRight, Phone } from 'lucide-react';
import { useCms } from '../context/CmsContext';

interface CtaBannerProps {
  onJoinClick: () => void;
  onContactClick: () => void;
}

export const CtaBanner: React.FC<CtaBannerProps> = ({
  onJoinClick,
  onContactClick,
}) => {
  const { config } = useCms();
  const { ctaBanner } = config;

  return (
    <section className="relative py-20 lg:py-24 overflow-hidden bg-gradient-to-r from-obsidian via-crimson/35 to-obsidian border-y border-crimson/40">
      <div
        className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.06)_0%,rgba(0,0,0,0.65)_75%)] pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <p className="text-xs font-semibold tracking-[0.22em] text-gold uppercase mb-3">
          {ctaBanner.kicker}
        </p>
        <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-tight text-ink text-balance mb-5">
          {ctaBanner.headingMain}{' '}
          <span className="text-gold">{ctaBanner.headingHighlight}</span>
        </h2>
        <p className="text-base sm:text-lg text-inkmuted max-w-2xl mx-auto leading-relaxed mb-9">
          {ctaBanner.description}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={onJoinClick}
            className="inline-flex items-center gap-3 bg-gold hover:brightness-110 text-obsidian font-display font-bold tracking-wider uppercase text-sm sm:text-base px-8 py-4 rounded-sm transition-all duration-150 hover:-translate-y-0.5 whitespace-nowrap cursor-pointer shadow-lg"
          >
            <span>{ctaBanner.primaryBtnLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onContactClick}
            className="inline-flex items-center gap-2.5 bg-obsidian/80 hover:bg-charcoal text-ink border border-white/25 hover:border-gold font-display font-semibold tracking-wider uppercase text-sm sm:text-base px-8 py-4 rounded-sm transition-colors whitespace-nowrap cursor-pointer"
          >
            <Phone className="w-4 h-4 text-gold" />
            <span>{ctaBanner.secondaryBtnLabel}</span>
          </button>
        </div>
      </div>
    </section>
  );
};
