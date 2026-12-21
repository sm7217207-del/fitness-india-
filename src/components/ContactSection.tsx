import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Dumbbell,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useCms } from '../context/CmsContext';
import { getSafeMediaUrl } from '../utils/safeUrl';
import { ResilientImage } from './ResilientImage';

interface ContactSectionProps {
  selectedProgram: string;
  onProgramChange: (program: string) => void;
}

const CONTACT_DROPDOWN_OPTIONS = [
  'Annual Membership',
  'Strength Training',
  'Cardio Fitness',
  'Weight Training',
  'General Fitness',
  'Other Enquiry',
] as const;

const OPENING_DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

function resolveContactOption(input: string): string {
  const normalized = input.trim().toLowerCase();
  if (normalized.includes('membership')) return 'Annual Membership';
  if (normalized.includes('strength')) return 'Strength Training';
  if (normalized.includes('cardio')) return 'Cardio Fitness';
  if (normalized.includes('weight')) return 'Weight Training';
  if (normalized.includes('general')) return 'General Fitness';
  const exact = CONTACT_DROPDOWN_OPTIONS.find(
    (opt) => opt.toLowerCase() === normalized
  );
  return exact ?? 'Annual Membership';
}

interface FormState {
  fullName: string;
  mobile: string;
  email: string;
  interestedIn: string;
  message: string;
}

