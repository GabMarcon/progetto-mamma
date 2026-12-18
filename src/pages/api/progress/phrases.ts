import type { APIRoute } from 'astro';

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
    phraseId?: string;
    italianText?: string;
    portugueseText?: string;
    category?: string;
  };
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'JSON inválido.' }), { status: 400 });
  }

  const { phraseId, italianText, portugueseText, category } = body;
  if (!phraseId) {
    return new Response(JSON.stringify({ error: 'phraseId obrigatório.' }), { status: 400 });
  }

  const { data: existing } = await supabase
    .from('saved_phrases')
    .select('id')
    .eq('user_id', user.id)
    .eq('phrase_id', phraseId)
    .maybeSingle();

  if (existing) {
    await supabase.from('saved_phrases').delete().eq('id', existing.id);
    return new Response(JSON.stringify({ saved: false }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (!italianText || !portugueseText || !category) {
    return new Response(JSON.stringify({ error: 'Dados incompletos da frase.' }), { status: 400 });
  }

  const { error } = await supabase.from('saved_phrases').insert({
    user_id: user.id,
    phrase_id: phraseId,
    italian_text: italianText,
    portuguese_text: portugueseText,
    category,
  });

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }

  return new Response(JSON.stringify({ saved: true }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};
