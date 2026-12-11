-- =============================================================================
-- Underwater Personal Portfolio + Private Admin CMS
-- Complete PostgreSQL Schema, Triggers, Row Level Security & Storage Policies
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE SCHEMA IF NOT EXISTS private;

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- -----------------------------------------------------------------------------
-- 1. ADMIN USERS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL DEFAULT 'Administrator',
  role TEXT NOT NULL DEFAULT 'owner' CHECK (role IN ('owner', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_admin_users_updated_at
  BEFORE UPDATE ON public.admin_users
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION private.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT (select auth.uid()) IS NOT NULL
    AND EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE user_id = (select auth.uid())
    );
$$;

REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO authenticated;
REVOKE ALL ON FUNCTION private.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.is_admin() TO authenticated;

-- -----------------------------------------------------------------------------
-- 2. PERSONAL PROFILE
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.personal_profile (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL DEFAULT '[Your Name]',
  initials TEXT NOT NULL DEFAULT 'YN',
  hero_line_1 TEXT NOT NULL DEFAULT 'CURIOUS BY NATURE.',
  hero_line_2 TEXT NOT NULL DEFAULT 'ALWAYS EXPLORING.',
  hero_intro TEXT NOT NULL DEFAULT 'A student, an animal lover, and someone who enjoys discovering new things.',
  portrait_url TEXT,
  portrait_storage_path TEXT,
  location TEXT NOT NULL DEFAULT '[City, Country]',
  bio_intro TEXT NOT NULL DEFAULT 'A +2 student curious about living ecosystems, quiet observation, and thoughtful creative work.',
  personal_background TEXT NOT NULL DEFAULT '[Share your personal background and what sparks your curiosity.]',
  hobbies_summary TEXT NOT NULL DEFAULT '[Add your favourite hobbies — aquarium keeping, caring for pets, Mobile Legends, photography, and learning.]',
  personality_summary TEXT NOT NULL DEFAULT '[Describe your personality in a few honest sentences.]',
  ambitions_summary TEXT NOT NULL DEFAULT '[Share your future ambitions and what you hope to study or build next.]',
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_personal_profile_updated_at
  BEFORE UPDATE ON public.personal_profile
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 3. EDUCATION ENTRIES
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.education_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  level TEXT NOT NULL,
  institution TEXT NOT NULL,
  stream TEXT,
  period TEXT,
  description TEXT,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_education_entries_updated_at
  BEFORE UPDATE ON public.education_entries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 4. INTERESTS (Aquarium, Pets, Gaming, Other)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.interests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL CHECK (category IN ('aquarium', 'pets', 'gaming', 'other')),
  title TEXT NOT NULL,
  subtitle TEXT,
  description TEXT NOT NULL,
  highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
  image_url TEXT,
  storage_path TEXT,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_interests_updated_at
  BEFORE UPDATE ON public.interests
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 5. GALLERY CATEGORIES
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.gallery_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_gallery_categories_updated_at
  BEFORE UPDATE ON public.gallery_categories
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 6. GALLERY IMAGES
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.gallery_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES public.gallery_categories(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  caption TEXT,
  description TEXT,
  image_url TEXT NOT NULL,
  storage_path TEXT,
  layout_span TEXT NOT NULL DEFAULT 'standard' CHECK (layout_span IN ('standard', 'wide', 'tall')),
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'draft')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gallery_images_category_id
  ON public.gallery_images(category_id);

CREATE INDEX IF NOT EXISTS idx_gallery_images_status_sort
  ON public.gallery_images(status, sort_order, created_at DESC);

CREATE TRIGGER trg_gallery_images_updated_at
  BEFORE UPDATE ON public.gallery_images
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 7. FISH SPECIES
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.fish_species (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  common_name TEXT NOT NULL,
  scientific_name TEXT,
  description TEXT NOT NULL,
  care_info TEXT,
  tank_zone TEXT,
  temperament TEXT,
  image_url TEXT,
  storage_path TEXT,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_fish_species_updated_at
  BEFORE UPDATE ON public.fish_species
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 8. AQUARIUM ENTRIES
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.aquarium_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  tank_specs TEXT,
  lighting TEXT,
  filtration TEXT,
  aquascape_notes TEXT,
  experience_story TEXT,
  image_url TEXT,
  storage_path TEXT,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_aquarium_entries_updated_at
  BEFORE UPDATE ON public.aquarium_entries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 9. PET INFORMATION
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.pet_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  species_type TEXT NOT NULL,
  description TEXT NOT NULL,
  care_notes TEXT,
  story TEXT,
  image_url TEXT,
  storage_path TEXT,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_pet_entries_updated_at
  BEFORE UPDATE ON public.pet_entries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 10. SOCIAL LINKS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.social_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  platform TEXT NOT NULL,
  label TEXT NOT NULL,
  handle TEXT,
  url TEXT NOT NULL,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_social_links_updated_at
  BEFORE UPDATE ON public.social_links
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 11. CONTACT MESSAGES
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 12. WEBSITE SETTINGS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.website_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_title TEXT NOT NULL DEFAULT 'Personal Portfolio — Curious by Nature',
  site_description TEXT NOT NULL DEFAULT 'An editorial personal portfolio exploring aquariums, nature, animals, and everyday curiosity.',
  initials TEXT NOT NULL DEFAULT 'YN',
  profile_photo_url TEXT,
  contact_email TEXT NOT NULL DEFAULT 'hello@yourdomain.com',
  seo_title TEXT NOT NULL DEFAULT 'Personal Portfolio | Student · Aquarist · Explorer',
  seo_description TEXT NOT NULL DEFAULT 'A minimalist underwater personal portfolio featuring aquarium photography, pet stories, and personal explorations.',
  default_theme TEXT NOT NULL DEFAULT 'dark' CHECK (default_theme IN ('dark', 'light')),
  gallery_columns INTEGER NOT NULL DEFAULT 3 CHECK (gallery_columns BETWEEN 2 AND 4),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_website_settings_updated_at
  BEFORE UPDATE ON public.website_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =============================================================================
-- ROW LEVEL SECURITY (RLS) — Single permissive policy per role/command
-- =============================================================================

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.personal_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fish_species ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aquarium_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pet_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_settings ENABLE ROW LEVEL SECURITY;

-- Admin Users
CREATE POLICY "Admins read admin_users"
  ON public.admin_users FOR SELECT
  TO authenticated
  USING ((select private.is_admin()));

-- Personal Profile
CREATE POLICY "Read published profile or admin"
  ON public.personal_profile FOR SELECT
  TO anon, authenticated
  USING (is_published = TRUE OR (select private.is_admin()));

CREATE POLICY "Admins insert personal_profile"
  ON public.personal_profile FOR INSERT
  TO authenticated
  WITH CHECK ((select private.is_admin()));

CREATE POLICY "Admins update personal_profile"
  ON public.personal_profile FOR UPDATE
  TO authenticated
  USING ((select private.is_admin()))
  WITH CHECK ((select private.is_admin()));

CREATE POLICY "Admins delete personal_profile"
  ON public.personal_profile FOR DELETE
  TO authenticated
  USING ((select private.is_admin()));

-- Education Entries
CREATE POLICY "Read published education or admin"
  ON public.education_entries FOR SELECT
  TO anon, authenticated
  USING (is_published = TRUE OR (select private.is_admin()));

CREATE POLICY "Admins insert education_entries"
  ON public.education_entries FOR INSERT
  TO authenticated
  WITH CHECK ((select private.is_admin()));

CREATE POLICY "Admins update education_entries"
  ON public.education_entries FOR UPDATE
  TO authenticated
  USING ((select private.is_admin()))
  WITH CHECK ((select private.is_admin()));

CREATE POLICY "Admins delete education_entries"
  ON public.education_entries FOR DELETE
  TO authenticated
  USING ((select private.is_admin()));

-- Interests
CREATE POLICY "Read published interests or admin"
  ON public.interests FOR SELECT
  TO anon, authenticated
  USING (is_published = TRUE OR (select private.is_admin()));

CREATE POLICY "Admins insert interests"
  ON public.interests FOR INSERT
  TO authenticated
  WITH CHECK ((select private.is_admin()));

CREATE POLICY "Admins update interests"
  ON public.interests FOR UPDATE
  TO authenticated
  USING ((select private.is_admin()))
  WITH CHECK ((select private.is_admin()));

CREATE POLICY "Admins delete interests"
  ON public.interests FOR DELETE
  TO authenticated
  USING ((select private.is_admin()));

-- Gallery Categories
CREATE POLICY "Read gallery_categories"
  ON public.gallery_categories FOR SELECT
  TO anon, authenticated
  USING (TRUE);

CREATE POLICY "Admins insert gallery_categories"
  ON public.gallery_categories FOR INSERT
  TO authenticated
  WITH CHECK ((select private.is_admin()));

CREATE POLICY "Admins update gallery_categories"
  ON public.gallery_categories FOR UPDATE
  TO authenticated
  USING ((select private.is_admin()))
  WITH CHECK ((select private.is_admin()));

CREATE POLICY "Admins delete gallery_categories"
  ON public.gallery_categories FOR DELETE
  TO authenticated
  USING ((select private.is_admin()));

-- Gallery Images
CREATE POLICY "Read published gallery_images or admin"
  ON public.gallery_images FOR SELECT
  TO anon, authenticated
  USING (status = 'published' OR (select private.is_admin()));

CREATE POLICY "Admins insert gallery_images"
  ON public.gallery_images FOR INSERT
  TO authenticated
  WITH CHECK ((select private.is_admin()));

CREATE POLICY "Admins update gallery_images"
  ON public.gallery_images FOR UPDATE
  TO authenticated
  USING ((select private.is_admin()))
  WITH CHECK ((select private.is_admin()));

CREATE POLICY "Admins delete gallery_images"
  ON public.gallery_images FOR DELETE
  TO authenticated
  USING ((select private.is_admin()));

-- Fish Species
CREATE POLICY "Read published fish_species or admin"
  ON public.fish_species FOR SELECT
  TO anon, authenticated
  USING (is_published = TRUE OR (select private.is_admin()));

CREATE POLICY "Admins insert fish_species"
  ON public.fish_species FOR INSERT
  TO authenticated
  WITH CHECK ((select private.is_admin()));

CREATE POLICY "Admins update fish_species"
  ON public.fish_species FOR UPDATE
  TO authenticated
  USING ((select private.is_admin()))
  WITH CHECK ((select private.is_admin()));

CREATE POLICY "Admins delete fish_species"
  ON public.fish_species FOR DELETE
  TO authenticated
  USING ((select private.is_admin()));

-- Aquarium Entries
CREATE POLICY "Read published aquarium_entries or admin"
  ON public.aquarium_entries FOR SELECT
  TO anon, authenticated
  USING (is_published = TRUE OR (select private.is_admin()));

CREATE POLICY "Admins insert aquarium_entries"
  ON public.aquarium_entries FOR INSERT
  TO authenticated
  WITH CHECK ((select private.is_admin()));

CREATE POLICY "Admins update aquarium_entries"
  ON public.aquarium_entries FOR UPDATE
  TO authenticated
  USING ((select private.is_admin()))
  WITH CHECK ((select private.is_admin()));

CREATE POLICY "Admins delete aquarium_entries"
  ON public.aquarium_entries FOR DELETE
  TO authenticated
  USING ((select private.is_admin()));

-- Pet Entries
CREATE POLICY "Read published pet_entries or admin"
  ON public.pet_entries FOR SELECT
  TO anon, authenticated
  USING (is_published = TRUE OR (select private.is_admin()));

CREATE POLICY "Admins insert pet_entries"
  ON public.pet_entries FOR INSERT
  TO authenticated
  WITH CHECK ((select private.is_admin()));

CREATE POLICY "Admins update pet_entries"
  ON public.pet_entries FOR UPDATE
  TO authenticated
  USING ((select private.is_admin()))
  WITH CHECK ((select private.is_admin()));

CREATE POLICY "Admins delete pet_entries"
  ON public.pet_entries FOR DELETE
  TO authenticated
  USING ((select private.is_admin()));

-- Social Links
CREATE POLICY "Read published social_links or admin"
  ON public.social_links FOR SELECT
  TO anon, authenticated
  USING (is_published = TRUE OR (select private.is_admin()));

CREATE POLICY "Admins insert social_links"
  ON public.social_links FOR INSERT
  TO authenticated
  WITH CHECK ((select private.is_admin()));

CREATE POLICY "Admins update social_links"
  ON public.social_links FOR UPDATE
  TO authenticated
  USING ((select private.is_admin()))
  WITH CHECK ((select private.is_admin()));

CREATE POLICY "Admins delete social_links"
  ON public.social_links FOR DELETE
  TO authenticated
  USING ((select private.is_admin()));

-- Contact Messages
CREATE POLICY "Anyone can submit contact_messages"
  ON public.contact_messages FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    length(trim(name)) >= 2
    AND length(trim(email)) >= 5
    AND length(trim(subject)) >= 2
    AND length(trim(message)) >= 10
    AND is_read = FALSE
  );

CREATE POLICY "Admins read contact_messages"
  ON public.contact_messages FOR SELECT
  TO authenticated
  USING ((select private.is_admin()));

CREATE POLICY "Admins update contact_messages"
  ON public.contact_messages FOR UPDATE
  TO authenticated
  USING ((select private.is_admin()))
  WITH CHECK ((select private.is_admin()));

CREATE POLICY "Admins delete contact_messages"
  ON public.contact_messages FOR DELETE
  TO authenticated
  USING ((select private.is_admin()));

-- Website Settings
CREATE POLICY "Read website_settings"
  ON public.website_settings FOR SELECT
  TO anon, authenticated
  USING (TRUE);

CREATE POLICY "Admins insert website_settings"
  ON public.website_settings FOR INSERT
  TO authenticated
  WITH CHECK ((select private.is_admin()));

CREATE POLICY "Admins update website_settings"
  ON public.website_settings FOR UPDATE
  TO authenticated
  USING ((select private.is_admin()))
  WITH CHECK ((select private.is_admin()));

CREATE POLICY "Admins delete website_settings"
  ON public.website_settings FOR DELETE
  TO authenticated
  USING ((select private.is_admin()));

-- =============================================================================
-- SUPABASE STORAGE BUCKET & POLICIES
-- =============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'portfolio-media',
  'portfolio-media',
  TRUE,
  10485760,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read portfolio-media"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'portfolio-media');

CREATE POLICY "Admins upload portfolio-media"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'portfolio-media' AND (select private.is_admin()));

CREATE POLICY "Admins update portfolio-media"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'portfolio-media' AND (select private.is_admin()))
  WITH CHECK (bucket_id = 'portfolio-media' AND (select private.is_admin()));

