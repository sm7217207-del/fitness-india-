import type { FullGalleryItem, GalleryFilterCategory, SampleTestimonial } from '../data/gymData';

export interface ThemeColorsConfig {
  background: string;
  surface: string;
  surfaceAlt: string;
  crimson: string;
  gold: string;
  textPrimary: string;
  textMuted: string;
}

export interface BrandConfig {
  nameFirst: string;
  nameAccent: string;
  tagline: string;
  useCustomLogo: boolean;
  logoUrl: string;
  announcementText: string;
  footerSummary: string;
  copyrightText: string;
}

export interface ContactConfig {
  phoneDisplay: string;
  whatsappNumber: string;
  address: string;
  locationShort: string;
  openingTime: string;
  closingTime: string;
  availability: string;
  mapEmbedUrl: string;
  mapExternalUrl: string;
  sectionKicker: string;
  sectionHeadingMain: string;
  sectionHeadingHighlight: string;
  sectionSubtitle: string;
  formHeadingMain: string;
  formHeadingHighlight: string;
  formBannerHeadingMain: string;
  formBannerHeadingHighlight: string;
  formBannerBody: string;
}

export interface HeroConfig {
  kicker: string;
  headingLine1: string;
  headingHighlight: string;
  description: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  image: string;
  imageAlt: string;
  frameCaption: string;
  frameSubcaption: string;
}

export interface HighlightCardConfig {
  value: string;
  label: string;
}

export interface AboutHighlightItem {
  title: string;
  detail: string;
}

export interface AboutConfig {
  kicker: string;
  headingMain: string;
  headingHighlight: string;
  storyParagraph1: string;
  storyParagraph2: string;
  image: string;
  imageAlt: string;
  imageCaptionTitle: string;
  imageCaptionSubtitle: string;
  ctaLabel: string;
  highlights: AboutHighlightItem[];
  missionKicker: string;
  missionSectionTitle: string;
  missionSectionHighlight: string;
  missionTitle: string;
  missionText: string;
  visionTitle: string;
  visionText: string;
  philosophyKicker: string;
  philosophyHeading: string;
  philosophyHighlight: string;
  philosophyDescription: string;
  philosophyImage: string;
}

export interface EditableServiceItem {
  id: string;
  indexLabel: string;
  title: string;
  shortDescription: string;
  focusSummary: string;
  highlights: string[];
  image: string;
  imageAlt: string;
}

export interface ServicesConfig {
  kicker: string;
  headingMain: string;
  headingHighlight: string;
  subtitle: string;
  items: EditableServiceItem[];
}

export interface WhyChooseItem {
  number: string;
  title: string;
  description: string;
}

export interface WhyChooseConfig {
  kicker: string;
  headingMain: string;
  headingHighlight: string;
  items: WhyChooseItem[];
}

export interface MembershipConfig {
  kicker: string;
  headingMain: string;
  headingHighlight: string;
  locationBadge: string;
  planName: string;
  price: string;
  priceSuffix: string;
  description: string;
  ctaLabel: string;
  features: string[];
}

export interface FeaturedMomentItem {
  title: string;
  subtitle: string;
  image: string;
  alt: string;
}

export interface GalleryConfig {
  kicker: string;
  headingMain: string;
  headingHighlight: string;
  items: Array<Omit<FullGalleryItem, 'filterCategory'> & {
    filterCategory: Exclude<GalleryFilterCategory, 'ALL PHOTOS'>;
  }>;
  momentsKicker: string;
  momentsHeadingMain: string;
  momentsHeadingHighlight: string;
  featuredMoments: FeaturedMomentItem[];
}

export interface VideoShowcaseConfig {
  kicker: string;
  headingMain: string;
  headingHighlight: string;
  title: string;
  subtitle: string;
  thumbnailUrl: string;
  videoUrl: string;
}

export interface TestimonialsConfig {
  kicker: string;
  headingMain: string;
  headingHighlight: string;
  disclaimer: string;
  items: SampleTestimonial[];
}

export interface CtaBannerConfig {
  kicker: string;
  headingMain: string;
  headingHighlight: string;
  description: string;
  primaryBtnLabel: string;
  secondaryBtnLabel: string;
}

export interface SiteCmsConfig {
  theme: ThemeColorsConfig;
  brand: BrandConfig;
  contact: ContactConfig;
  hero: HeroConfig;
  highlights: HighlightCardConfig[];
  about: AboutConfig;
  services: ServicesConfig;
  whyChoose: WhyChooseConfig;
  membership: MembershipConfig;
  gallery: GalleryConfig;
  videoShowcase: VideoShowcaseConfig;
  testimonials: TestimonialsConfig;
  ctaBanner: CtaBannerConfig;
}
