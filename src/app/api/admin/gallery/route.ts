import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/supabase/server';

const BUCKET = 'portfolio-media';

export async function POST(request: Request) {
  const { supabase, adminRecord, isConfigured } = await getAuthenticatedAdmin();
  if (!isConfigured || !supabase) {
    return NextResponse.json({ error: 'Supabase not configured.' }, { status: 503 });
  }
  if (!adminRecord) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!body || typeof body.title !== 'string' || typeof body.image_url !== 'string') {
    return NextResponse.json(
      { error: 'title and image_url are required.' },
      { status: 400 },
    );
  }

  const insertPayload = {
    category_id:
      typeof body.category_id === 'string' && body.category_id
        ? body.category_id
        : null,
    title: body.title.trim(),
    caption: typeof body.caption === 'string' ? body.caption.trim() || null : null,
    description:
      typeof body.description === 'string' ? body.description.trim() || null : null,
    image_url: body.image_url,
    storage_path:
      typeof body.storage_path === 'string' ? body.storage_path : null,
    layout_span:
      body.layout_span === 'wide' || body.layout_span === 'tall'
        ? body.layout_span
        : 'standard',
    status: body.status === 'draft' ? 'draft' : 'published',
    sort_order: typeof body.sort_order === 'number' ? body.sort_order : 0,
  };

  const { data, error } = await supabase
    .from('gallery_images')
    .insert(insertPayload)
    .select('*, category:gallery_categories(*)')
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

  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!body) {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
  }

  // Batch reorder support: { reorder: [{ id, sort_order }] }
  if (Array.isArray(body.reorder)) {
    const updates = body.reorder.filter(
      (r): r is { id: string; sort_order: number } =>
        Boolean(r) &&
        typeof r.id === 'string' &&
        typeof r.sort_order === 'number',
    );

    await Promise.all(
      updates.map((u) =>
        supabase
          .from('gallery_images')
          .update({ sort_order: u.sort_order })
          .eq('id', u.id),
      ),
    );

    revalidateTag('portfolio-public', { expire: 0 });
    return NextResponse.json({ ok: true });
  }

  if (typeof body.id !== 'string') {
    return NextResponse.json({ error: 'id is required.' }, { status: 400 });
  }

  const updateFields: Record<string, unknown> = {};
  if (typeof body.title === 'string') updateFields.title = body.title.trim();
  if (typeof body.caption === 'string' || body.caption === null) {
    updateFields.caption =
      typeof body.caption === 'string' ? body.caption.trim() || null : null;
  }
  if (typeof body.description === 'string' || body.description === null) {
    updateFields.description =
      typeof body.description === 'string'
        ? body.description.trim() || null
        : null;
  }
  if (typeof body.category_id === 'string' || body.category_id === null) {
    updateFields.category_id = body.category_id || null;
  }
  if (
    body.layout_span === 'standard' ||
    body.layout_span === 'wide' ||
    body.layout_span === 'tall'
  ) {
    updateFields.layout_span = body.layout_span;
  }
  if (body.status === 'published' || body.status === 'draft') {
    updateFields.status = body.status;
  }
  if (typeof body.sort_order === 'number') {
    updateFields.sort_order = body.sort_order;
  }

  const { data, error } = await supabase
    .from('gallery_images')
    .update(updateFields)
    .eq('id', body.id)
    .select('*, category:gallery_categories(*)')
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

  const body = (await request.json().catch(() => null)) as { id?: string } | null;
  if (!body?.id) {
    return NextResponse.json({ error: 'id is required.' }, { status: 400 });
  }

  const { data: existing } = await supabase
    .from('gallery_images')
    .select('id, storage_path')
    .eq('id', body.id)
    .maybeSingle();

  const { error } = await supabase
    .from('gallery_images')
    .delete()
    .eq('id', body.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (existing?.storage_path) {
    await supabase.storage.from(BUCKET).remove([existing.storage_path]);
  }

  revalidateTag('portfolio-public', { expire: 0 });
  return NextResponse.json({ ok: true });
}