CREATE POLICY "Admins delete portfolio-media"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'portfolio-media' AND (select private.is_admin()));

-- =============================================================================
-- DEFAULT SEED DATA (Editable anytime from /admin)
-- =============================================================================
INSERT INTO public.gallery_categories (slug, name, description, sort_order) VALUES
  ('personal', 'Personal', 'Personal portraits and everyday student life', 1),
  ('aquarium', 'Aquarium', 'Planted tanks, aquascapes, and lighting setups', 2),
  ('fish', 'Fish', 'Freshwater tropical species and close-up studies', 3),
  ('pets', 'Pets', 'Animal companions and pet care moments', 4),
  ('nature', 'Nature', 'Outdoor exploration, water, and quiet landscapes', 5),
  ('gaming', 'Gaming', 'Occasional Mobile Legends hobby highlights', 6),
  ('other', 'Other', 'Creative studies and miscellaneous moments', 7)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.personal_profile (
  full_name, initials, hero_line_1, hero_line_2, hero_intro
)
SELECT
  '[Your Name]',
  'YN',
  'CURIOUS BY NATURE.',
  'ALWAYS EXPLORING.',
  'A student, an animal lover, and someone who enjoys discovering new things.'
WHERE NOT EXISTS (SELECT 1 FROM public.personal_profile);

INSERT INTO public.website_settings (
  site_title, initials, contact_email
)
SELECT
  'Portfolio — Curious by Nature',
  'YN',
  'hello@yourdomain.com'
WHERE NOT EXISTS (SELECT 1 FROM public.website_settings);

INSERT INTO public.education_entries (level, institution, stream, period, description, sort_order)
SELECT
  '+2 Higher Secondary',
  '[Your School / College Name]',
  '[Your Academic Stream]',
  '[Year – Present]',
  'Focused on building strong fundamentals while balancing studies with aquarium keeping, animal care, and curiosity-driven learning.',
  1
WHERE NOT EXISTS (SELECT 1 FROM public.education_entries);
