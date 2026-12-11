import { NextResponse } from 'next/server';
import { createPublicSupabaseClient } from '@/lib/supabase/server';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: 'Invalid request body.' },
      { status: 400 },
    );
  }

  // Honeypot anti-spam trap: bots filling the hidden field get a silent 200
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return NextResponse.json({
      message: 'Thank you — your message has been received.',
    });
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (name.length < 2 || name.length > 100) {
    return NextResponse.json(
      { error: 'Please enter a name between 2 and 100 characters.' },
      { status: 400 },
    );
  }

  if (!EMAIL_REGEX.test(email) || email.length > 160) {
    return NextResponse.json(
      { error: 'Please enter a valid email address.' },
      { status: 400 },
    );
  }

  if (subject.length < 2 || subject.length > 160) {
    return NextResponse.json(
      { error: 'Please enter a subject between 2 and 160 characters.' },
      { status: 400 },
    );
  }

  if (message.length < 10 || message.length > 3000) {
    return NextResponse.json(
      { error: 'Message must be between 10 and 3000 characters.' },
      { status: 400 },
    );
  }

  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      {
        error:
          'Backend database is not configured yet. Set Supabase credentials in .env.local to store contact submissions.',
      },
      { status: 503 },
    );
  }

  const { error } = await supabase.from('contact_messages').insert({
    name,
    email,
    subject,
    message,
    is_read: false,
  });

  if (error) {
    return NextResponse.json(
      { error: 'Unable to save your message right now. Please try again later.' },
      { status: 500 },
    );
  }

  return NextResponse.json(
    { message: 'Thank you — your message has been saved.' },
    { status: 201 },
  );
}
