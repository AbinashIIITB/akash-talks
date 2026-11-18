import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const envContent = fs.readFileSync('.env.local', 'utf8');
const env = {};
for (const line of envContent.split(/\r?\n/)) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('#')) continue;
  const idx = trimmed.indexOf('=');
  if (idx !== -1) {
    const key = trimmed.slice(0, idx).trim();
    const val = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
    env[key] = val;
  }
}

const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
const { data, error } = await supabase.from('leads').select('*').order('created_at', { ascending: false });

if (error) {
  console.error('Supabase query error:', error);
} else {
  console.log(`Total leads in Supabase: ${data.length}`);
  data.forEach((lead, i) => {
    console.log(`[${i+1}] Name: ${lead.first_name || lead.name} | Phone: ${lead.phone} | Email: ${lead.email} | Created: ${lead.created_at} | Status: ${lead.status}`);
  });
}
