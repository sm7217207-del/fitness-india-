import React, { useEffect, useState } from 'react';
import { Lock, Menu, X } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { RoyalLogo } from './RoyalLogo';

interface NavbarProps {
  onNavigateSection: (sectionId: string) => void;
  onJoinClick: () => void;
  onOpenAdmin: () => void;
}

const NAV_LINKS = [
  { id: 'home', label: 'HOME' },
  { id: 'about', label: 'ABOUT US' },
  { id: 'services', label: 'SERVICES' },
  { id: 'membership', label: 'MEMBERSHIP' },
  { id: 'gallery', label: 'GALLERY' },
  { id: 'contact', label: 'CONTACT US' },
];

export const Navbar: React.FC<NavbarProps> = ({
  onNavigateSection,
  onJoinClick,
  onOpenAdmin,
}) => {
  const { config } = useCms();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('home');

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);

      const scrollMarker = y + 170;
      let current = 'home';
      for (const link of NAV_LINKS) {
        const el = document.getElementById(link.id);
        if (el && el.offsetTop <= scrollMarker) {
          current = link.id;
        }
      }
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (sectionId: string) => {
    setActiveSection(sectionId);
    setMobileOpen(false);
    onNavigateSection(sectionId);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      {/* 1. Slim Red Announcement Bar */}
      <div className="bg-crimson text-ink border-b border-black/20">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-1.5 flex items-center justify-between gap-3">
          <p className="text-[10px] sm:text-xs font-semibold tracking-[0.12em] sm:tracking-[0.18em] uppercase truncate flex-1 text-center sm:text-left">
            {config.brand.announcementText}
          </p>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenAdmin();
            }}
            className="inline-flex items-center gap-1.5 bg-obsidian/85 hover:bg-obsidian text-gold border border-white/20 rounded-sm px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold tracking-wider uppercase whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            <Lock className="w-3 h-3" />
            <span>Admin Panel</span>
          </button>
        </div>
      </div>

      {/* 2. Premium Sticky Navigation Bar */}
      <div
        className={`transition-all duration-200 border-b ${
          scrolled || mobileOpen
            ? 'bg-obsidian/95 backdrop-blur-md border-crimson/80 shadow-[0_8px_30px_rgba(0,0,0,0.65)]'
            : 'bg-obsidian border-crimson/60'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[74px] flex items-center justify-between gap-6 lg:gap-8">
          {/* Left Side: Official Brand Logo, Name & Tagline */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-3 shrink-0 group text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-gold focus-visible:outline-offset-4 rounded-sm"
          >
            <RoyalLogo className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 transition-transform duration-200 group-hover:scale-105" />
            <div className="flex flex-col leading-none">
              <span className="font-display text-xl sm:text-2xl font-bold tracking-wider text-ink uppercase whitespace-nowrap">
                {config.brand.nameFirst}{' '}
                <span className="text-gold">{config.brand.nameAccent}</span>
              </span>
              <span className="text-[9px] sm:text-[10px] font-semibold tracking-[0.2em] text-inkmuted/80 uppercase mt-1 whitespace-nowrap">
                {config.brand.tagline}
              </span>
            </div>
          </button>

          {/* Right Side Navigation Links & JOIN NOW CTA */}
          <div className="flex items-center gap-5 xl:gap-7 shrink-0">
            <nav
              aria-label="Main navigation"
              className="hidden lg:flex items-center gap-5 xl:gap-7"
            >
              {NAV_LINKS.map((item) => {
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    aria-current={active ? 'location' : undefined}
                    className={`relative py-2 text-xs xl:text-sm font-semibold tracking-[0.12em] uppercase transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:bg-gold after:transition-all after:duration-200 focus-visible:outline-2 focus-visible:outline-gold focus-visible:outline-offset-4 ${
                      active
                        ? 'text-gold after:w-full'
                        : 'text-inkmuted hover:text-ink after:w-0 hover:after:w-full'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onJoinClick();
              }}
              className="hidden sm:inline-flex items-center justify-center bg-gold hover:brightness-110 text-obsidian font-display font-bold tracking-wider text-sm uppercase px-5 py-2.5 rounded-sm transition-all duration-150 hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-2"
            >
              {config.hero.primaryCtaLabel}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 text-ink hover:text-gold border border-white/15 rounded-sm transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Modern Mobile Hamburger Menu Drawer */}
        <div
          className={`lg:hidden overflow-hidden transition-all duration-200 bg-obsidian ${
            mobileOpen
              ? 'max-h-[480px] border-t border-white/10 opacity-100'
              : 'max-h-0 opacity-0 pointer-events-none'
          }`}
        >
          <nav aria-label="Mobile navigation" className="px-4 py-4 flex flex-col space-y-1">
            {NAV_LINKS.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  aria-current={active ? 'location' : undefined}
                  className={`py-3 px-3 text-sm font-semibold tracking-[0.14em] uppercase rounded-sm transition-colors flex items-center justify-between text-left cursor-pointer ${
                    active
                      ? 'bg-charcoal text-gold'
                      : 'text-inkmuted hover:bg-surfacealt hover:text-ink'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span className="text-[10px] tracking-widest text-crimson font-bold">
                      ACTIVE
                    </span>
                  )}
                </button>
              );
            })}
            <div className="pt-3">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onJoinClick();
                }}
                className="w-full bg-gold hover:brightness-110 text-obsidian font-display font-bold tracking-wider text-base uppercase py-3 px-6 rounded-sm transition-all cursor-pointer"
              >
                {config.hero.primaryCtaLabel}
              </button>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
};
