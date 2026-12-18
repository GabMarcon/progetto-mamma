import { createServerClient, parseCookieHeader } from '@supabase/ssr';
import type { AstroCookies } from 'astro';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

export function isSupabaseConfigured(): boolean {
  const url = import.meta.env.PUBLIC_SUPABASE_URL;
  const key = import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  return Boolean(url && key && !url.includes('seu-projeto'));
}

export function createSupabaseServerClient(
  request: Request,
  cookies: AstroCookies,
  responseHeaders?: Headers
): SupabaseClient<Database> {
  const supabaseUrl = import.meta.env.PUBLIC_SUPABASE_URL;
  const supabaseKey = import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  return createServerClient<Database>(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        const parsed = parseCookieHeader(request.headers.get('Cookie') ?? '');
        return parsed.map(({ name, value }) => ({ name, value: value ?? '' }));
      },
      setAll(cookiesToSet, cacheHeaders) {
        cookiesToSet.forEach(({ name, value, options }) => {
          cookies.set(name, value, {
            path: '/',
            ...options,
          });
        });
        if (responseHeaders && cacheHeaders) {
          Object.entries(cacheHeaders).forEach(([key, value]) => {
            responseHeaders.set(key, value);
          });
        }
      },
    },
  });
}

/**
 * Atualiza a ofensiva diária (streak) da Adriana quando ela estuda ou pratica.
 */
export async function recordStudyActivity(
  supabase: SupabaseClient<Database>,
  userId: string
): Promise<void> {
  const todayStr = new Date().toISOString().slice(0, 10); // YYYY-MM-DD (UTC)

  const { data: existing } = await supabase
    .from('profiles')
    .select('current_streak, longest_streak, last_study_date, display_name')
    .eq('user_id', userId)
    .maybeSingle();

  if (!existing) {
    await supabase.from('profiles').insert({
      user_id: userId,
      display_name: 'Adriana',
      current_streak: 1,
      longest_streak: 1,
      last_study_date: todayStr,
    });
    return;
  }

  if (existing.last_study_date === todayStr) {
    return; // Já contabilizado hoje
  }

  const yesterday = new Date();
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const yesterdayStr = yesterday.toISOString().slice(0, 10);

  const nextStreak =
    existing.last_study_date === yesterdayStr ? existing.current_streak + 1 : 1;
  const nextLongest = Math.max(existing.longest_streak, nextStreak);

  await supabase
    .from('profiles')
    .update({
      current_streak: nextStreak,
      longest_streak: nextLongest,
      last_study_date: todayStr,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', userId);
}
