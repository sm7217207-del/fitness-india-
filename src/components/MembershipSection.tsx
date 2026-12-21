import React from 'react';
import { ArrowRight, Check, Phone } from 'lucide-react';
import { motion } from 'motion/react';
import { useCms } from '../context/CmsContext';

interface MembershipSectionProps {
  onEnquireMembership: () => void;
}

export const MembershipSection: React.FC<MembershipSectionProps> = ({
  onEnquireMembership,
}) => {
  const { config } = useCms();
  const { membership, contact } = config;
  const cleanDigits = contact.phoneDisplay.replace(/\D/g, '');
  const phoneHref = cleanDigits
    ? `tel:+91${cleanDigits.slice(-10)}`
    : 'tel:+918456945612';

  return (
    <section
      id="membership"
      className="relative py-20 lg:py-28 bg-gradient-to-b from-obsidian via-crimson/15 to-obsidian border-t border-crimson/30 overflow-hidden"
    >
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-semibold tracking-[0.22em] text-gold uppercase mb-3">
            {membership.kicker}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-tight text-ink text-balance">
            {membership.headingMain}{' '}
            <span className="text-gold">{membership.headingHighlight}</span>
          </h2>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl mx-auto bg-charcoal border border-gold/45 rounded-sm overflow-hidden shadow-2xl"
        >
          {/* Top Accent Strip */}
          <div className="h-1.5 w-full bg-gradient-to-r from-crimson via-gold to-crimson" />

          <div className="p-8 sm:p-10 lg:p-12 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-7">
              <p className="text-xs font-semibold tracking-[0.2em] text-gold uppercase mb-2">
                {membership.locationBadge}
              </p>
              <h3 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-wide text-ink">
                {membership.planName}
              </h3>

              <div className="mt-5 flex items-baseline gap-2.5 flex-wrap">
                <span className="font-display text-4xl sm:text-5xl font-bold text-gold tabular-nums">
                  {membership.price}
                </span>
                <span className="font-display text-base sm:text-lg font-semibold tracking-wider text-inkmuted uppercase">
                  {membership.priceSuffix}
                </span>
              </div>

              <p className="text-inkmuted text-sm sm:text-base mt-4 leading-relaxed">
                {membership.description}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onEnquireMembership}
                  className="inline-flex items-center gap-2.5 bg-gold hover:brightness-110 text-obsidian font-display font-bold tracking-wider uppercase text-sm px-7 py-3.5 rounded-sm transition-all whitespace-nowrap cursor-pointer"
                >
                  <span>{membership.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <a
                  href={phoneHref}
                  className="inline-flex items-center gap-2 text-sm font-medium text-inkmuted hover:text-gold transition-colors whitespace-nowrap"
                >
                  <Phone className="w-4 h-4 text-crimson" />
                  <span className="tabular-nums">Call {contact.phoneDisplay}</span>
                </a>
              </div>
            </div>

            <div className="md:col-span-5 md:border-l md:border-white/10 md:pl-8 pt-6 md:pt-0 border-t md:border-t-0 border-white/10">
              <p className="text-xs font-semibold tracking-[0.18em] text-inkmuted/80 uppercase mb-4">
                Membership Access
              </p>
              <ul className="space-y-4">
                {membership.features.map((feature, idx) => (
                  <li key={`${feature}-${idx}`} className="flex items-center gap-3">
                    <span className="w-5 h-5 rounded-sm bg-crimson/20 border border-crimson/60 flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5 text-gold" />
                    </span>
                    <span className="text-sm sm:text-base font-medium text-ink">
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
