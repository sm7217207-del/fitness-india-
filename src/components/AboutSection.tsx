import React from 'react';
import {
  ArrowRight,
  CalendarCheck,
  Clock,
  Compass,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useCms } from '../context/CmsContext';
import { getSafeMediaUrl } from '../utils/safeUrl';
import { ResilientImage } from './ResilientImage';

interface AboutSectionProps {
  onExploreServices: () => void;
}

const HIGHLIGHT_ICONS = [Target, Clock, CalendarCheck, ShieldCheck];

export const AboutSection: React.FC<AboutSectionProps> = ({
  onExploreServices,
}) => {
  const { config } = useCms();
  const { about } = config;

  return (
    <section id="about" className="bg-obsidian">
      {/* 1. Our Story & Brand Welcome */}
      <div className="py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            {/* Left Column: Framed Gym Interior Photograph */}
            <motion.div
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 flex items-stretch"
            >
              <div className="relative w-full min-h-[340px] lg:min-h-[480px] p-2 bg-surfacealt border-2 border-crimson/75 rounded-sm">
                <span
                  className="absolute -top-1.5 -left-1.5 w-6 h-6 border-t-2 border-l-2 border-gold pointer-events-none"
                  aria-hidden="true"
                />
                <span
                  className="absolute -bottom-1.5 -right-1.5 w-6 h-6 border-b-2 border-r-2 border-gold pointer-events-none"
                  aria-hidden="true"
                />
                <div className="relative w-full h-full overflow-hidden rounded-sm">
                  <ResilientImage
                    src={getSafeMediaUrl(about.image)}
                    alt={about.imageAlt}
                    className="w-full h-full lg:h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-tr from-obsidian/80 via-transparent to-crimson/15" />
                  <div className="absolute bottom-5 left-5 right-5 bg-obsidian/85 backdrop-blur-sm border border-white/10 p-4 sm:p-5 rounded-sm">
                    <p className="text-xs tracking-[0.2em] uppercase text-gold font-semibold">
                      {about.imageCaptionTitle}
                    </p>
                    <p className="text-sm text-inkmuted mt-1">
                      {about.imageCaptionSubtitle}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right Column: Story Copy & Highlights */}
            <motion.div
              initial={{ opacity: 0, x: 16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 flex flex-col justify-center"
            >
              <p className="text-xs font-semibold tracking-[0.22em] text-crimson uppercase mb-3">
                {about.kicker}
              </p>

              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-tight text-ink text-balance mb-5">
                {about.headingMain}{' '}
                <span className="text-gold">{about.headingHighlight}</span>
              </h2>

              <div className="space-y-3 text-inkmuted text-base leading-relaxed mb-7">
                <p>{about.storyParagraph1}</p>
                {about.storyParagraph2 && <p>{about.storyParagraph2}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                {about.highlights.map((item, idx) => {
                  const Icon = HIGHLIGHT_ICONS[idx % HIGHLIGHT_ICONS.length];
                  return (
                    <div
                      key={`${item.title}-${idx}`}
                      className="p-4 bg-charcoal border border-white/10 rounded-sm flex items-start gap-3.5"
                    >
                      <Icon className="w-5 h-5 text-gold shrink-0 mt-0.5" />
                      <div>
                        <h3 className="text-sm font-semibold text-ink">
                          {item.title}
                        </h3>
                        <p className="text-xs text-inkmuted/80 mt-1 leading-relaxed">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div>
                <button
                  type="button"
                  onClick={onExploreServices}
                  className="inline-flex items-center gap-2.5 bg-crimson hover:brightness-110 text-ink font-display font-semibold tracking-wider uppercase text-sm px-6 py-3.5 rounded-sm transition-all duration-150 whitespace-nowrap cursor-pointer"
                >
                  <span>{about.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* 2. Mission & Vision */}
      <div className="py-16 lg:py-20 bg-surfacealt border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-semibold tracking-[0.22em] text-gold uppercase mb-2.5">
              {about.missionKicker}
            </p>
            <h3 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-ink">
              {about.missionSectionTitle}{' '}
              <span className="text-crimson">{about.missionSectionHighlight}</span>
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="p-8 sm:p-10 bg-charcoal border border-crimson/50 hover:border-gold rounded-sm transition-colors"
            >
              <div className="w-12 h-12 rounded-sm bg-crimson/15 border border-crimson/60 flex items-center justify-center mb-5">
                <Target className="w-6 h-6 text-gold" />
              </div>
              <h4 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-wide text-gold mb-3">
                {about.missionTitle}
              </h4>
              <p className="text-inkmuted text-base leading-relaxed">
                {about.missionText}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="p-8 sm:p-10 bg-charcoal border border-crimson/50 hover:border-gold rounded-sm transition-colors"
            >
              <div className="w-12 h-12 rounded-sm bg-crimson/15 border border-crimson/60 flex items-center justify-center mb-5">
                <Compass className="w-6 h-6 text-gold" />
              </div>
              <h4 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-wide text-gold mb-3">
                {about.visionTitle}
              </h4>
              <p className="text-inkmuted text-base leading-relaxed">
                {about.visionText}
              </p>
            </motion.div>
          </div>
        </div>
      </div>

      {/* 3. Fitness Philosophy Banner */}
      <div className="relative py-20 lg:py-24 overflow-hidden bg-obsidian border-t border-white/5">
        <div className="absolute inset-0 z-0">
          <ResilientImage
            src={getSafeMediaUrl(about.philosophyImage)}
            alt="Focused athlete training upper body at Royal Fitness"
            className="w-full h-full object-cover object-center opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/85 to-obsidian/75" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs font-semibold tracking-[0.22em] text-gold uppercase mb-3">
            {about.philosophyKicker}
          </p>
          <h3 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-ink text-balance mb-5">
            {about.philosophyHeading}{' '}
            <span className="text-gold">{about.philosophyHighlight}</span>
          </h3>
          <p className="text-base sm:text-lg text-inkmuted leading-relaxed max-w-2xl mx-auto">
            {about.philosophyDescription}
          </p>
        </div>
      </div>
    </section>
  );
};
