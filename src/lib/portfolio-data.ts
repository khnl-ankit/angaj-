import { cacheLife, cacheTag } from 'next/cache';
import { createPublicSupabaseClient } from '@/lib/supabase/server';
import type {
  AquariumEntry,
  EducationEntry,
  FishSpecies,
  GalleryCategory,
  GalleryImage,
  InterestEntry,
  PersonalProfile,
  PetEntry,
  PublicPortfolioPayload,
  SocialLink,
  WebsiteSettings,
} from '@/types/database';

const DEFAULT_PROFILE: PersonalProfile = {
  id: 'default-profile',
  full_name: '[NAME]',
  initials: 'YN',
  hero_line_1: 'CURIOUS BY NATURE.',
  hero_line_2: 'ALWAYS EXPLORING.',
  hero_intro:
    'A student, an animal lover, and someone who enjoys discovering new things.',
  portrait_url: '/images/portrait-placeholder.jpg',
  portrait_storage_path: null,
  location: '[Location Placeholder]',
  bio_intro:
    'A +2 student learning to balance quiet observation—both beside a planted aquarium and inside everyday curiosity.',
  personal_background:
    '[Edit your personal background in /admin: share where you are growing up, what keeps you curious, and how your interests started.]',
  hobbies_summary:
    '[Edit your hobbies in /admin: freshwater fish keeping, aquarium care, caring for animals, photography, and occasional Mobile Legends matches.]',
  personality_summary:
    '[Edit your personality note in /admin: calm, observant, detail-oriented, and always eager to learn something new.]',
  ambitions_summary:
    '[Edit your future ambitions in /admin: share what you hope to study after +2 and the creative or technical paths you want to explore.]',
  is_published: true,
};

const DEFAULT_SETTINGS: WebsiteSettings = {
  id: 'default-settings',
  site_title: 'Portfolio — Curious by Nature',
  site_description:
    'An editorial personal portfolio exploring aquariums, fish keeping, animals, and personal curiosity.',
  initials: 'YN',
  profile_photo_url: '/images/portrait-placeholder.jpg',
  contact_email: 'hello@yourdomain.com',
  seo_title: 'Personal Portfolio — Curious by Nature',
  seo_description:
    'A minimalist underwater personal portfolio featuring aquarium photography, fish care, pet stories, and personal explorations.',
  default_theme: 'dark',
  gallery_columns: 3,
};

const DEFAULT_EDUCATION: EducationEntry[] = [
  {
    id: 'edu-1',
    level: '+2 Higher Secondary',
    institution: '[Your School / College Name]',
    stream: '[Your Stream — Editable in Admin]',
    period: '[Academic Period]',
    description:
      'Currently pursuing +2 studies while cultivating steady habits in research, patience, and everyday creativity.',
    is_published: true,
    sort_order: 1,
  },
];

const DEFAULT_INTERESTS: InterestEntry[] = [
  {
    id: 'int-aquarium',
    category: 'aquarium',
    title: 'Aquarium & Fish Keeping',
    subtitle: 'Living Freshwater Ecosystems',
    description:
      'Understanding water chemistry, beneficial bacteria, plant nutrition, and creating calm underwater habitats where freshwater fish thrive naturally.',
    highlights: [
      'Natural planted aquascapes & driftwood layouts',
      'Weekly water parameters & gentle filtration care',
      'Observing natural fish schooling and fin behavior',
    ],
    image_url: '/images/aquarium-showcase.jpg',
    storage_path: null,
    is_published: true,
    sort_order: 1,
  },
  {
    id: 'int-pets',
    category: 'pets',
    title: 'Animals & Pet Care',
    subtitle: 'Companionship & Observation',
    description:
      'Caring for pets teaches consistency, gentle attention, and respect for every creature—from quiet fish tanks to everyday animal companions.',
    highlights: [
      '[Add favourite animals in /admin]',
      '[Share personal pet-care routines & memories]',
      '[Upload pet photography via Photo Manager]',
    ],
    image_url: null,
    storage_path: null,
    is_published: true,
    sort_order: 2,
  },
  {
    id: 'int-gaming',
    category: 'gaming',
    title: 'Mobile Legends',
    subtitle: 'Personal Hobby · Strategy & Teamwork',
    description:
      'In spare time, Mobile Legends is a fun way to unwind with friends—enjoying quick tactical decisions, hero mechanics, and team coordination.',
    highlights: [
      '[Favourite Heroes — editable in /admin]',
      '[Favourite Roles or Modes — editable in /admin]',
      '[Memorable casual matches with friends]',
    ],
    image_url: null,
    storage_path: null,
    is_published: true,
    sort_order: 3,
  },
];

