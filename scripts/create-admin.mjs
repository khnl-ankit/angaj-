/**
 * Secure Initial Admin Bootstrap Script
 * -------------------------------------
 * Creates the initial administrator account in Supabase Auth AND inserts the
 * corresponding record into `public.admin_users`, without hardcoding any
 * credentials in frontend code.
 *
 * Usage:
 *   1. Ensure `.env.local` has NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY,
 *      INITIAL_ADMIN_EMAIL, INITIAL_ADMIN_PASSWORD, and INITIAL_ADMIN_NAME.
 *   2. Run: node scripts/create-admin.mjs
 */

import { createClient } from '@supabase/supabase-js';
import fs from 'node:fs';
import path from 'node:path';

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnvFile(path.resolve(process.cwd(), '.env.local'));
loadEnvFile(path.resolve(process.cwd(), '.env'));

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const email = process.env.INITIAL_ADMIN_EMAIL;
const password = process.env.INITIAL_ADMIN_PASSWORD;
const displayName = process.env.INITIAL_ADMIN_NAME || 'Portfolio Owner';

if (!supabaseUrl || !serviceRoleKey || !email || !password) {
  console.error(
    'Missing required environment variables: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, INITIAL_ADMIN_EMAIL, INITIAL_ADMIN_PASSWORD.',
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function bootstrapAdmin() {
  const { data: existingList, error: listError } =
    await supabase.auth.admin.listUsers();

  if (listError) {
    console.error('Failed to query Supabase Auth users:', listError.message);
    process.exit(1);
  }

  let authUser = existingList.users.find(
    (u) => u.email?.toLowerCase() === email.toLowerCase(),
  );

  if (!authUser) {
    const { data: created, error: createError } =
      await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { display_name: displayName },
      });

    if (createError || !created.user) {
      console.error('Failed to create admin user:', createError?.message);
      process.exit(1);
    }
    authUser = created.user;
    console.log(`Created Supabase Auth user for ${email}`);
  } else {
    console.log(`Auth user already exists for ${email}; linking admin_users row.`);
  }

  const { error: insertError } = await supabase.from('admin_users').upsert(
    {
      user_id: authUser.id,
      email,
      display_name: displayName,
      role: 'owner',
    },
    { onConflict: 'user_id' },
  );

  if (insertError) {
    console.error('Failed to upsert public.admin_users:', insertError.message);
    process.exit(1);
  }

  console.log(`Admin account ready for ${email} (role: owner).`);
}

bootstrapAdmin();
