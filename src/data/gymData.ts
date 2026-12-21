export const BUSINESS_INFO = {
  name: 'ROYAL FITNESS',
  locationShort: 'City Centre, Dhanbad',
  address: 'City Centre, Dhanbad, Jharkhand, India',
  phoneDisplay: '8456945612',
  phoneHref: 'tel:+918456945612',
  whatsappNumber: '918456945612',
  whatsappDisplay: '+91 8456945612',
  openingTime: '5:00 AM',
  closingTime: '10:00 PM',
  hoursFull: 'Monday to Sunday: 5:00 AM – 10:00 PM',
  hoursShort: '5 AM – 10 PM',
  availability: 'Open 7 Days a Week',
  startingPrice: '₹25,000',
  startingPriceNumber: 25000,
  membershipHeadline: 'ROYAL ANNUAL MEMBERSHIP',
  membershipPriceLabel: '₹25,000 / YEAR ONWARDS',
  mapEmbedUrl:
    'https://www.google.com/maps?q=City+Centre+Dhanbad+Jharkhand+India&output=embed',
  mapExternalUrl:
    'https://www.google.com/maps/search/?api=1&query=City+Centre+Dhanbad+Jharkhand+India',
} as const;

export const GYM_IMAGES = {
  heroAthletes: '/src/assets/images/hero_gym_athletes_1796973584506.jpg',
  aboutInterior: '/src/assets/images/about_gym_interior_1796973584844.jpg',
  strengthBarbell: '/src/assets/images/strength_barbell_rack_1796973585510.jpg',
  cardioRopes: '/src/assets/images/cardio_battle_ropes_1796973585552.jpg',
  muscleDumbbell: '/src/assets/images/muscle_dumbbell_training_1796973585315.jpg',
  equipmentLifestyle: '/src/assets/images/fitness_equipment_lifestyle_1796973584712.jpg',
} as const;

export interface FitnessProgram {
  id: string;
  indexLabel: string;
  title: string;
  shortDescription: string;
  focusSummary: string;
  highlights: string[];
  image: string;
  imageAlt: string;
}

