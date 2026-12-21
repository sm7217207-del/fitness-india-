import {
  BUSINESS_INFO,
  FITNESS_PROGRAMS,
  FULL_GALLERY_ITEMS,
  GYM_IMAGES,
  SAMPLE_TESTIMONIALS,
} from './gymData';
import type { SiteCmsConfig } from '../types/cms';

export const DEFAULT_CMS_CONFIG: SiteCmsConfig = {
  theme: {
    background: '#080808',
    surface: '#191919',
    surfaceAlt: '#0D0D0D',
    crimson: '#D62828',
    gold: '#FFC928',
    textPrimary: '#FFFFFF',
    textMuted: '#D4D4D4',
  },
  brand: {
    nameFirst: 'ROYAL',
    nameAccent: 'FITNESS',
    tagline: 'TRAIN HARD • STAY STRONG.',
    useCustomLogo: false,
    logoUrl: '',
    announcementText: 'OPEN ALL 7 DAYS | 5:00 AM – 10:00 PM | CITY CENTRE, DHANBAD',
    footerSummary:
      'Located at City Centre, Dhanbad. A dedicated fitness space open all 7 days from 5:00 AM to 10:00 PM.',
    copyrightText: 'Copyright © 2026 Royal Fitness. All rights reserved.',
  },
  contact: {
    phoneDisplay: BUSINESS_INFO.phoneDisplay,
    whatsappNumber: BUSINESS_INFO.whatsappNumber,
    address: BUSINESS_INFO.address,
    locationShort: BUSINESS_INFO.locationShort,
    openingTime: BUSINESS_INFO.openingTime,
    closingTime: BUSINESS_INFO.closingTime,
    availability: BUSINESS_INFO.availability,
    mapEmbedUrl: BUSINESS_INFO.mapEmbedUrl,
    mapExternalUrl: BUSINESS_INFO.mapExternalUrl,
    sectionKicker: 'CONTACT US',
    sectionHeadingMain: 'GET IN TOUCH',
    sectionHeadingHighlight: 'WITH US.',
    sectionSubtitle:
      'Have questions about Royal Fitness or our annual membership? Contact us today and take the first step towards your fitness goals.',
    formHeadingMain: 'SEND US AN',
    formHeadingHighlight: 'ENQUIRY',
    formBannerHeadingMain: "LET'S TALK ABOUT YOUR",
    formBannerHeadingHighlight: 'FITNESS GOALS.',
    formBannerBody:
      'Whether you are new to fitness or looking to continue your fitness journey, Royal Fitness welcomes your enquiry.',
  },
  hero: {
    kicker: 'WELCOME TO ROYAL FITNESS',
    headingLine1: 'BUILD YOUR',
    headingHighlight: 'BEST SELF.',
    description:
      'Stronger Body. Healthier Lifestyle. More Confidence. Start your fitness journey with Royal Fitness at City Centre, Dhanbad.',
    primaryCtaLabel: 'JOIN NOW',
    secondaryCtaLabel: 'EXPLORE COURSES',
    image: GYM_IMAGES.heroAthletes,
    imageAlt:
      'Muscular athlete training with heavy barbells in dramatic red lighting at Royal Fitness',
    frameCaption: 'NO EXCUSES. JUST PROGRESS.',
    frameSubcaption: 'City Centre, Dhanbad · Open All 7 Days',
  },
  highlights: [
    { value: '5:00 AM', label: 'Morning Opening' },
    { value: '10:00 PM', label: 'Evening Closing' },
    { value: '7 DAYS', label: 'Open Every Day' },
    { value: 'DHANBAD', label: 'City Centre Location' },
  ],
  about: {
    kicker: 'ABOUT ROYAL FITNESS · WHO WE ARE',
    headingMain: 'MORE THAN A GYM.',
    headingHighlight: "IT'S A LIFESTYLE.",
    storyParagraph1:
      'Welcome to Royal Fitness, located at City Centre, Dhanbad. Our goal is to provide a welcoming environment where fitness, dedication and consistency come together.',
    storyParagraph2:
      'Whether you are beginning your fitness journey or working towards new personal goals, Royal Fitness welcomes you.',
    image: GYM_IMAGES.aboutInterior,
    imageAlt: 'Luxury interior of Royal Fitness at City Centre, Dhanbad',
    imageCaptionTitle: 'City Centre · Dhanbad · Jharkhand',
    imageCaptionSubtitle:
      'Built for consistency, dedication, and everyday strength.',
    ctaLabel: 'DISCOVER OUR FITNESS WORLD',
    highlights: [
      {
        title: 'Fitness-focused environment',
        detail: 'Structured training space built for serious daily progress.',
      },
      {
        title: 'Convenient opening hours',
        detail: 'Train early or late from 5:00 AM to 10:00 PM.',
      },
      {
        title: 'Open every day',
        detail: 'Full 7-day weekly availability including weekends.',
      },
      {
        title: 'Membership options',
        detail: '1-year memberships starting from ₹25,000.',
      },
    ],
    missionKicker: 'PURPOSE & DIRECTION',
    missionSectionTitle: 'OUR',
    missionSectionHighlight: 'MISSION & VISION',
    missionTitle: 'OUR MISSION.',
    missionText:
      'To encourage people to make fitness a part of their everyday lifestyle and create a positive environment for fitness enthusiasts.',
    visionTitle: 'OUR VISION.',
    visionText:
      'To become a trusted fitness destination in Dhanbad where people can work towards their fitness goals with dedication and consistency.',
    philosophyKicker: 'OUR FITNESS PHILOSOPHY',
    philosophyHeading: 'YOUR BODY CAN ACHIEVE WHAT YOUR',
    philosophyHighlight: 'MIND BELIEVES.',
    philosophyDescription:
      'Every fitness journey begins with commitment. Stay consistent, challenge yourself and keep moving towards your goals.',
    philosophyImage: GYM_IMAGES.muscleDumbbell,
  },
  services: {
    kicker: 'OUR FITNESS SERVICES',
    headingMain: 'EXPLORE OUR',
    headingHighlight: 'FITNESS SERVICES.',
    subtitle:
      'Discover six core training categories designed to help you stay active, build strength, and work towards your fitness goals every day from 5:00 AM to 10:00 PM.',
    items: FITNESS_PROGRAMS.map((p) => ({ ...p, highlights: [...p.highlights] })),
  },
  whyChoose: {
    kicker: 'THE ROYAL STANDARD',
    headingMain: 'WHY CHOOSE',
    headingHighlight: 'ROYAL FITNESS?',
    items: [
      {
        number: '01',
        title: 'Convenient Gym Timings',
        description:
          'Train early or late with uninterrupted daily opening hours from 5:00 AM to 10:00 PM.',
      },
      {
        number: '02',
        title: 'Open 7 Days a Week',
        description:
          'Stay consistent every day of the week—Monday through Sunday—without weekend closures.',
      },
      {
        number: '03',
        title: 'Fitness-Focused Environment',
        description:
          'A disciplined space designed to support daily training effort and steady progress.',
      },
      {
        number: '04',
        title: 'City Centre Location',
        description:
          'Conveniently located right at City Centre, Dhanbad, Jharkhand for easy daily commuting.',
      },
    ],
  },
  membership: {
    kicker: 'ANNUAL MEMBERSHIP',
    headingMain: 'START YOUR FITNESS',
    headingHighlight: 'JOURNEY TODAY!',
    locationBadge: 'CITY CENTRE · DHANBAD',
    planName: BUSINESS_INFO.membershipHeadline,
    price: BUSINESS_INFO.startingPrice,
    priceSuffix: '/ YEAR ONWARDS',
    description:
      'Your journey towards a stronger and healthier lifestyle starts here.',
    ctaLabel: 'ENQUIRE NOW',
    features: [
      'One-Year Membership',
      'Gym Access',
      'Open 7 Days a Week',
      'Daily Timings: 5 AM – 10 PM',
    ],
  },
  gallery: {
    kicker: 'OUR FITNESS GALLERY',
    headingMain: 'EXPLORE OUR',
    headingHighlight: 'FITNESS GALLERY.',
    items: FULL_GALLERY_ITEMS.map((item) => ({ ...item })),
    momentsKicker: 'FEATURED MOMENTS',
    momentsHeadingMain: 'MOMENTS THAT',
    momentsHeadingHighlight: 'INSPIRE.',
    featuredMoments: [
      {
        title: 'TRAIN WITH PASSION.',
        subtitle: 'Focused daily effort in every set',
        image: GYM_IMAGES.heroAthletes,
        alt: 'Athlete training with passion under red gym lights',
      },
      {
        title: 'PUSH YOUR LIMITS.',
        subtitle: 'Progressive strength and conditioning',
        image: GYM_IMAGES.cardioRopes,
        alt: 'Athlete pushing limits with heavy battle ropes',
      },
      {
        title: 'STAY CONSISTENT.',
        subtitle: 'Open 7 days a week · 5:00 AM – 10:00 PM',
        image: GYM_IMAGES.muscleDumbbell,
        alt: 'Consistent dumbbell training at Royal Fitness',
      },
    ],
  },
  videoShowcase: {
    kicker: 'INSIDE THE TRAINING FLOOR',
    headingMain: 'WATCH YOUR FITNESS',
    headingHighlight: 'JOURNEY BEGIN.',
    title: 'ROYAL FITNESS WALKTHROUGH',
    subtitle: 'City Centre, Dhanbad · Video Showcase',
    thumbnailUrl: GYM_IMAGES.aboutInterior,
    videoUrl: '',
  },
  testimonials: {
    kicker: 'MEMBER STORIES · SAMPLE PREVIEW',
    headingMain: 'COMMUNITY',
    headingHighlight: 'EXPERIENCE',
    disclaimer: 'Sample layout placeholder — replace with verified member feedback',
    items: SAMPLE_TESTIMONIALS.map((t) => ({ ...t })),
  },
  ctaBanner: {
    kicker: 'ROYAL FITNESS · CITY CENTRE, DHANBAD',
    headingMain: 'YOUR FITNESS. YOUR STRENGTH.',
    headingHighlight: 'YOUR ROYAL JOURNEY.',
    description: 'Take the first step towards your fitness goals.',
    primaryBtnLabel: 'JOIN NOW',
    secondaryBtnLabel: 'CONTACT US',
  },
};

