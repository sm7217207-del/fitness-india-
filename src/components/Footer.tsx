import React, { useEffect, useState } from 'react';
import {
  Clock,
  Facebook,
  Instagram,
  Lock,
  MapPin,
  MessageCircle,
  Phone,
  X,
  Youtube,
} from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { RoyalLogo } from './RoyalLogo';

interface FooterProps {
  onNavigateSection: (sectionId: string) => void;
  onSelectProgram: (programTitle: string) => void;
  onOpenAdmin: () => void;
}

type LegalDoc = 'privacy' | 'terms' | null;

export const Footer: React.FC<FooterProps> = ({
  onNavigateSection,
  onSelectProgram,
  onOpenAdmin,
}) => {
  const { config } = useCms();
  const { brand, contact, services, membership } = config;
  const [legalDoc, setLegalDoc] = useState<LegalDoc>(null);

  const cleanDigits = contact.phoneDisplay.replace(/\D/g, '');
  const phoneHref = cleanDigits
    ? `tel:+91${cleanDigits.slice(-10)}`
    : 'tel:+918456945612';
  const whatsappNum = contact.whatsappNumber.replace(/\D/g, '') || '918456945612';

  useEffect(() => {
    if (!legalDoc) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLegalDoc(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [legalDoc]);

  return (
    <footer className="bg-surfacealt border-t border-white/10 pt-16 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          {/* Column 1: Brand Summary & Social Links */}
          <div>
            <button
              type="button"
              onClick={() => onNavigateSection('home')}
              className="inline-flex items-center gap-3 mb-4 text-left cursor-pointer"
            >
              <RoyalLogo className="w-10 h-10 shrink-0" />
              <span className="font-display text-2xl font-bold tracking-wider text-ink uppercase">
                {brand.nameFirst}{' '}
                <span className="text-gold">{brand.nameAccent}</span>
              </span>
            </button>
            <p className="text-sm text-inkmuted/80 leading-relaxed max-w-xs mb-5">
              {brand.footerSummary}
            </p>
            <div className="flex items-center gap-2.5">
              <a
                href={`https://wa.me/${whatsappNum}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Royal Fitness WhatsApp"
                className="w-9 h-9 rounded-sm bg-charcoal hover:bg-gold text-inkmuted hover:text-obsidian border border-white/10 flex items-center justify-center transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={() => onNavigateSection('contact')}
                aria-label="Royal Fitness Instagram enquiry"
                className="w-9 h-9 rounded-sm bg-charcoal hover:bg-crimson text-inkmuted hover:text-ink border border-white/10 flex items-center justify-center transition-colors cursor-pointer"
              >
                <Instagram className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateSection('contact')}
                aria-label="Royal Fitness Facebook enquiry"
                className="w-9 h-9 rounded-sm bg-charcoal hover:bg-crimson text-inkmuted hover:text-ink border border-white/10 flex items-center justify-center transition-colors cursor-pointer"
              >
                <Facebook className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateSection('contact')}
                aria-label="Royal Fitness YouTube enquiry"
                className="w-9 h-9 rounded-sm bg-charcoal hover:bg-crimson text-inkmuted hover:text-ink border border-white/10 flex items-center justify-center transition-colors cursor-pointer"
              >
                <Youtube className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="font-display text-base font-bold uppercase tracking-wider text-ink mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm text-inkmuted/80">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('home')}
                  className="hover:text-gold transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('about')}
                  className="hover:text-gold transition-colors cursor-pointer"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('services')}
                  className="hover:text-gold transition-colors cursor-pointer"
                >
                  Services
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('membership')}
                  className="hover:text-gold transition-colors cursor-pointer"
                >
                  Membership
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('gallery')}
                  className="hover:text-gold transition-colors cursor-pointer"
                >
                  Gallery
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('contact')}
                  className="hover:text-gold transition-colors cursor-pointer"
                >
                  Contact Us
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Services */}
          <div>
            <h3 className="font-display text-base font-bold uppercase tracking-wider text-ink mb-4">
              Services
            </h3>
            <ul className="space-y-2.5 text-sm text-inkmuted/80">
              {services.items.map((program) => (
                <li key={program.id}>
                  <button
                    type="button"
                    onClick={() => onSelectProgram(program.title)}
                    className="hover:text-gold transition-colors text-left cursor-pointer"
                  >
                    {program.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact Information */}
          <div>
            <h3 className="font-display text-base font-bold uppercase tracking-wider text-ink mb-4">
              Contact Information
            </h3>
            <ul className="space-y-3.5 text-sm text-inkmuted/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-gold shrink-0 mt-1" />
                <span>{contact.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-gold shrink-0" />
                <a
                  href={phoneHref}
                  className="text-ink hover:text-gold transition-colors tabular-nums"
                >
                  {contact.phoneDisplay}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-gold shrink-0 mt-1" />
                <span className="tabular-nums">
                  {contact.openingTime} – {contact.closingTime} · {contact.availability}
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright, Legal & Discreet Admin Entry */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-inkmuted/60">
          <p>{brand.copyrightText}</p>
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => setLegalDoc('privacy')}
              className="hover:text-ink transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setLegalDoc('terms')}
              className="hover:text-ink transition-colors cursor-pointer"
            >
              Terms &amp; Conditions
            </button>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 text-gold/80 hover:text-gold transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Admin Panel</span>
            </button>
          </div>
        </div>
      </div>

      {/* Legal Information Modal */}
      {legalDoc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLegalDoc(null)}
        >
          <div
            className="relative w-full max-w-lg bg-charcoal border border-white/15 rounded-sm p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLegalDoc(null)}
              aria-label="Close legal dialog"
              className="absolute top-4 right-4 w-9 h-9 bg-obsidian hover:bg-crimson border border-white/15 text-ink rounded-sm flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3
              id="legal-modal-title"
              className="font-display text-2xl font-bold uppercase text-ink mb-4"
            >
              {legalDoc === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
            </h3>

            {legalDoc === 'privacy' ? (
              <div className="space-y-3 text-sm text-inkmuted leading-relaxed">
                <p>
                  {brand.nameFirst} {brand.nameAccent} ({contact.address}) collects
                  enquiry details—such as your name, phone number, email address,
                  and program preference—solely to respond to membership enquiries
                  via WhatsApp or phone.
                </p>
                <p>
                  Submitting the enquiry form prepares a WhatsApp message directly
                  to +91 {contact.phoneDisplay} and does not store payment
                  details on this website.
                </p>
              </div>
            ) : (
              <div className="space-y-3 text-sm text-inkmuted leading-relaxed">
                <p>
                  {brand.nameFirst} {brand.nameAccent} operates {contact.availability}{' '}
                  from {contact.openingTime} to {contact.closingTime} at{' '}
                  {contact.address}.
                </p>
                <p>
                  Annual membership pricing starts from {membership.price} per year
                  onwards. Final membership enrollment, gym guidelines, and
                  applicable policies are confirmed directly at the front desk.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </footer>
  );
};
