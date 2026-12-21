import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Info, Quote } from 'lucide-react';
import { useCms } from '../context/CmsContext';

export const TestimonialsSection: React.FC = () => {
  const { config } = useCms();
  const { testimonials } = config;
  const items = testimonials.items;
  const [activeIndex, setActiveIndex] = useState(0);

  if (items.length === 0) return null;

  const safeIndex = activeIndex % items.length;
  const current = items[safeIndex];

  const prevSlide = () => {
    setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
  };

  const nextSlide = () => {
    setActiveIndex((prev) => (prev + 1) % items.length);
  };

  return (
    <section className="py-20 lg:py-24 bg-surfacealt border-t border-white/5">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-semibold tracking-[0.22em] text-gold uppercase mb-3">
              {testimonials.kicker}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-ink">
              {testimonials.headingMain}{' '}
              <span className="text-crimson">{testimonials.headingHighlight}</span>
            </h2>
          </div>

          <div className="flex items-center gap-2 text-xs text-inkmuted/80">
            <Info className="w-4 h-4 text-gold shrink-0" />
            <span>{testimonials.disclaimer}</span>
          </div>
        </div>

        {/* Slider Card */}
        <div className="bg-charcoal border border-white/10 rounded-sm p-8 sm:p-10 lg:p-12">
          <div className="flex items-center justify-between gap-4 mb-6">
            <span className="text-xs font-semibold tracking-[0.18em] text-gold uppercase">
              {current.label}
            </span>
            <Quote className="w-7 h-7 text-crimson/70 shrink-0" />
          </div>

          <blockquote className="text-lg sm:text-2xl text-inkmuted font-medium leading-relaxed min-h-[100px]">
            &ldquo;{current.quote}&rdquo;
          </blockquote>

          <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div>
              <p className="font-display text-lg font-semibold uppercase tracking-wide text-ink">
                {current.attribution}
              </p>
              <p className="text-xs text-inkmuted/80 mt-0.5">{current.context}</p>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 mr-2">
                {items.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`View slide ${idx + 1}`}
                    className={`h-2 rounded-sm transition-all cursor-pointer ${
                      idx === safeIndex
                        ? 'w-7 bg-gold'
                        : 'w-2.5 bg-white/20 hover:bg-white/40'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous testimonial"
                className="w-10 h-10 bg-obsidian hover:bg-crimson border border-white/15 text-ink rounded-sm flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next testimonial"
                className="w-10 h-10 bg-obsidian hover:bg-crimson border border-white/15 text-ink rounded-sm flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
