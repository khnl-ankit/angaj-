import { NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/supabase/server';

const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
]);
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB
const BUCKET = 'portfolio-media';

export async function POST(request: Request) {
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

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: 'Invalid multipart upload.' },
      { status: 400 },
    );
  }

  const file = formData.get('file');
  const folderRaw = formData.get('folder');
  const folder =
    typeof folderRaw === 'string'
      ? folderRaw.replace(/[^a-z0-9-_]/gi, '') || 'uploads'
      : 'uploads';

  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Missing file field.' }, { status: 400 });
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json(
      {
        error:
          'Unsupported file type. Upload JPEG, PNG, WEBP, or AVIF images only.',
      },
      { status: 400 },
    );
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: 'File exceeds the 10 MB maximum size limit.' },
      { status: 400 },
    );
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const safeBase = file.name
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-z0-9-_]/gi, '-')
    .slice(0, 48)
    .toLowerCase();
  const storagePath = `${folder}/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}-${safeBase || 'image'}.${ext}`;

  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(storagePath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json(
      { error: uploadError.message || 'Storage upload failed.' },
      { status: 500 },
    );
  }

  const { data: urlData } = supabase.storage
    .from(BUCKET)
    .getPublicUrl(storagePath);

  return NextResponse.json(
    {
      publicUrl: urlData.publicUrl,
      storagePath,
    },
    { status: 201 },
  );
}

export async function DELETE(request: Request) {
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

  const body = (await request.json().catch(() => ({}))) as {
    storagePath?: string;
  };
  if (!body.storagePath || typeof body.storagePath !== 'string') {
    return NextResponse.json(
      { error: 'storagePath is required.' },
      { status: 400 },
    );
  }

  const { error } = await supabase.storage
    .from(BUCKET)
    .remove([body.storagePath]);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
