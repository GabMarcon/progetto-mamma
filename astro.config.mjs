import fs from 'node:fs';
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import tailwindcss from '@tailwindcss/vite';

/**
 * Garante que a Serverless Function gerada na Build Output API v3 rode em São Paulo (gru1),
 * ao lado do banco Supabase (sa-east-1) e dos usuários no Brasil.
 */
function pinVercelFunctionToSaoPaulo() {
  return {
    name: 'pin-vercel-gru1',
    hooks: {
      'astro:build:done': async () => {
        const vcConfigUrl = new URL(
          './.vercel/output/functions/_render.func/.vc-config.json',
          import.meta.url
        );
        if (fs.existsSync(vcConfigUrl)) {
          const current = JSON.parse(fs.readFileSync(vcConfigUrl, 'utf8'));
          current.regions = ['gru1'];
          fs.writeFileSync(vcConfigUrl, JSON.stringify(current, null, 2) + '\n', 'utf8');
        }
      },
    },
  };
}

export default defineConfig({
  output: 'server',
  adapter: vercel(),
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'tap',
  },
  integrations: [react(), mdx(), pinVercelFunctionToSaoPaulo()],
  vite: {
    plugins: [tailwindcss()],
  },
});
