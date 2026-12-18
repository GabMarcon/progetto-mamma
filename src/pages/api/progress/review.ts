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

  let body: { quizSlug?: string; questionId?: string; correct?: boolean };
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'JSON inválido.' }), { status: 400 });
  }

  const { quizSlug, questionId, correct } = body;
  if (!quizSlug || !questionId || typeof correct !== 'boolean') {
    return new Response(JSON.stringify({ error: 'Parâmetros inválidos.' }), { status: 400 });
  }

  const now = new Date().toISOString();
  const { data: existing } = await supabase
    .from('review_queue')
    .select('*')
    .eq('user_id', user.id)
    .eq('quiz_slug', quizSlug)
    .eq('question_id', questionId)
    .maybeSingle();

  if (!existing) {
    if (!correct) {
      await supabase.from('review_queue').insert({
        user_id: user.id,
        quiz_slug: quizSlug,
        question_id: questionId,
        wrong_count: 1,
        consecutive_correct: 0,
        mastered: false,
        last_reviewed_at: now,
      });
    }
  } else if (correct) {
    const nextConsecutive = existing.consecutive_correct + 1;
    await supabase
      .from('review_queue')
      .update({
        consecutive_correct: nextConsecutive,
        mastered: nextConsecutive >= 2,
        last_reviewed_at: now,
      })
      .eq('id', existing.id);
  } else {
    await supabase
      .from('review_queue')
      .update({
        wrong_count: existing.wrong_count + 1,
        consecutive_correct: 0,
        mastered: false,
        last_reviewed_at: now,
      })
      .eq('id', existing.id);
  }

  await recordStudyActivity(supabase, user.id);

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};
