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

  let body: {
    italianText?: string;
    portugueseText?: string;
    personalNote?: string;
    tag?: string;
  };
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'JSON inválido.' }), { status: 400 });
  }

  const italianText = body.italianText?.trim() ?? '';
  const portugueseText = body.portugueseText?.trim() ?? '';
  const personalNote = body.personalNote?.trim() ?? '';
  const tag = body.tag?.trim() || 'Duolingo';

  if (!italianText) {
    return new Response(
      JSON.stringify({ error: 'Escreva a palavra ou frase em italiano.' }),
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from('notebook_notes')
    .insert({
      user_id: user.id,
      italian_text: italianText,
      portuguese_text: portugueseText,
      personal_note: personalNote,
      tag,
    })
    .select('*')
    .single();

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }

  await recordStudyActivity(supabase, user.id);

  return new Response(JSON.stringify({ note: data }), {
    status: 201,
    headers: { 'Content-Type': 'application/json' },
  });
};

export const PATCH: APIRoute = async ({ request, locals }) => {
  const user = locals.user;
  const supabase = locals.supabase;

  if (!user || !supabase) {
    return new Response(JSON.stringify({ error: 'Não autenticada.' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let body: {
    id?: number;
    italianText?: string;
    portugueseText?: string;
    personalNote?: string;
    tag?: string;
  };
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'JSON inválido.' }), { status: 400 });
  }

  const id = body.id;
  const italianText = body.italianText?.trim() ?? '';
  if (!id || !italianText) {
    return new Response(JSON.stringify({ error: 'Dados inválidos.' }), { status: 400 });
  }

  const { data, error } = await supabase
    .from('notebook_notes')
    .update({
      italian_text: italianText,
      portuguese_text: body.portugueseText?.trim() ?? '',
      personal_note: body.personalNote?.trim() ?? '',
      tag: body.tag?.trim() || 'Duolingo',
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .eq('user_id', user.id)
    .select('*')
    .single();

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }

  return new Response(JSON.stringify({ note: data }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};

export const DELETE: APIRoute = async ({ request, locals }) => {
  const user = locals.user;
  const supabase = locals.supabase;

  if (!user || !supabase) {
    return new Response(JSON.stringify({ error: 'Não autenticada.' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let body: { id?: number };
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'JSON inválido.' }), { status: 400 });
  }

  if (!body.id) {
    return new Response(JSON.stringify({ error: 'ID obrigatório.' }), { status: 400 });
  }

  const { error } = await supabase
    .from('notebook_notes')
    .delete()
    .eq('id', body.id)
    .eq('user_id', user.id);

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};
