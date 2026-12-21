import React from 'react';
import { ArrowRight, Dumbbell } from 'lucide-react';
import { motion } from 'motion/react';
import { useCms } from '../context/CmsContext';
import { getSafeMediaUrl } from '../utils/safeUrl';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  onJoinClick: () => void;
  onExploreCourses: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onJoinClick,
  onExploreCourses,
}) => {
  const { config } = useCms();
  const { hero } = config;
  const heroImageUrl = getSafeMediaUrl(hero.image);

  return (
    <section
      id="home"
      className="relative min-h-[88vh] lg:min-h-screen flex items-center pt-32 sm:pt-36 pb-16 lg:pt-40 lg:pb-20 overflow-hidden bg-obsidian"
    >
      {/* Subtle Atmospheric Brand Glow */}
      <div className="absolute inset-0 z-0 pointer-events-none" aria-hidden="true">
        <div className="absolute -top-24 -left-24 w-[480px] h-[480px] rounded-full bg-crimson/14 blur-[140px]" />
        <div className="absolute bottom-0 right-1/4 w-[520px] h-[420px] rounded-full bg-crimson/18 blur-[150px]" />
      </div>

      {/* Main Two-Column Hero Container */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Side: Heading, Copy & Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col justify-center"
          >
            <p className="text-xs sm:text-sm font-semibold tracking-[0.22em] text-gold uppercase mb-4">
              {hero.kicker}
            </p>

            <h1 className="font-display font-bold uppercase tracking-tight leading-[0.98] text-ink text-[clamp(2.85rem,5.6vw,5rem)] text-balance mb-6">
              {hero.headingLine1} <br className="hidden sm:inline" />
              <span className="text-gold">{hero.headingHighlight}</span>
            </h1>

            <p className="text-base sm:text-lg text-inkmuted leading-relaxed max-w-xl mb-8">
              {hero.description}
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onJoinClick}
                className="inline-flex items-center gap-2.5 bg-gold hover:brightness-110 text-obsidian font-display font-bold tracking-wider uppercase text-sm sm:text-base px-7 py-3.5 rounded-sm transition-all duration-150 hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-2"
              >
                <span>{hero.primaryCtaLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onExploreCourses}
                className="inline-flex items-center gap-2.5 bg-charcoal hover:brightness-125 text-ink border border-crimson/70 hover:border-gold font-display font-semibold tracking-wider uppercase text-sm sm:text-base px-7 py-3.5 rounded-sm transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-gold focus-visible:outline-offset-2"
              >
                <span>{hero.secondaryCtaLabel}</span>
              </button>
            </div>
          </motion.div>

          {/* Right Side: Large Muscular Athlete Gym Photograph */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex items-stretch"
          >
            <div className="relative w-full min-h-[360px] sm:min-h-[440px] lg:min-h-[520px] rounded-sm overflow-hidden border border-crimson/50 bg-charcoal shadow-[0_24px_60px_rgba(0,0,0,0.85)]">
              <ResilientImage
                src={heroImageUrl}
                alt={hero.imageAlt}
                loading="eager"
                className="w-full h-full lg:h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-transparent to-crimson/20" />

              {/* Framed Architectural Banner */}
              <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6 border-t border-white/10 bg-obsidian/85 backdrop-blur-sm flex items-center justify-between gap-4">
                <div>
                  <p className="font-display text-base sm:text-lg font-bold tracking-[0.16em] text-gold uppercase">
                    {hero.frameCaption}
                  </p>
                  <p className="text-xs text-inkmuted mt-0.5">
                    {hero.frameSubcaption}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-sm bg-crimson/20 border border-crimson/60 flex items-center justify-center shrink-0">
                  <Dumbbell className="w-5 h-5 text-gold" />
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
