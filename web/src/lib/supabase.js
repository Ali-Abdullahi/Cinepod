// Supabase browser client + api() helper that calls our Express server with the user's login token.
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

const SERVER = import.meta.env.VITE_SERVER_URL || 'http://localhost:4000';

export async function api(path, options = {}) {
  const { data } = await supabase.auth.getSession();
  const res = await fetch(SERVER + path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${data.session?.access_token}`,
      ...options.headers,
    },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`);
  return body;
}
