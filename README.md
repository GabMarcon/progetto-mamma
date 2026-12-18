# Progetto Mamma 2.0 — Italiano per Adriana

Plataforma pessoal e privada de estudos da língua italiana e guia prático de viagem à Itália, construída especialmente para a **Adriana** com **Astro SSR**, **Tailwind CSS**, **React** e **Supabase**.

## Funcionalidades Principais

- **Autenticação Privada & Progresso na Nuvem (Supabase):** Sessão persistente via cookies SSR, sincronizando lições concluídas, notas de quizzes, ofensiva diária (*streak*), caderno de revisão e frases favoritas entre **notebook** e **celular**.
- **Duas Trilhas Completas (20 Módulos em MDX):**
  - **Pronta per l'Italia (8 etapas):** Cortesia & `Lei` formal, aeroporto/imigração, trens (*Frecciarossa/Italo*), bares/cafés/gelaterias, restaurantes/trattorias, hotel, direções/museus e compras/farmácia.
  - **Gramática & Fluência A2 → B2 (12 módulos):** Os 10 módulos originais revisados + novos módulos dedicados a *Pronomi Diretti, Indiretti e Combinati* e às partículas *Ci e Ne*.
- **Áudio Italiano (`it-IT`) em Tudo:** Botões **🔊 Ouvir** (velocidade natural) e **🐢 Lento** em frases, diálogos, tabelas, Guia de Bolso e correção dos exercícios.
- **Motor de Exercícios Multi-Formato (20 Quizzes / 160 Questões):**
  - Múltipla escolha com explicação detalhada e áudio da frase completa.
  - Ordenação de blocos de palavras para montar frases em italiano.
  - Simulador de diálogos reais na Itália.
  - Exercícios de compreensão auditiva (*Treino de Ouvido*).
  - Atalhos de teclado no notebook (`1`–`4`, `R`, `Enter`).
- **Caderno de Revisão Inteligente:** Erros são guardados automaticamente no banco e saem da fila pendente ao serem acertados 2 vezes seguidas.
- **Guia de Bolso (PWA Mobile-First):** Busca instantânea em português/italiano e aba de frases favoritas (`⭐`) pronta para instalar na tela inicial do celular.

## Como Executar Localmente

1. Certifique-se de que o arquivo `.env` contém `PUBLIC_SUPABASE_URL` e `PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
2. Instale as dependências (caso ainda não estejam instaladas):
   ```bash
   npm install
   ```
3. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```
4. Acesse `http://localhost:4321`.
