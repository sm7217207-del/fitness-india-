import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import type { FullGalleryItem, GalleryFilterCategory } from '../data/gymData';
import { getSafeMediaUrl } from '../utils/safeUrl';
import { ResilientImage } from './ResilientImage';

const FILTER_CATEGORIES: GalleryFilterCategory[] = [
  'ALL PHOTOS',
  'GYM INTERIOR',
  'STRENGTH TRAINING',
  'CARDIO WORKOUT',
  'WEIGHT TRAINING',
  'FITNESS LIFESTYLE',
];

export const GallerySection: React.FC = () => {
  const { config } = useCms();
  const { gallery } = config;

  const [selectedFilter, setSelectedFilter] =
    useState<GalleryFilterCategory>('ALL PHOTOS');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const visibleItems = useMemo(() => {
    if (selectedFilter === 'ALL PHOTOS') return gallery.items;
    return gallery.items.filter(
      (item) => item.filterCategory === selectedFilter
    );
  }, [gallery.items, selectedFilter]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null || visibleItems.length === 0
            ? null
            : (prev + 1) % visibleItems.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null || visibleItems.length === 0
            ? null
            : (prev - 1 + visibleItems.length) % visibleItems.length
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, visibleItems.length]);

  const activeLightboxItem: FullGalleryItem | null =
    lightboxIndex !== null && visibleItems[lightboxIndex]
      ? visibleItems[lightboxIndex]
      : null;

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || lightboxIndex === null || visibleItems.length === 0)
      return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const delta = endX - touchStartXRef.current;
    if (Math.abs(delta) > 45) {
      if (delta < 0) {
        setLightboxIndex((lightboxIndex + 1) % visibleItems.length);
      } else {
        setLightboxIndex(
          (lightboxIndex - 1 + visibleItems.length) % visibleItems.length
        );
      }
    }
    touchStartXRef.current = null;
  };

  return (
    <section id="gallery" className="bg-obsidian border-t border-white/5">
      <div className="py-20 lg:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header + Filter Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-semibold tracking-[0.22em] text-gold uppercase mb-3">
              {gallery.kicker}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-tight text-ink text-balance">
              {gallery.headingMain}{' '}
              <span className="text-crimson">{gallery.headingHighlight}</span>
            </h2>
            <p className="text-sm text-inkmuted/80 mt-2 tabular-nums">
              Showing {visibleItems.length} of {gallery.items.length} fitness
              photographs
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter gym gallery categories"
            className="flex flex-wrap items-center gap-1.5 bg-charcoal p-1.5 border border-white/10 rounded-sm"
          >
            {FILTER_CATEGORIES.map((category) => {
              const active = selectedFilter === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSelectedFilter(category);
                    setLightboxIndex(null);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold tracking-wider uppercase rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-gold text-obsidian'
                      : 'text-inkmuted hover:text-ink hover:bg-white/5'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Masonry Photo Grid */}
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
          {visibleItems.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxIndex(idx)}
              className="group relative w-full break-inside-avoid block text-left bg-charcoal border border-white/10 hover:border-crimson rounded-md overflow-hidden transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-gold"
            >
              <div className={`relative ${item.aspectClass} overflow-hidden`}>
                <ResilientImage
                  src={getSafeMediaUrl(item.image)}
                  alt={item.imageAlt}
                  fallbackLabel={item.title}
                  className={`w-full h-full object-cover ${
                    item.objectPositionClass ?? 'object-center'
                  } transition-transform duration-500 group-hover:scale-105`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian/95 via-obsidian/25 to-transparent opacity-85 group-hover:opacity-95 transition-opacity" />

                <div className="absolute top-3.5 right-3.5 w-9 h-9 bg-obsidian/85 border border-white/15 group-hover:border-gold rounded-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Maximize2 className="w-4 h-4 text-gold" />
                </div>

                <div className="absolute bottom-0 inset-x-0 p-5 border-b-2 border-transparent group-hover:border-crimson transition-colors">
                  <p className="text-[11px] font-semibold tracking-[0.18em] text-inkmuted/80 uppercase">
                    {item.filterCategory}
                  </p>
                  <p className="font-display text-xl font-bold uppercase text-ink group-hover:text-gold transition-colors mt-0.5">
                    {item.title}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Featured Fitness Moments */}
        <div className="mt-20 pt-16 border-t border-white/10">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-semibold tracking-[0.22em] text-gold uppercase mb-2.5">
              {gallery.momentsKicker}
            </p>
            <h3 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-ink">
              {gallery.momentsHeadingMain}{' '}
              <span className="text-crimson">{gallery.momentsHeadingHighlight}</span>
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {gallery.featuredMoments.map((moment, idx) => (
              <div
                key={`${moment.title}-${idx}`}
                className="group relative aspect-[4/5] rounded-md overflow-hidden border border-crimson/50 hover:border-gold bg-charcoal transition-colors"
              >
                <ResilientImage
                  src={getSafeMediaUrl(moment.image)}
                  alt={moment.alt}
                  fallbackLabel={moment.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/40 to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-6">
                  <p className="text-xs font-semibold tracking-[0.18em] text-gold uppercase mb-1.5">
                    {moment.subtitle}
                  </p>
                  <h4 className="font-display text-2xl font-bold uppercase text-ink">
                    {moment.title}
                  </h4>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox with Keyboard & Mobile Touch Swipe */}
      {activeLightboxItem && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Lightbox preview: ${activeLightboxItem.title}`}
          className="fixed inset-0 z-50 bg-black/94 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative w-full max-w-5xl bg-surfacealt border border-white/15 rounded-sm overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close lightbox"
              className="absolute top-4 right-4 z-20 w-10 h-10 bg-obsidian/85 hover:bg-crimson text-ink border border-white/15 rounded-sm flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative aspect-[16/10] bg-obsidian">
              <ResilientImage
                src={getSafeMediaUrl(activeLightboxItem.image)}
                alt={activeLightboxItem.imageAlt}
                fallbackLabel={activeLightboxItem.title}
                className="w-full h-full object-contain"
              />

              {visibleItems.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + visibleItems.length) %
                          visibleItems.length
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 bg-obsidian/85 hover:bg-gold text-ink hover:text-obsidian border border-white/15 rounded-sm flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex + 1) % visibleItems.length)
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 bg-obsidian/85 hover:bg-gold text-ink hover:text-obsidian border border-white/15 rounded-sm flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            <div className="p-5 sm:p-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold tracking-[0.18em] text-gold uppercase">
                  {activeLightboxItem.filterCategory} · {activeLightboxItem.title}
                </p>
                <p className="text-sm text-inkmuted mt-1">
                  {activeLightboxItem.caption}
                </p>
              </div>
              <span className="text-xs text-inkmuted/80 tabular-nums shrink-0">
                {lightboxIndex + 1} / {visibleItems.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
