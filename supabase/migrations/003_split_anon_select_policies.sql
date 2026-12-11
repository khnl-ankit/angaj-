-- Split anon SELECT policies from authenticated SELECT policies so `anon`
-- never evaluates `private.is_admin()` (keeping `private` schema restricted
-- strictly to `authenticated`).

DO $$
DECLARE
  t TEXT;
BEGIN
  -- Tables with `is_published`
  FOREACH t IN ARRAY ARRAY[
    'personal_profile',
    'education_entries',
    'interests',
    'fish_species',
    'aquarium_entries',
    'pet_entries',
    'social_links'
  ]
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS "Read published %s or admin" ON public.%I', replace(t, '_entries', ''), t);
  END LOOP;
END $$;

DROP POLICY IF EXISTS "Read published profile or admin" ON public.personal_profile;
DROP POLICY IF EXISTS "Read published education or admin" ON public.education_entries;
DROP POLICY IF EXISTS "Read published interests or admin" ON public.interests;
DROP POLICY IF EXISTS "Read published gallery_images or admin" ON public.gallery_images;
DROP POLICY IF EXISTS "Read published fish_species or admin" ON public.fish_species;
DROP POLICY IF EXISTS "Read published aquarium_entries or admin" ON public.aquarium_entries;
DROP POLICY IF EXISTS "Read published pet_entries or admin" ON public.pet_entries;
DROP POLICY IF EXISTS "Read published social_links or admin" ON public.social_links;

-- Anon read policies (no private.is_admin() call)
CREATE POLICY "Anon read published personal_profile" ON public.personal_profile FOR SELECT TO anon USING (is_published = TRUE);
CREATE POLICY "Anon read published education_entries" ON public.education_entries FOR SELECT TO anon USING (is_published = TRUE);
CREATE POLICY "Anon read published interests" ON public.interests FOR SELECT TO anon USING (is_published = TRUE);
CREATE POLICY "Anon read published gallery_images" ON public.gallery_images FOR SELECT TO anon USING (status = 'published');
CREATE POLICY "Anon read published fish_species" ON public.fish_species FOR SELECT TO anon USING (is_published = TRUE);
CREATE POLICY "Anon read published aquarium_entries" ON public.aquarium_entries FOR SELECT TO anon USING (is_published = TRUE);
CREATE POLICY "Anon read published pet_entries" ON public.pet_entries FOR SELECT TO anon USING (is_published = TRUE);
CREATE POLICY "Anon read published social_links" ON public.social_links FOR SELECT TO anon USING (is_published = TRUE);

-- Authenticated read policies (published or verified admin)
CREATE POLICY "Auth read published personal_profile or admin" ON public.personal_profile FOR SELECT TO authenticated USING (is_published = TRUE OR (select private.is_admin()));
CREATE POLICY "Auth read published education_entries or admin" ON public.education_entries FOR SELECT TO authenticated USING (is_published = TRUE OR (select private.is_admin()));
CREATE POLICY "Auth read published interests or admin" ON public.interests FOR SELECT TO authenticated USING (is_published = TRUE OR (select private.is_admin()));
CREATE POLICY "Auth read published gallery_images or admin" ON public.gallery_images FOR SELECT TO authenticated USING (status = 'published' OR (select private.is_admin()));
CREATE POLICY "Auth read published fish_species or admin" ON public.fish_species FOR SELECT TO authenticated USING (is_published = TRUE OR (select private.is_admin()));
CREATE POLICY "Auth read published aquarium_entries or admin" ON public.aquarium_entries FOR SELECT TO authenticated USING (is_published = TRUE OR (select private.is_admin()));
CREATE POLICY "Auth read published pet_entries or admin" ON public.pet_entries FOR SELECT TO authenticated USING (is_published = TRUE OR (select private.is_admin()));
CREATE POLICY "Auth read published social_links or admin" ON public.social_links FOR SELECT TO authenticated USING (is_published = TRUE OR (select private.is_admin()));