export function mergeWithDefaultCmsConfig(partial: Partial<SiteCmsConfig> | null | undefined): SiteCmsConfig {
  if (!partial || typeof partial !== 'object') {
    return structuredClone(DEFAULT_CMS_CONFIG);
  }
  return {
    theme: { ...DEFAULT_CMS_CONFIG.theme, ...(partial.theme ?? {}) },
    brand: { ...DEFAULT_CMS_CONFIG.brand, ...(partial.brand ?? {}) },
    contact: { ...DEFAULT_CMS_CONFIG.contact, ...(partial.contact ?? {}) },
    hero: { ...DEFAULT_CMS_CONFIG.hero, ...(partial.hero ?? {}) },
    highlights: Array.isArray(partial.highlights) && partial.highlights.length > 0
      ? partial.highlights
      : DEFAULT_CMS_CONFIG.highlights,
    about: {
      ...DEFAULT_CMS_CONFIG.about,
      ...(partial.about ?? {}),
      highlights: Array.isArray(partial.about?.highlights) && partial.about.highlights.length > 0
        ? partial.about.highlights
        : DEFAULT_CMS_CONFIG.about.highlights,
    },
    services: {
      ...DEFAULT_CMS_CONFIG.services,
      ...(partial.services ?? {}),
      items: Array.isArray(partial.services?.items)
        ? partial.services.items
        : DEFAULT_CMS_CONFIG.services.items,
    },
    whyChoose: {
      ...DEFAULT_CMS_CONFIG.whyChoose,
      ...(partial.whyChoose ?? {}),
      items: Array.isArray(partial.whyChoose?.items) && partial.whyChoose.items.length > 0
        ? partial.whyChoose.items
        : DEFAULT_CMS_CONFIG.whyChoose.items,
    },
    membership: {
      ...DEFAULT_CMS_CONFIG.membership,
      ...(partial.membership ?? {}),
      features: Array.isArray(partial.membership?.features)
        ? partial.membership.features
        : DEFAULT_CMS_CONFIG.membership.features,
    },
    gallery: {
      ...DEFAULT_CMS_CONFIG.gallery,
      ...(partial.gallery ?? {}),
      items: Array.isArray(partial.gallery?.items)
        ? partial.gallery.items
        : DEFAULT_CMS_CONFIG.gallery.items,
      featuredMoments: Array.isArray(partial.gallery?.featuredMoments) && partial.gallery.featuredMoments.length > 0
        ? partial.gallery.featuredMoments
        : DEFAULT_CMS_CONFIG.gallery.featuredMoments,
    },
    videoShowcase: {
      ...DEFAULT_CMS_CONFIG.videoShowcase,
      ...(partial.videoShowcase ?? {}),
    },
    testimonials: {
      ...DEFAULT_CMS_CONFIG.testimonials,
      ...(partial.testimonials ?? {}),
      items: Array.isArray(partial.testimonials?.items) && partial.testimonials.items.length > 0
        ? partial.testimonials.items
        : DEFAULT_CMS_CONFIG.testimonials.items,
    },
    ctaBanner: {
      ...DEFAULT_CMS_CONFIG.ctaBanner,
      ...(partial.ctaBanner ?? {}),
    },
  };
}