interface FormErrors {
  fullName?: string;
  mobile?: string;
  email?: string;
  interestedIn?: string;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  selectedProgram,
  onProgramChange,
}) => {
  const { config } = useCms();
  const { contact, membership, about } = config;
  const cleanDigits = contact.phoneDisplay.replace(/\D/g, '');
  const phoneHref = cleanDigits
    ? `tel:+91${cleanDigits.slice(-10)}`
    : 'tel:+918456945612';
  const whatsappNum = contact.whatsappNumber.replace(/\D/g, '') || '918456945612';
  const whatsappDisplay = `+${whatsappNum.startsWith('91') ? '91 ' + whatsappNum.slice(2) : whatsappNum}`;

  const [form, setForm] = useState<FormState>({
    fullName: '',
    mobile: '',
    email: '',
    interestedIn: resolveContactOption(selectedProgram),
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [preparedWhatsappUrl, setPreparedWhatsappUrl] = useState<string | null>(
    null
  );

  useEffect(() => {
    if (selectedProgram) {
      setForm((prev) => ({
        ...prev,
        interestedIn: resolveContactOption(selectedProgram),
      }));
      setPreparedWhatsappUrl(null);
    }
  }, [selectedProgram]);

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    const digitsOnly = form.mobile.replace(/\D/g, '');
    if (digitsOnly.length < 10 || digitsOnly.length > 13) {
      nextErrors.mobile = 'Please enter a valid 10-digit mobile number.';
    }
    if (
      form.email.trim().length > 0 &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!form.interestedIn) {
      nextErrors.interestedIn = 'Please select an enquiry topic.';
    }
    return nextErrors;
  };

  const buildWhatsappUrl = (state: FormState): string => {
    const lines = [
      `Hello ${config.brand.nameFirst} ${config.brand.nameAccent} (${contact.locationShort}),`,
      '',
      'New Website Enquiry:',
      `• Full Name: ${state.fullName.trim()}`,
      `• Mobile Number: ${state.mobile.trim()}`,
      `• Interested In: ${state.interestedIn}`,
    ];
    if (state.email.trim()) {
      lines.push(`• Email Address: ${state.email.trim()}`);
    }
    if (state.message.trim()) {
      lines.push(`• Message: ${state.message.trim()}`);
    }
    return `https://wa.me/${whatsappNum}?text=${encodeURIComponent(
      lines.join('\n')
    )}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setPreparedWhatsappUrl(null);
      return;
    }

    setErrors({});
    const url = buildWhatsappUrl(form);
    setPreparedWhatsappUrl(url);

    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  };

  const whatsappDirectUrl = `https://wa.me/${whatsappNum}?text=${encodeURIComponent(
    `Hello ${config.brand.nameFirst} ${config.brand.nameAccent} (${contact.locationShort}), I would like to enquire about joining.`
  )}`;

  const whatsappMembershipUrl = `https://wa.me/${whatsappNum}?text=${encodeURIComponent(
    `Hello ${config.brand.nameFirst} ${config.brand.nameAccent} (${contact.locationShort}), I would like to enquire about the Annual Membership (Starting from ${membership.price}).`
  )}`;

  const safeMapExternal = getSafeMediaUrl(contact.mapExternalUrl) || '#contact';
  const safeMapEmbed = getSafeMediaUrl(contact.mapEmbedUrl);

  return (
    <section id="contact" className="bg-obsidian border-t border-white/5">
      {/* 1. Section Header + 4 Contact Information Cards */}
      <div className="py-20 lg:pt-24 lg:pb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12">
          <p className="text-xs font-semibold tracking-[0.22em] text-gold uppercase mb-3">
            {contact.sectionKicker}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-tight text-ink text-balance">
            {contact.sectionHeadingMain}{' '}
            <span className="text-crimson">{contact.sectionHeadingHighlight}</span>
          </h2>
          <p className="text-sm sm:text-base text-inkmuted mt-3 max-w-2xl">
            {contact.sectionSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1: Phone */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="p-6 bg-charcoal border border-white/10 hover:border-crimson rounded-sm flex flex-col justify-between transition-colors"
          >
            <div>
              <div className="w-12 h-12 rounded-sm bg-crimson/15 border border-crimson/50 flex items-center justify-center mb-5">
                <Phone className="w-6 h-6 text-gold" />
              </div>
              <h3 className="font-display text-xl font-bold uppercase tracking-wide text-ink mb-2">
                CALL US.
              </h3>
              <p className="text-base font-semibold text-gold tabular-nums mb-5">
                {whatsappDisplay}
              </p>
            </div>
            <a
              href={phoneHref}
              className="inline-flex items-center justify-center gap-2 bg-gold hover:brightness-110 text-obsidian font-display font-bold tracking-wider uppercase text-xs py-3 px-4 rounded-sm transition-all"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>CALL NOW</span>
            </a>
          </motion.div>

          {/* Card 2: Location */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.35, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="p-6 bg-charcoal border border-white/10 hover:border-crimson rounded-sm flex flex-col justify-between transition-colors"
          >
            <div>
              <div className="w-12 h-12 rounded-sm bg-crimson/15 border border-crimson/50 flex items-center justify-center mb-5">
                <MapPin className="w-6 h-6 text-gold" />
              </div>
              <h3 className="font-display text-xl font-bold uppercase tracking-wide text-ink mb-2">
                VISIT OUR GYM.
              </h3>
              <p className="text-sm text-inkmuted leading-relaxed mb-5">
                {contact.address}
              </p>
            </div>
            <a
              href={safeMapExternal}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-obsidian hover:bg-crimson text-ink border border-white/20 hover:border-crimson font-display font-bold tracking-wider uppercase text-xs py-3 px-4 rounded-sm transition-colors"
            >
              <span>GET DIRECTIONS</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </motion.div>

          {/* Card 3: Timings */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.35, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="p-6 bg-charcoal border border-white/10 hover:border-crimson rounded-sm flex flex-col justify-between transition-colors"
          >
            <div>
              <div className="w-12 h-12 rounded-sm bg-crimson/15 border border-crimson/50 flex items-center justify-center mb-5">
                <Clock className="w-6 h-6 text-gold" />
              </div>
              <h3 className="font-display text-xl font-bold uppercase tracking-wide text-ink mb-2">
                GYM TIMINGS.
              </h3>
              <div className="space-y-1 text-sm text-inkmuted tabular-nums mb-4">
                <p>Morning Opening: {contact.openingTime}</p>
                <p>Closing Time: {contact.closingTime}</p>
              </div>
            </div>
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-gold pt-3 border-t border-white/10">
              {contact.availability}
            </p>
          </motion.div>

          {/* Card 4: Membership */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.35, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="p-6 bg-charcoal border border-white/10 hover:border-crimson rounded-sm flex flex-col justify-between transition-colors"
          >
            <div>
              <div className="w-12 h-12 rounded-sm bg-crimson/15 border border-crimson/50 flex items-center justify-center mb-5">
                <Dumbbell className="w-6 h-6 text-gold" />
              </div>
              <h3 className="font-display text-xl font-bold uppercase tracking-wide text-ink mb-2">
                ANNUAL MEMBERSHIP.
              </h3>
              <p className="text-base font-semibold text-gold tabular-nums mb-5">
                Starting from {membership.price}
              </p>
            </div>
            <a
              href={whatsappMembershipUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-gold hover:brightness-110 text-obsidian font-display font-bold tracking-wider uppercase text-xs py-3 px-4 rounded-sm transition-all"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{membership.ctaLabel}</span>
            </a>
          </motion.div>
        </div>
      </div>

      {/* 2. Two-Column Contact Form Section */}
      <div
        id="contact-form-section"
        className="py-12 lg:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-28"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 relative rounded-sm overflow-hidden border border-white/10 bg-surfacealt flex flex-col justify-between p-8 sm:p-10 min-h-[380px]">
            <div className="absolute inset-0 z-0">
              <ResilientImage
                src={getSafeMediaUrl(about.image)}
                alt={`${config.brand.nameFirst} ${config.brand.nameAccent} interior background`}
                className="w-full h-full object-cover opacity-35"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/80 to-obsidian/75" />
            </div>

            <div className="relative z-10">
              <p className="text-xs font-semibold tracking-[0.22em] text-gold uppercase mb-3">
                DIRECT ENQUIRY
              </p>
              <h3 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-ink text-balance mb-4">
                {contact.formBannerHeadingMain}{' '}
                <span className="text-gold">{contact.formBannerHeadingHighlight}</span>
              </h3>
              <p className="text-sm sm:text-base text-inkmuted leading-relaxed">
                {contact.formBannerBody}
              </p>
            </div>

            <div className="relative z-10 mt-10 pt-6 border-t border-white/15 space-y-3.5 text-sm">
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-gold shrink-0" />
                <span className="text-inkmuted/80">Phone:</span>
                <a
                  href={phoneHref}
                  className="font-semibold text-ink hover:text-gold tabular-nums"
                >
                  {contact.phoneDisplay}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-gold shrink-0" />
                <span className="text-inkmuted/80">Address:</span>
                <span className="text-ink">{contact.locationShort}</span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-gold shrink-0" />
                <span className="text-inkmuted/80">Timings:</span>
                <span className="text-ink tabular-nums">
                  {contact.openingTime} – {contact.closingTime} · {contact.availability}
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="bg-charcoal border border-white/10 rounded-sm p-6 sm:p-8 lg:p-10 h-full">
              <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-wide text-ink mb-2">
                {contact.formHeadingMain}{' '}
                <span className="text-gold">{contact.formHeadingHighlight}</span>
              </h3>
              <p className="text-sm text-inkmuted/80 mb-7">
                Enter your details below to prepare your WhatsApp enquiry to{' '}
                {whatsappDisplay}.
              </p>

              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="enquiry-name"
                      className="block text-xs font-semibold uppercase tracking-wider text-inkmuted mb-2"
                    >
                      Full Name *
                    </label>
                    <input
                      id="enquiry-name"
                      type="text"
                      required
                      value={form.fullName}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, fullName: e.target.value }));
                        if (errors.fullName) {
                          setErrors((prev) => ({ ...prev, fullName: undefined }));
                        }
                      }}
                      placeholder="Enter your full name"
                      className="w-full bg-obsidian border border-white/15 focus:border-gold rounded-sm px-4 py-3 text-sm text-ink placeholder:text-neutral-600 focus:outline-none transition-colors"
                    />
                    {errors.fullName && (
                      <p className="text-xs text-[#ff6b6b] mt-1.5" role="alert">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-mobile"
                      className="block text-xs font-semibold uppercase tracking-wider text-inkmuted mb-2"
                    >
                      Mobile Number *
                    </label>
                    <input
                      id="enquiry-mobile"
                      type="tel"
                      required
                      value={form.mobile}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, mobile: e.target.value }));
                        if (errors.mobile) {
                          setErrors((prev) => ({ ...prev, mobile: undefined }));
                        }
                      }}
                      placeholder="10-digit mobile number"
                      className="w-full bg-obsidian border border-white/15 focus:border-gold rounded-sm px-4 py-3 text-sm text-ink placeholder:text-neutral-600 focus:outline-none transition-colors tabular-nums"
                    />
                    {errors.mobile && (
                      <p className="text-xs text-[#ff6b6b] mt-1.5" role="alert">
                        {errors.mobile}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="enquiry-email"
                      className="block text-xs font-semibold uppercase tracking-wider text-inkmuted mb-2"
                    >
                      Email Address (Optional)
                    </label>
                    <input
                      id="enquiry-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, email: e.target.value }));
                        if (errors.email) {
                          setErrors((prev) => ({ ...prev, email: undefined }));
                        }
                      }}
                      placeholder="you@example.com"
                      className="w-full bg-obsidian border border-white/15 focus:border-gold rounded-sm px-4 py-3 text-sm text-ink placeholder:text-neutral-600 focus:outline-none transition-colors"
                    />
                    {errors.email && (
                      <p className="text-xs text-[#ff6b6b] mt-1.5" role="alert">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-program"
                      className="block text-xs font-semibold uppercase tracking-wider text-inkmuted mb-2"
                    >
                      Interested In *
                    </label>
                    <select
                      id="enquiry-program"
                      value={form.interestedIn}
                      onChange={(e) => {
                        const val = e.target.value;
                        setForm((prev) => ({ ...prev, interestedIn: val }));
                        onProgramChange(val);
                        if (errors.interestedIn) {
                          setErrors((prev) => ({
                            ...prev,
                            interestedIn: undefined,
                          }));
                        }
                      }}
                      className="w-full bg-obsidian border border-white/15 focus:border-gold rounded-sm px-4 py-3 text-sm text-ink focus:outline-none transition-colors"
                    >
                      {CONTACT_DROPDOWN_OPTIONS.map((option) => (
                        <option
                          key={option}
                          value={option}
                          className="bg-charcoal"
                        >
                          {option}
                        </option>
                      ))}
                    </select>
                    {errors.interestedIn && (
                      <p className="text-xs text-[#ff6b6b] mt-1.5" role="alert">
                        {errors.interestedIn}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="enquiry-message"
                    className="block text-xs font-semibold uppercase tracking-wider text-inkmuted mb-2"
                  >
                    Your Message
                  </label>
                  <textarea
                    id="enquiry-message"
                    rows={4}
                    value={form.message}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, message: e.target.value }))
                    }
                    placeholder="Write your question or preferred gym timing..."
                    className="w-full bg-obsidian border border-white/15 focus:border-gold rounded-sm px-4 py-3 text-sm text-ink placeholder:text-neutral-600 focus:outline-none transition-colors resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2.5 bg-gold hover:brightness-110 text-obsidian font-display font-bold tracking-wider uppercase text-sm sm:text-base px-8 py-4 rounded-sm transition-all cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>SEND YOUR ENQUIRY</span>
                </button>

                {preparedWhatsappUrl && (
                  <div
                    role="status"
                    className="mt-4 p-4 bg-obsidian border border-gold/45 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-gold shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-ink">
                          Your enquiry is prepared for WhatsApp
                        </p>
                        <p className="text-xs text-inkmuted/80 mt-0.5">
                          Send the pre-filled message in WhatsApp ({whatsappDisplay}) to complete your enquiry.
                        </p>
                      </div>
                    </div>
                    <a
                      href={preparedWhatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-crimson hover:brightness-110 text-ink font-display font-semibold tracking-wider uppercase text-xs px-5 py-2.5 rounded-sm whitespace-nowrap shrink-0"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>OPEN WHATSAPP</span>
                    </a>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* 3. WhatsApp Direct Banner */}
      <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-charcoal border border-[#25D366]/35 rounded-sm p-7 sm:p-9 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <p className="text-xs font-semibold tracking-[0.22em] text-gold uppercase mb-1.5">
              INSTANT WHATSAPP SUPPORT
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-ink">
              CONNECT WITH {config.brand.nameFirst} {config.brand.nameAccent} ON{' '}
              <span className="text-gold">WHATSAPP.</span>
            </h3>
            <p className="text-sm text-inkmuted mt-1.5">
              Have a quick question? Send us a WhatsApp enquiry at{' '}
              <span className="text-ink font-semibold tabular-nums">
                {whatsappDisplay}
              </span>
              .
            </p>
          </div>

          <a
            href={whatsappDirectUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 bg-[#25D366] hover:bg-[#1ebe5d] text-[#080808] font-display font-bold tracking-wider uppercase text-sm px-7 py-4 rounded-sm transition-colors whitespace-nowrap shrink-0"
          >
            <MessageCircle className="w-5 h-5" />
            <span>CHAT ON WHATSAPP</span>
          </a>
        </div>
      </div>

      {/* 4. Google Maps Location & 7-Day Opening Hours */}
      <div className="py-12 pb-20 lg:pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col">
            <div className="mb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-[0.22em] text-gold uppercase mb-1.5">
                  LOCATION
                </p>
                <h3 className="font-display text-3xl font-bold uppercase tracking-tight text-ink">
                  FIND{' '}
                  <span className="text-crimson">
                    {config.brand.nameFirst} {config.brand.nameAccent}.
                  </span>
                </h3>
                <p className="text-sm text-inkmuted mt-1">{contact.address}</p>
              </div>

              <a
                href={safeMapExternal}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-gold hover:brightness-110 text-obsidian font-display font-bold tracking-wider uppercase text-xs px-5 py-3 rounded-sm transition-all whitespace-nowrap shrink-0"
              >
                <span>GET DIRECTIONS</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="flex-1 min-h-[320px] bg-charcoal border border-white/15 rounded-sm overflow-hidden">
              {safeMapEmbed ? (
                <iframe
                  title={`${config.brand.nameFirst} ${config.brand.nameAccent} Location — ${contact.address}`}
                  src={safeMapEmbed}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-full min-h-[320px] border-0 grayscale contrast-125 opacity-90 hover:opacity-100 transition-opacity"
                />
              ) : (
                <div className="h-full min-h-[320px] flex items-center justify-center text-sm text-inkmuted">
                  Map preview unavailable
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col">
            <div className="bg-charcoal border border-white/10 rounded-sm p-7 sm:p-8 h-full flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-4 mb-5 pb-4 border-b border-white/10">
                  <div>
                    <p className="text-xs font-semibold tracking-[0.2em] text-crimson uppercase mb-1">
                      OPENING HOURS
                    </p>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-ink">
                      VISIT US <span className="text-gold">ANY DAY.</span>
                    </h3>
                  </div>
                  <span className="font-display text-xs sm:text-sm font-bold tracking-widest uppercase text-gold whitespace-nowrap">
                    {contact.availability}
                  </span>
                </div>

                <ul className="divide-y divide-white/10">
                  {OPENING_DAYS.map((day) => (
                    <li
                      key={day}
                      className="py-3 flex items-center justify-between gap-4 text-sm sm:text-base"
                    >
                      <span className="font-medium text-inkmuted">{day}</span>
                      <span className="font-semibold text-gold tabular-nums">
                        {contact.openingTime} – {contact.closingTime}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="text-xs text-inkmuted/80 mt-5 pt-4 border-t border-white/10">
                Consistent morning and evening training hours every day at{' '}
                {contact.locationShort}.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