const DEFAULT_CATEGORIES: GalleryCategory[] = [
  { id: 'cat-personal', slug: 'personal', name: 'Personal', description: null, sort_order: 1 },
  { id: 'cat-aquarium', slug: 'aquarium', name: 'Aquarium', description: null, sort_order: 2 },
  { id: 'cat-fish', slug: 'fish', name: 'Fish', description: null, sort_order: 3 },
  { id: 'cat-pets', slug: 'pets', name: 'Pets', description: null, sort_order: 4 },
  { id: 'cat-nature', slug: 'nature', name: 'Nature', description: null, sort_order: 5 },
  { id: 'cat-gaming', slug: 'gaming', name: 'Gaming', description: null, sort_order: 6 },
  { id: 'cat-other', slug: 'other', name: 'Other', description: null, sort_order: 7 },
];

const DEFAULT_AQUARIUMS: AquariumEntry[] = [
  {
    id: 'aq-1',
    title: '[Planted Aquarium Setup — Editable]',
    tank_specs: '[Tank Size & Glass Specs]',
    lighting: '[Full-Spectrum Freshwater LED]',
    filtration: '[Gentle Biological Filtration]',
    aquascape_notes:
      'Natural river stones, driftwood hardscape, and slow-growing aquatic plants arranged for serene sightlines.',
    experience_story:
      '[Edit this entry in /admin -> Aquarium & Fish to share your own tank photos, setup notes, and personal experiences.]',
    image_url: '/images/aquarium-showcase.jpg',
    storage_path: null,
    is_published: true,
    sort_order: 1,
  },
];

const DEFAULT_FISH_SPECIES: FishSpecies[] = [
  {
    id: 'fish-1',
    common_name: '[Favourite Fish Species #1]',
    scientific_name: '[Scientific Name Optional]',
    description:
      'Placeholder entry for a favourite freshwater fish species. Add real observations, colors, and behavior notes from the admin dashboard.',
    care_info:
      'Consistent water temperature, cycled biological filtration, and peaceful tankmates keep freshwater fish active and vibrant.',
    tank_zone: 'Midwater',
    temperament: 'Peaceful',
    image_url: '/images/aquarium-showcase.jpg',
    storage_path: null,
    is_published: true,
    sort_order: 1,
  },
];

const DEFAULT_PETS: PetEntry[] = [
  {
    id: 'pet-1',
    name: '[Pet Companion Name]',
    species_type: '[Animal / Pet Type]',
    description:
      'Add a short introduction and photo for your pets from /admin -> Pet Management.',
    care_notes: '[Daily care habits and routine]',
    story: '[A favourite memory or story with this pet.]',
    image_url: null,
    storage_path: null,
    is_published: true,
    sort_order: 1,
  },
];

const DEFAULT_GALLERY: GalleryImage[] = [
  {
    id: 'gal-1',
    category_id: 'cat-aquarium',
    category: DEFAULT_CATEGORIES[1],
    title: 'Morning Light Through the Tank',
    caption: 'Planted freshwater study · Editable in /admin',
    description:
      'Sample editorial frame. Upload real photographs through the private /admin Photo Manager.',
    image_url: '/images/aquarium-showcase.jpg',
    storage_path: null,
    layout_span: 'wide',
    status: 'published',
    sort_order: 1,
  },
  {
    id: 'gal-2',
    category_id: 'cat-personal',
    category: DEFAULT_CATEGORIES[0],
    title: 'Portrait Frame Placeholder',
    caption: 'Personal study · Replace with your own photograph',
    description:
      'Upload personal portraits, nature walks, pet photos, or aquarium close-ups from /admin.',
    image_url: '/images/portrait-placeholder.jpg',
    storage_path: null,
    layout_span: 'standard',
    status: 'published',
    sort_order: 2,
  },
];

