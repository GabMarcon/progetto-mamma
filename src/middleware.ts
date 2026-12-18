import { defineMiddleware } from 'astro:middleware';
import type { SupabaseClient } from '@supabase/supabase-js';
import { createSupabaseServerClient, isSupabaseConfigured } from '@/lib/supabase/server';
import type { Database } from '@/lib/supabase/database.types';
import type { ShellData } from './env';

const PUBLIC_PATHS = new Set([
  '/login',
  '/api/auth/login',
  '/favicon.svg',
  '/manifest.webmanifest',
]);

async function fetchShellData(
  supabase: SupabaseClient<Database>,
  userId: string
): Promise<ShellData> {
  const [profileRes, reviewRes] = await Promise.all([
    supabase.from('profiles').select('*').eq('user_id', userId).maybeSingle(),
    supabase
      .from('review_queue')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('mastered', false),
  ]);

  let profile = profileRes.data;
  if (!profile) {
    const { data: created } = await supabase
      .from('profiles')
      .upsert({ user_id: userId, display_name: 'Adriana' }, { onConflict: 'user_id' })
      .select('*')
      .single();
    profile = created;
  }

  return {
    profile,
    pendingReviews: reviewRes.count ?? 0,
  };
}

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = context.url;

  // Ignora assets estáticos gerados pelo Vite/Astro
  if (
    pathname.startsWith('/_astro/') ||
    pathname.startsWith('/_image') ||
    pathname.endsWith('.svg') ||
    pathname.endsWith('.png') ||
    pathname.endsWith('.ico') ||
    pathname.endsWith('.webmanifest')
  ) {
    return next();
  }

  context.locals.user = null;
  context.locals.profile = null;
  context.locals.pendingReviews = 0;
  context.locals.shellPromise = null;

  if (!isSupabaseConfigured()) {
    return next();
  }

  const extraHeaders = new Headers();
  const supabase = createSupabaseServerClient(context.request, context.cookies, extraHeaders);
  context.locals.supabase = supabase;

  // Valida a assinatura criptográfica do JWT localmente via JWKS (~1ms após o 1º request, sem ir ao servidor Auth!)
  const { data: claimsData } = await supabase.auth.getClaims();
  const claims = claimsData?.claims;
  const user =
    claims && typeof claims.sub === 'string'
      ? { id: claims.sub, email: typeof claims.email === 'string' ? claims.email : '' }
      : null;

  context.locals.user = user;

  const isPublicPath = PUBLIC_PATHS.has(pathname);

  if (!user && !isPublicPath) {
    if (pathname.startsWith('/api/')) {
      return new Response(JSON.stringify({ error: 'Não autenticada.' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return context.redirect('/login');
  }

  if (user && pathname === '/login') {
    return context.redirect('/');
  }

  // Dispara busca de perfil e revisões SEM bloquear next() (roda em paralelo com as queries da página!)
  if (user && !pathname.startsWith('/api/')) {
    context.locals.shellPromise = fetchShellData(supabase, user.id).then((shell) => {
      context.locals.profile = shell.profile;
      context.locals.pendingReviews = shell.pendingReviews;
      return shell;
    });
  }

  const response = await next();

  // Nunca permite cache em CDNs compartilhadas (segurança de sessão)
  response.headers.set('CDN-Cache-Control', 'no-store');
  response.headers.set('Vercel-CDN-Cache-Control', 'no-store');
  response.headers.set('Vary', 'Cookie');

  if (extraHeaders.has('Cache-Control') || context.request.method !== 'GET' || pathname.startsWith('/api/')) {
    response.headers.set('Cache-Control', 'private, no-cache, no-store, must-revalidate');
  } else {
    // Permite ao navegador do próprio usuário reaproveitar o prefetch de toque/hover por 3 segundos
    response.headers.set('Cache-Control', 'private, max-age=3, must-revalidate');
  }

  return response;
});
