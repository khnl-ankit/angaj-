import { NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/supabase/server';

export async function GET() {
  const { supabase, adminRecord, isConfigured } = await getAuthenticatedAdmin();

  if (!isConfigured || !supabase) {
    return NextResponse.json(
      { error: 'Supabase is not configured.' },
      { status: 503 },
    );
  }

  if (!adminRecord) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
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
    messagesRes,
  ] = await Promise.all([
    supabase.from('personal_profile').select('*').limit(1).maybeSingle(),
    supabase
      .from('education_entries')
      .select('*')
      .order('sort_order', { ascending: true }),
    supabase
      .from('interests')
      .select('*')
      .order('sort_order', { ascending: true }),
    supabase
      .from('gallery_categories')
      .select('*')
      .order('sort_order', { ascending: true }),
    supabase
      .from('gallery_images')
      .select('*, category:gallery_categories(*)')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false }),
    supabase
      .from('fish_species')
      .select('*')
      .order('sort_order', { ascending: true }),
    supabase
      .from('aquarium_entries')
      .select('*')
      .order('sort_order', { ascending: true }),
    supabase
      .from('pet_entries')
      .select('*')
      .order('sort_order', { ascending: true }),
    supabase
      .from('social_links')
      .select('*')
      .order('sort_order', { ascending: true }),
    supabase.from('website_settings').select('*').limit(1).maybeSingle(),
    supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false }),
  ]);

  return NextResponse.json({
    admin: adminRecord,
    profile: profileRes.data ?? null,
    education: educationRes.data ?? [],
    interests: interestsRes.data ?? [],
    categories: categoriesRes.data ?? [],
    gallery: galleryRes.data ?? [],
    fishSpecies: fishRes.data ?? [],
    aquariums: aquariumRes.data ?? [],
    pets: petsRes.data ?? [],
    socialLinks: socialRes.data ?? [],
    settings: settingsRes.data ?? null,
    messages: messagesRes.data ?? [],
  });
}
