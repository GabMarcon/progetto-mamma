import type { APIRoute } from 'astro';
import { recordStudyActivity } from '@/lib/supabase/server';

interface QuestionResult {
  questionId: string;
  correct: boolean;
  quizSlug?: string;
}

export const POST: APIRoute = async ({ request, locals }) => {
  const user = locals.user;
  const supabase = locals.supabase;

  if (!user || !supabase) {
    return new Response(JSON.stringify({ error: 'Não autenticada.' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let body: {
    quizSlug?: string;
    score?: number;
    totalQuestions?: number;
    results?: QuestionResult[];
  };
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'JSON inválido.' }), { status: 400 });
  }

  const { quizSlug, score, totalQuestions, results = [] } = body;
  if (
    !quizSlug ||
    typeof score !== 'number' ||
    typeof totalQuestions !== 'number' ||
    totalQuestions <= 0
  ) {
    return new Response(JSON.stringify({ error: 'Parâmetros inválidos.' }), { status: 400 });
  }

  const now = new Date().toISOString();

  // 1. Registra a tentativa completa do quiz
  const { error: attemptError } = await supabase.from('quiz_attempts').insert({
    user_id: user.id,
    quiz_slug: quizSlug,
    score,
    total_questions: totalQuestions,
    details: results.map((r) => ({
      questionId: r.questionId,
      correct: r.correct,
      ...(r.quizSlug ? { quizSlug: r.quizSlug } : {}),
    })),
    completed_at: now,
  });

  if (attemptError) {
    return new Response(JSON.stringify({ error: attemptError.message }), { status: 500 });
  }

  // 2. Atualiza a fila inteligente de revisão (review_queue)
  if (results.length > 0) {
    const { data: existingQueue } = await supabase
      .from('review_queue')
      .select('*')
      .eq('user_id', user.id);

    const existingMap = new Map(
      (existingQueue ?? []).map((row) => [`${row.quiz_slug}::${row.question_id}`, row])
    );

    for (const item of results) {
      const targetQuizSlug = item.quizSlug ?? quizSlug;
      const key = `${targetQuizSlug}::${item.questionId}`;
      const prev = existingMap.get(key);

      if (!item.correct) {
        if (prev) {
          await supabase
            .from('review_queue')
            .update({
              wrong_count: prev.wrong_count + 1,
              consecutive_correct: 0,
              mastered: false,
              last_reviewed_at: now,
            })
            .eq('id', prev.id);
        } else {
          await supabase.from('review_queue').insert({
            user_id: user.id,
            quiz_slug: targetQuizSlug,
            question_id: item.questionId,
            wrong_count: 1,
            consecutive_correct: 0,
            mastered: false,
            last_reviewed_at: now,
          });
        }
      } else if (prev && !prev.mastered) {
        const nextConsecutive = prev.consecutive_correct + 1;
        await supabase
          .from('review_queue')
          .update({
            consecutive_correct: nextConsecutive,
            mastered: nextConsecutive >= 2,
            last_reviewed_at: now,
          })
          .eq('id', prev.id);
      }
    }
  }

  // 3. Atualiza streak diário
  await recordStudyActivity(supabase, user.id);

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};
