import React, { useEffect, useState } from 'react';
import { ArrowUp, MessageCircle } from 'lucide-react';
import { useCms } from '../context/CmsContext';

export const FloatingControls: React.FC = () => {
  const { config } = useCms();
  const [showTop, setShowTop] = useState(false);

  const whatsappNum =
    config.contact.whatsappNumber.replace(/\D/g, '') || '918456945612';

  useEffect(() => {
    const onScroll = () => {
      setShowTop(window.scrollY > 420);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="fixed bottom-5 right-4 sm:right-6 z-40 flex flex-col items-end gap-2.5">
      {showTop && (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Back to top"
          className="w-11 h-11 bg-charcoal/95 hover:bg-gold text-ink hover:text-obsidian border border-white/20 rounded-sm flex items-center justify-center shadow-lg transition-colors cursor-pointer"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}

      <a
        href={`https://wa.me/${whatsappNum}?text=${encodeURIComponent(
          `Hello ${config.brand.nameFirst} ${config.brand.nameAccent}, I would like to know more about membership and gym timings.`
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Royal Fitness on WhatsApp"
        className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-[#080808] font-semibold text-xs sm:text-sm px-3.5 sm:px-4 h-11 rounded-sm shadow-xl transition-transform duration-150 hover:-translate-y-0.5 whitespace-nowrap"
      >
        <MessageCircle className="w-5 h-5 shrink-0" />
        <span className="hidden sm:inline">WhatsApp Us</span>
      </a>
    </div>
  );
};
