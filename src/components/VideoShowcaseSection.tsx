import React, { useEffect, useState } from 'react';
import { Film, Play, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useCms } from '../context/CmsContext';
import { getEmbedVideoInfo, getSafeMediaUrl } from '../utils/safeUrl';
import { ResilientImage } from './ResilientImage';

interface VideoShowcaseSectionProps {
  onEnquireClick: () => void;
}

export const VideoShowcaseSection: React.FC<VideoShowcaseSectionProps> = ({
  onEnquireClick,
}) => {
  const { config } = useCms();
  const { videoShowcase, contact } = config;
  const [modalOpen, setModalOpen] = useState(false);

  const videoInfo = getEmbedVideoInfo(videoShowcase.videoUrl);
  const thumbnailSrc = getSafeMediaUrl(videoShowcase.thumbnailUrl);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  return (
    <section className="py-20 lg:py-28 bg-surfacealt border-t border-white/5">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-semibold tracking-[0.22em] text-gold uppercase mb-3">
            {videoShowcase.kicker}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-tight text-ink text-balance">
            {videoShowcase.headingMain}{' '}
            <span className="text-crimson">{videoShowcase.headingHighlight}</span>
          </h2>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="relative aspect-[16/9] rounded-sm overflow-hidden border border-crimson/50 bg-charcoal shadow-2xl group"
        >
          <ResilientImage
            src={thumbnailSrc}
            alt="Royal Fitness City Centre Dhanbad interior video preview"
            fallbackLabel={videoShowcase.title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/45 to-crimson/20" />

          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              aria-label={`Play ${videoShowcase.title}`}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gold hover:brightness-110 text-obsidian flex items-center justify-center shadow-[0_0_40px_rgba(255,201,40,0.4)] transition-transform duration-200 hover:scale-110 cursor-pointer focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-4"
            >
              <Play className="w-8 h-8 sm:w-9 sm:h-9 fill-current ml-1" />
            </button>
            <p className="font-display text-xl sm:text-2xl font-bold uppercase tracking-wider text-ink mt-5">
              {videoShowcase.title}
            </p>
            <p className="text-xs sm:text-sm text-inkmuted mt-1">
              {videoShowcase.subtitle}
            </p>
          </div>
        </motion.div>
      </div>

      {/* Live Video Player Modal (when uploaded/linked) or Honest Placeholder Dialog */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="video-modal-title"
          className="fixed inset-0 z-50 bg-black/88 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          {videoInfo.kind !== 'none' ? (
            <div
              className="relative w-full max-w-4xl bg-charcoal border border-crimson/60 rounded-sm overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 bg-obsidian">
                <h3
                  id="video-modal-title"
                  className="font-display text-lg font-bold uppercase tracking-wide text-ink"
                >
                  {videoShowcase.title}
                </h3>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close video player"
                  className="w-8 h-8 bg-charcoal hover:bg-crimson border border-white/15 text-ink rounded-sm flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="aspect-[16/9] bg-black">
                {videoInfo.kind === 'direct' ? (
                  <video
                    key={videoInfo.src}
                    src={videoInfo.src}
                    poster={thumbnailSrc || undefined}
                    controls
                    autoPlay
                    playsInline
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <iframe
                    key={videoInfo.src}
                    src={videoInfo.src}
                    title={videoShowcase.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full border-0"
                  />
                )}
              </div>
            </div>
          ) : (
            <div
              className="relative w-full max-w-lg bg-charcoal border border-crimson/60 rounded-sm p-6 sm:p-8 text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close video dialog"
                className="absolute top-4 right-4 w-9 h-9 bg-obsidian hover:bg-crimson border border-white/15 text-ink rounded-sm flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="w-14 h-14 mx-auto mb-5 rounded-sm bg-crimson/20 border border-crimson/60 flex items-center justify-center">
                <Film className="w-7 h-7 text-gold" />
              </div>

              <h3
                id="video-modal-title"
                className="font-display text-2xl font-bold uppercase text-ink mb-3"
              >
                {videoShowcase.title}
              </h3>
              <p className="text-sm text-inkmuted leading-relaxed mb-6">
                No video file or link has been added yet. Upload an MP4/WebM
                gym tour video or paste a YouTube link in the Admin Panel, or
                visit us in person between {contact.openingTime} and{' '}
                {contact.closingTime}.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setModalOpen(false);
                    onEnquireClick();
                  }}
                  className="bg-gold hover:brightness-110 text-obsidian font-display font-bold tracking-wider uppercase text-sm px-6 py-3 rounded-sm transition-all cursor-pointer"
                >
                  BOOK A GYM VISIT
                </button>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="bg-obsidian hover:bg-surfacealt text-ink border border-white/15 font-display font-semibold tracking-wider uppercase text-sm px-6 py-3 rounded-sm transition-colors cursor-pointer"
                >
                  CLOSE
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
