-- Explicitly grant schema & table privileges required by Supabase Data API
-- (RLS policies on every table still enforce published-only public reads and admin-only writes)

GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT ON
  public.personal_profile,
  public.education_entries,
  public.interests,
  public.gallery_categories,
  public.gallery_images,
  public.fish_species,
  public.aquarium_entries,
  public.pet_entries,
  public.social_links,
  public.website_settings
TO anon, authenticated;

GRANT INSERT ON public.contact_messages TO anon, authenticated;

GRANT SELECT ON public.admin_users TO authenticated;

GRANT INSERT, UPDATE, DELETE ON
  public.personal_profile,
  public.education_entries,
  public.interests,
  public.gallery_categories,
  public.gallery_images,
  public.fish_species,
  public.aquarium_entries,
  public.pet_entries,
  public.social_links,
  public.website_settings
TO authenticated;

GRANT SELECT, UPDATE, DELETE ON public.contact_messages TO authenticated;
