import type { APIRoute } from 'astro';
import { recordStudyActivity } from '@/lib/supabase/server';

export const POST: APIRoute = async ({ request, locals }) => {
  const user = locals.user;
  const supabase = locals.supabase;

  if (!user || !supabase) {
    return new Response(JSON.stringify({ error: 'Não autenticada.' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let body: { track?: string; lessonSlug?: string; completed?: boolean };
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'JSON inválido.' }), { status: 400 });
  }

  const { track, lessonSlug, completed } = body;
  if (!lessonSlug || (track !== 'grammatica' && track !== 'viaggio')) {
    return new Response(JSON.stringify({ error: 'Parâmetros inválidos.' }), { status: 400 });
  }

  const now = new Date().toISOString();
  const payload: {
    user_id: string;
    track: string;
    lesson_slug: string;
    last_accessed_at: string;
    completed?: boolean;
    completed_at?: string | null;
  } = {
    user_id: user.id,
    track,
    lesson_slug: lessonSlug,
    last_accessed_at: now,
  };

  if (typeof completed === 'boolean') {
    payload.completed = completed;
    payload.completed_at = completed ? now : null;
  }

  const { data, error } = await supabase
    .from('lesson_progress')
    .upsert(payload, { onConflict: 'user_id,lesson_slug' })
    .select('*')
    .single();

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }

  if (completed) {
    await recordStudyActivity(supabase, user.id);
  }

  return new Response(JSON.stringify({ progress: data }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};
