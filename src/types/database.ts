export type ThemeMode = 'dark' | 'light';

export type InterestCategory = 'aquarium' | 'pets' | 'gaming' | 'other';
export type GallerySpan = 'standard' | 'wide' | 'tall';
export type PublishStatus = 'published' | 'draft';

export interface PersonalProfile {
  id: string;
  full_name: string;
  initials: string;
  hero_line_1: string;
  hero_line_2: string;
  hero_intro: string;
  portrait_url: string | null;
  portrait_storage_path: string | null;
  location: string;
  bio_intro: string;
  personal_background: string;
  hobbies_summary: string;
  personality_summary: string;
  ambitions_summary: string;
  is_published: boolean;
  updated_at?: string;
}

export interface EducationEntry {
  id: string;
  level: string;
  institution: string;
  stream: string | null;
  period: string | null;
  description: string | null;
  is_published: boolean;
  sort_order: number;
  updated_at?: string;
}

export interface InterestEntry {
  id: string;
  category: InterestCategory;
  title: string;
  subtitle: string | null;
  description: string;
  highlights: string[];
  image_url: string | null;
  storage_path: string | null;
  is_published: boolean;
  sort_order: number;
  updated_at?: string;
}

export interface GalleryCategory {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  sort_order: number;
}

export interface GalleryImage {
  id: string;
  category_id: string | null;
  category?: GalleryCategory | null;
  title: string;
  caption: string | null;
  description: string | null;
  image_url: string;
  storage_path: string | null;
  layout_span: GallerySpan;
  status: PublishStatus;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface FishSpecies {
  id: string;
  common_name: string;
  scientific_name: string | null;
  description: string;
  care_info: string | null;
  tank_zone: string | null;
  temperament: string | null;
  image_url: string | null;
  storage_path: string | null;
  is_published: boolean;
  sort_order: number;
  updated_at?: string;
}

export interface AquariumEntry {
  id: string;
  title: string;
  tank_specs: string | null;
  lighting: string | null;
  filtration: string | null;
  aquascape_notes: string | null;
  experience_story: string | null;
  image_url: string | null;
  storage_path: string | null;
  is_published: boolean;
  sort_order: number;
  updated_at?: string;
}

export interface PetEntry {
  id: string;
  name: string;
  species_type: string;
  description: string;
  care_notes: string | null;
  story: string | null;
  image_url: string | null;
  storage_path: string | null;
  is_published: boolean;
  sort_order: number;
  updated_at?: string;
}

export interface SocialLink {
  id: string;
  platform: string;
  label: string;
  handle: string | null;
  url: string;
  is_published: boolean;
  sort_order: number;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface WebsiteSettings {
  id: string;
  site_title: string;
  site_description: string;
  initials: string;
  profile_photo_url: string | null;
  contact_email: string;
  seo_title: string;
  seo_description: string;
  default_theme: ThemeMode;
  gallery_columns: number;
  updated_at?: string;
}

export interface PublicPortfolioPayload {
  isConfigured: boolean;
  profile: PersonalProfile;
  education: EducationEntry[];
  interests: InterestEntry[];
  categories: GalleryCategory[];
  gallery: GalleryImage[];
  fishSpecies: FishSpecies[];
  aquariums: AquariumEntry[];
  pets: PetEntry[];
  socialLinks: SocialLink[];
  settings: WebsiteSettings;
}
