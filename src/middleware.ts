import { defineMiddleware } from 'astro:middleware';
import { createSupabaseServerClient, isSupabaseConfigured } from '@/lib/supabase/server';

const PUBLIC_PATHS = new Set([
  '/login',
  '/api/auth/login',
  '/favicon.svg',
  '/manifest.webmanifest',
]);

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

  if (!isSupabaseConfigured()) {
    return next();
  }

  const extraHeaders = new Headers();
  const supabase = createSupabaseServerClient(context.request, context.cookies, extraHeaders);
  context.locals.supabase = supabase;

  // Valida o JWT diretamente junto ao Supabase Auth (nunca confia apenas em getSession no servidor)
  const {
    data: { user },
  } = await supabase.auth.getUser();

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

  // Carrega perfil e contagem de revisões pendentes para todas as páginas autenticadas
  if (user && !pathname.startsWith('/api/')) {
    const [profileRes, reviewRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('user_id', user.id).maybeSingle(),
      supabase
        .from('review_queue')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('mastered', false),
    ]);

    if (!profileRes.data) {
      const { data: createdProfile } = await supabase
        .from('profiles')
        .upsert(
          { user_id: user.id, display_name: 'Adriana' },
          { onConflict: 'user_id' }
        )
        .select('*')
        .single();
      context.locals.profile = createdProfile;
    } else {
      context.locals.profile = profileRes.data;
    }

    context.locals.pendingReviews = reviewRes.count ?? 0;
  }

  const response = await next();

  // Garante que páginas autenticadas nunca sejam cacheadas em CDNs intermediárias
  if (user || extraHeaders.has('Cache-Control')) {
    response.headers.set('Cache-Control', 'private, no-cache, no-store, must-revalidate');
  }

  return response;
});
