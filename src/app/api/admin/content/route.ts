import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/supabase/server';

const ALLOWED_TABLES = new Set([
  'personal_profile',
  'education_entries',
  'interests',
  'fish_species',
  'aquarium_entries',
  'pet_entries',
  'social_links',
  'website_settings',
  'contact_messages',
]);

const BUCKET = 'portfolio-media';

export async function POST(request: Request) {
  const { supabase, adminRecord, isConfigured } = await getAuthenticatedAdmin();
  if (!isConfigured || !supabase) {
    return NextResponse.json({ error: 'Supabase not configured.' }, { status: 503 });
  }
  if (!adminRecord) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    table?: string;
    data?: Record<string, unknown>;
  } | null;

  if (!body?.table || !ALLOWED_TABLES.has(body.table) || !body.data) {
    return NextResponse.json({ error: 'Invalid table or payload.' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from(body.table)
    .insert(body.data)
    .select('*')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidateTag('portfolio-public', { expire: 0 });
  return NextResponse.json({ item: data }, { status: 201 });
}

export async function PATCH(request: Request) {
  const { supabase, adminRecord, isConfigured } = await getAuthenticatedAdmin();
  if (!isConfigured || !supabase) {
    return NextResponse.json({ error: 'Supabase not configured.' }, { status: 503 });
  }
  if (!adminRecord) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    table?: string;
    id?: string;
    data?: Record<string, unknown>;
  } | null;

  if (!body?.table || !ALLOWED_TABLES.has(body.table) || !body.id || !body.data) {
    return NextResponse.json(
      { error: 'Invalid table, id, or payload.' },
      { status: 400 },
    );
  }

  const { data, error } = await supabase
    .from(body.table)
    .update(body.data)
    .eq('id', body.id)
    .select('*')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidateTag('portfolio-public', { expire: 0 });
  return NextResponse.json({ item: data });
}

export async function DELETE(request: Request) {
  const { supabase, adminRecord, isConfigured } = await getAuthenticatedAdmin();
  if (!isConfigured || !supabase) {
    return NextResponse.json({ error: 'Supabase not configured.' }, { status: 503 });
  }
  if (!adminRecord) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    table?: string;
    id?: string;
  } | null;

  if (!body?.table || !ALLOWED_TABLES.has(body.table) || !body.id) {
    return NextResponse.json({ error: 'Invalid table or id.' }, { status: 400 });
  }

  // Clean up storage object if the table carries storage_path
  if (
    ['interests', 'fish_species', 'aquarium_entries', 'pet_entries'].includes(
      body.table,
    )
  ) {
    const { data: existing } = await supabase
      .from(body.table)
      .select('storage_path')
      .eq('id', body.id)
      .maybeSingle();

    const { error } = await supabase
      .from(body.table)
      .delete()
      .eq('id', body.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (existing?.storage_path) {
      await supabase.storage.from(BUCKET).remove([existing.storage_path]);
    }
  } else {
    const { error } = await supabase
      .from(body.table)
      .delete()
      .eq('id', body.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }

  revalidateTag('portfolio-public', { expire: 0 });
  return NextResponse.json({ ok: true });
}