const DEFAULT_SOCIAL_LINKS: SocialLink[] = [
  {
    id: 'soc-1',
    platform: 'Instagram',
    label: 'Instagram',
    handle: '@[your_handle]',
    url: 'https://instagram.com',
    is_published: true,
    sort_order: 1,
  },
  {
    id: 'soc-2',
    platform: 'YouTube',
    label: 'YouTube',
    handle: '[Channel Placeholder]',
    url: 'https://youtube.com',
    is_published: true,
    sort_order: 2,
  },
];

export async function getPublicPortfolioData(): Promise<PublicPortfolioPayload> {
  'use cache';
  cacheTag('portfolio-public');
  cacheLife('minutes');

  const supabase = createPublicSupabaseClient();

  if (!supabase) {
    return {
      isConfigured: false,
      profile: DEFAULT_PROFILE,
      education: DEFAULT_EDUCATION,
      interests: DEFAULT_INTERESTS,
      categories: DEFAULT_CATEGORIES,
      gallery: DEFAULT_GALLERY,
      fishSpecies: DEFAULT_FISH_SPECIES,
      aquariums: DEFAULT_AQUARIUMS,
      pets: DEFAULT_PETS,
      socialLinks: DEFAULT_SOCIAL_LINKS,
      settings: DEFAULT_SETTINGS,
    };
  }

  const [
    profileRes,
    educationRes,
    interestsRes,
    categoriesRes,
    galleryRes,
    fishRes,
    aquariumRes,
    petsRes,
    socialRes,
    settingsRes,
  ] = await Promise.all([
    supabase
      .from('personal_profile')
      .select('*')
      .eq('is_published', true)
      .limit(1)
      .maybeSingle(),
    supabase
      .from('education_entries')
      .select('*')
      .eq('is_published', true)
      .order('sort_order', { ascending: true }),
    supabase
      .from('interests')
      .select('*')
      .eq('is_published', true)
      .order('sort_order', { ascending: true }),
    supabase
      .from('gallery_categories')
      .select('*')
      .order('sort_order', { ascending: true }),
    supabase
      .from('gallery_images')
      .select('*, category:gallery_categories(*)')
      .eq('status', 'published')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false }),
    supabase
      .from('fish_species')
      .select('*')
      .eq('is_published', true)
      .order('sort_order', { ascending: true }),
    supabase
      .from('aquarium_entries')
      .select('*')
      .eq('is_published', true)
      .order('sort_order', { ascending: true }),
    supabase
      .from('pet_entries')
      .select('*')
      .eq('is_published', true)
      .order('sort_order', { ascending: true }),
    supabase
      .from('social_links')
      .select('*')
      .eq('is_published', true)
      .order('sort_order', { ascending: true }),
    supabase.from('website_settings').select('*').limit(1).maybeSingle(),
  ]);

  const categories =
    categoriesRes.data && categoriesRes.data.length > 0
      ? (categoriesRes.data as GalleryCategory[])
      : DEFAULT_CATEGORIES;

  const profile = (profileRes.data as PersonalProfile | null) ?? DEFAULT_PROFILE;
  const settings = (settingsRes.data as WebsiteSettings | null) ?? DEFAULT_SETTINGS;

  return {
    isConfigured: true,
    profile,
    education:
      educationRes.data && educationRes.data.length > 0
        ? (educationRes.data as EducationEntry[])
        : DEFAULT_EDUCATION,
    interests:
      interestsRes.data && interestsRes.data.length > 0
        ? (interestsRes.data as InterestEntry[]).map((row) => ({
            ...row,
            highlights: Array.isArray(row.highlights) ? row.highlights : [],
          }))
        : DEFAULT_INTERESTS,
    categories,
    gallery: (galleryRes.data as GalleryImage[] | null) ?? [],
    fishSpecies: (fishRes.data as FishSpecies[] | null) ?? [],
    aquariums: (aquariumRes.data as AquariumEntry[] | null) ?? [],
    pets: (petsRes.data as PetEntry[] | null) ?? [],
    socialLinks: (socialRes.data as SocialLink[] | null) ?? [],
    settings,
  };
}