export const FITNESS_PROGRAMS: FitnessProgram[] = [
  {
    id: 'strength-training',
    indexLabel: '01',
    title: 'Strength Training',
    shortDescription:
      'Build foundational power, core stability, and progressive compound strength in a focused training floor.',
    focusSummary:
      'Structured compound movements designed to steadily increase lifting capacity, posture, and functional power across every session.',
    highlights: [
      'Compound barbell and rack progressions',
      'Core stability and posture alignment',
      'Consistent daily floor access from 5:00 AM – 10:00 PM',
    ],
    image: GYM_IMAGES.strengthBarbell,
    imageAlt: 'Heavy Olympic barbell and calibrated plates on a squat rack at Royal Fitness',
  },
  {
    id: 'weight-training',
    indexLabel: '02',
    title: 'Weight Training',
    shortDescription:
      'Structured free-weight and resistance routines tailored for steady progression and balanced physique development.',
    focusSummary:
      'Dedicated free-weight zones with dumbbells, barbells, and plate-loaded stations built for disciplined progressive overload.',
    highlights: [
      'Full-body and split resistance routines',
      'Balanced upper and lower body development',
      'Open 7 days a week for uninterrupted schedules',
    ],
    image: GYM_IMAGES.aboutInterior,
    imageAlt: 'Free weights and power racks inside Royal Fitness Dhanbad',
  },
  {
    id: 'cardio-training',
    indexLabel: '03',
    title: 'Cardio Training',
    shortDescription:
      'Boost stamina, cardiovascular endurance, and daily energy levels through high-output conditioning workouts.',
    focusSummary:
      'High-energy conditioning blocks combining steady-state endurance and interval work to elevate heart health and stamina.',
    highlights: [
      'Endurance and metabolic conditioning',
      'Battle ropes and cardio machine intervals',
      'Morning and evening session flexibility',
    ],
    image: GYM_IMAGES.cardioRopes,
    imageAlt: 'Athlete performing battle rope cardio conditioning in red and gold lighting',
  },
  {
    id: 'muscle-building',
    indexLabel: '04',
    title: 'Muscle Building',
    shortDescription:
      'Targeted hypertrophy training built around disciplined volume, controlled form, and consistent progression.',
    focusSummary:
      'Focused hypertrophy splits targeting major muscle groups with controlled tempo, isolation work, and steady recovery discipline.',
    highlights: [
      'Targeted muscle hypertrophy splits',
      'Controlled form and tempo emphasis',
      'Structured progression across the year',
    ],
    image: GYM_IMAGES.muscleDumbbell,
    imageAlt: 'Focused dumbbell muscle building workout in a dark luxury gym',
  },
  {
    id: 'general-fitness',
    indexLabel: '05',
    title: 'General Fitness',
    shortDescription:
      'Balanced daily movement combining mobility, conditioning, and resistance work for everyday vitality.',
    focusSummary:
      'Well-rounded routines ideal for beginners and regular movers seeking better mobility, stamina, and daily physical confidence.',
    highlights: [
      'Accessible entry for new members',
      'Mobility, balance, and everyday stamina',
      'Flexible daily timings between 5 AM and 10 PM',
    ],
    image: GYM_IMAGES.equipmentLifestyle,
    imageAlt: 'Kettlebells, benches, and cable stations in a clean fitness training zone',
  },
  {
    id: 'personal-fitness-guidance',
    indexLabel: '06',
    title: 'Personal Fitness Guidance',
    shortDescription:
      'Dedicated workout structure, routine planning, and goal-oriented guidance aligned to your individual pace.',
    focusSummary:
      'Individualized attention on exercise selection, routine consistency, and practical goal tracking so every visit stays purposeful.',
    highlights: [
      'Individual goal alignment and routine structure',
      'Focus on exercise form and steady consistency',
      'Tailored pacing for beginners and returning athletes',
    ],
    image: GYM_IMAGES.heroAthletes,
    imageAlt: 'Athlete training under focused spotlighting in a dark gym setting',
  },
];

export interface GalleryItem {
  id: string;
  category:
    | 'Gym Interior'
    | 'Strength Training'
    | 'Cardio Workout'
    | 'Weight Training'
    | 'Fitness Equipment'
    | 'Workout Lifestyle';
  title: string;
  caption: string;
  image: string;
  imageAlt: string;
  aspectClass: string;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gallery-interior',
    category: 'Gym Interior',
    title: 'Gym Interior',
    caption: 'Architectural dark training floor with free-weight racks and ambient red-gold lighting.',
    image: GYM_IMAGES.aboutInterior,
    imageAlt: 'Royal Fitness gym interior with black power racks and dumbbell rows',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'gallery-strength',
    category: 'Strength Training',
    title: 'Strength Training',
    caption: 'Focused barbell squat and compound strength sessions under dramatic gym lighting.',
    image: GYM_IMAGES.heroAthletes,
    imageAlt: 'Athletes performing barbell squats and heavy strength work',
    aspectClass: 'aspect-[4/5]',
  },
  {
    id: 'gallery-cardio',
    category: 'Cardio Workout',
    title: 'Cardio Workout',
    caption: 'High-intensity battle rope and conditioning intervals for stamina and endurance.',
    image: GYM_IMAGES.cardioRopes,
    imageAlt: 'Cardio conditioning session with heavy battle ropes',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'gallery-weights',
    category: 'Weight Training',
    title: 'Weight Training',
    caption: 'Calibrated iron plates and Olympic barbells ready for heavy progressive strength sets.',
    image: GYM_IMAGES.strengthBarbell,
    imageAlt: 'Olympic barbell loaded with iron weight plates',
    aspectClass: 'aspect-[4/5]',
  },
  {
    id: 'gallery-equipment',
    category: 'Fitness Equipment',
    title: 'Fitness Equipment',
    caption: 'Kettlebell racks, cable crossover rigs, and adjustable benches maintained for daily training.',
    image: GYM_IMAGES.equipmentLifestyle,
    imageAlt: 'Kettlebells and cable training equipment in dark gym environment',
    aspectClass: 'aspect-[16/10]',
  },
  {
    id: 'gallery-lifestyle',
    category: 'Workout Lifestyle',
    title: 'Workout Lifestyle',
    caption: 'Daily discipline, controlled dumbbell work, and consistency 7 days a week.',
    image: GYM_IMAGES.muscleDumbbell,
    imageAlt: 'Athlete focused on dumbbell curl workout',
    aspectClass: 'aspect-[4/3]',
  },
];

export type GalleryFilterCategory =
  | 'ALL PHOTOS'
  | 'GYM INTERIOR'
  | 'STRENGTH TRAINING'
  | 'CARDIO WORKOUT'
  | 'WEIGHT TRAINING'
  | 'FITNESS LIFESTYLE';

export interface FullGalleryItem {
  id: string;
  title: string;
  filterCategory: Exclude<GalleryFilterCategory, 'ALL PHOTOS'>;
  caption: string;
  image: string;
  imageAlt: string;
  aspectClass: string;
  objectPositionClass?: string;
}

// Replace `image` paths below with real Royal Fitness City Centre, Dhanbad photographs anytime.
export const FULL_GALLERY_ITEMS: FullGalleryItem[] = [
  {
    id: 'full-1',
    title: 'Gym Interior',
    filterCategory: 'GYM INTERIOR',
    caption: 'Architectural dark training floor with power racks and ambient red-gold lighting.',
    image: GYM_IMAGES.aboutInterior,
    imageAlt: 'Royal Fitness gym interior at City Centre, Dhanbad',
    aspectClass: 'aspect-[4/3]',
    objectPositionClass: 'object-center',
  },
  {
    id: 'full-2',
    title: 'Strength Training',
    filterCategory: 'STRENGTH TRAINING',
    caption: 'Heavy barbell squats and compound lifts in dramatic red spotlighting.',
    image: GYM_IMAGES.heroAthletes,
    imageAlt: 'Athlete performing heavy barbell strength training',
    aspectClass: 'aspect-[4/5]',
    objectPositionClass: 'object-center',
  },
  {
    id: 'full-3',
    title: 'Modern Fitness Equipment',
    filterCategory: 'GYM INTERIOR',
    caption: 'Kettlebell racks, cable crossover stations, and benches ready for daily sessions.',
    image: GYM_IMAGES.equipmentLifestyle,
    imageAlt: 'Modern gym kettlebells and cable fitness equipment',
    aspectClass: 'aspect-[4/3]',
    objectPositionClass: 'object-left',
  },
  {
    id: 'full-4',
    title: 'Cardio Workout',
    filterCategory: 'CARDIO WORKOUT',
    caption: 'High-output battle rope conditioning and endurance intervals.',
    image: GYM_IMAGES.cardioRopes,
    imageAlt: 'Athlete performing cardio workout with heavy battle ropes',
    aspectClass: 'aspect-[3/4]',
    objectPositionClass: 'object-center',
  },
  {
    id: 'full-5',
    title: 'Barbell Training',
    filterCategory: 'WEIGHT TRAINING',
    caption: 'Loaded Olympic barbells and calibrated iron plates for progressive overload.',
    image: GYM_IMAGES.strengthBarbell,
    imageAlt: 'Olympic barbell loaded with iron weight plates',
    aspectClass: 'aspect-[4/3]',
    objectPositionClass: 'object-center',
  },
  {
    id: 'full-6',
    title: 'Dumbbell Workout',
    filterCategory: 'WEIGHT TRAINING',
    caption: 'Focused upper-body hypertrophy and controlled dumbbell resistance work.',
    image: GYM_IMAGES.muscleDumbbell,
    imageAlt: 'Focused dumbbell workout at Royal Fitness',
    aspectClass: 'aspect-[4/5]',
    objectPositionClass: 'object-top',
  },
  {
    id: 'full-7',
    title: 'Muscle Building',
    filterCategory: 'STRENGTH TRAINING',
    caption: 'Structured hypertrophy sets building lean strength and symmetry.',
    image: GYM_IMAGES.muscleDumbbell,
    imageAlt: 'Muscle building training session with dumbbells',
    aspectClass: 'aspect-square',
    objectPositionClass: 'object-center',
  },
  {
    id: 'full-8',
    title: 'Training Environment',
    filterCategory: 'GYM INTERIOR',
    caption: 'Clean, focused gym atmosphere open 7 days a week from 5:00 AM to 10:00 PM.',
    image: GYM_IMAGES.aboutInterior,
    imageAlt: 'Wide architectural view of Royal Fitness training environment',
    aspectClass: 'aspect-[16/10]',
    objectPositionClass: 'object-right',
  },
  {
    id: 'full-9',
    title: 'Workout Activities',
    filterCategory: 'CARDIO WORKOUT',
    caption: 'Dynamic conditioning circuits and active endurance training.',
    image: GYM_IMAGES.cardioRopes,
    imageAlt: 'Dynamic cardio conditioning workout activity',
    aspectClass: 'aspect-[4/3]',
    objectPositionClass: 'object-left',
  },
  {
    id: 'full-10',
    title: 'Bodybuilding',
    filterCategory: 'WEIGHT TRAINING',
    caption: 'Dedicated heavy lifting zones built for serious physique goals.',
    image: GYM_IMAGES.strengthBarbell,
    imageAlt: 'Heavy iron plates and squat rack for bodybuilding',
    aspectClass: 'aspect-[4/5]',
    objectPositionClass: 'object-left',
  },
  {
    id: 'full-11',
    title: 'Fitness Lifestyle',
    filterCategory: 'FITNESS LIFESTYLE',
    caption: 'Everyday discipline and consistency at City Centre, Dhanbad.',
    image: GYM_IMAGES.equipmentLifestyle,
    imageAlt: 'Athlete training on cable machine in dark gym',
    aspectClass: 'aspect-[4/3]',
    objectPositionClass: 'object-right',
  },
  {
    id: 'full-12',
    title: 'Fitness Motivation',
    filterCategory: 'FITNESS LIFESTYLE',
    caption: 'Chalk dust, focus, and steady progression session after session.',
    image: GYM_IMAGES.heroAthletes,
    imageAlt: 'Focused athletes training together in dramatic gym lighting',
    aspectClass: 'aspect-[16/10]',
    objectPositionClass: 'object-top',
  },
];

export interface SampleTestimonial {
  id: string;
  label: string;
  quote: string;
  attribution: string;
  context: string;
}

export const SAMPLE_TESTIMONIALS: SampleTestimonial[] = [
  {
    id: 'sample-1',
    label: 'Sample Placeholder 01',
    quote:
      'Placeholder layout text: Reserve this space for a verified Royal Fitness Dhanbad member story highlighting consistent early-morning 5:00 AM training routines.',
    attribution: 'Sample Member Entry — Morning Batch',
    context: 'Sample Content · Replace with verified member feedback',
  },
  {
    id: 'sample-2',
    label: 'Sample Placeholder 02',
    quote:
      'Placeholder layout text: Showcase an authentic annual member reflection on strength progression, weekend availability, and disciplined workout focus.',
    attribution: 'Sample Member Entry — Annual Membership',
    context: 'Sample Content · Replace with verified member feedback',
  },
  {
    id: 'sample-3',
    label: 'Sample Placeholder 03',
    quote:
      'Placeholder layout text: Feature verified City Centre, Dhanbad feedback about balancing work schedules with 5:00 AM to 10:00 PM daily access.',
    attribution: 'Sample Member Entry — Evening Training',
    context: 'Sample Content · Replace with verified member feedback',
  },
];
