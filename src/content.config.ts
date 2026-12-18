import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const multipleChoiceQuestion = z.object({
  id: z.string(),
  type: z.literal('multiple_choice'),
  prompt: z.string(),
  italianAudio: z.string().optional(),
  options: z.array(z.string()).min(2),
  answer: z.string(),
  explanation: z.string(),
});

const wordOrderQuestion = z.object({
  id: z.string(),
  type: z.literal('word_order'),
  promptPt: z.string(),
  words: z.array(z.string()).min(2),
  answerIt: z.string(),
  explanation: z.string(),
});

const dialogueQuestion = z.object({
  id: z.string(),
  type: z.literal('dialogue'),
  context: z.string(),
  speakerName: z.string(),
  speakerLineIt: z.string(),
  speakerLinePt: z.string(),
  options: z.array(z.string()).min(2),
  answer: z.string(),
  explanation: z.string(),
});

const listeningQuestion = z.object({
  id: z.string(),
  type: z.literal('listening'),
  prompt: z.string(),
  audioTextIt: z.string(),
  transcriptPt: z.string(),
  options: z.array(z.string()).min(2),
  answer: z.string(),
  explanation: z.string(),
});

export const questionSchema = z.discriminatedUnion('type', [
  multipleChoiceQuestion,
  wordOrderQuestion,
  dialogueQuestion,
  listeningQuestion,
]);

const grammatica = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/grammatica' }),
  schema: z.object({
    title: z.string(),
    order: z.number().int().positive(),
    level: z.enum(['A2', 'B1', 'B2']),
    summary: z.string(),
    estimatedMinutes: z.number().int().positive().default(10),
    quizSlug: z.string(),
  }),
});

const viaggio = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/viaggio' }),
  schema: z.object({
    title: z.string(),
    order: z.number().int().positive(),
    cityContext: z.string(),
    situation: z.string(),
    summary: z.string(),
    estimatedMinutes: z.number().int().positive().default(10),
    quizSlug: z.string(),
  }),
});

const quizzes = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/quizzes' }),
  schema: z.object({
    title: z.string(),
    track: z.enum(['grammatica', 'viaggio']),
    order: z.number().int().positive(),
    description: z.string(),
    relatedLessonSlug: z.string().optional(),
    questions: z.array(questionSchema).min(1),
  }),
});

const frasario = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/frasario' }),
  schema: z.object({
    title: z.string(),
    order: z.number().int().positive(),
    icon: z.string(),
    description: z.string(),
    phrases: z.array(
      z.object({
        id: z.string(),
        it: z.string(),
        pt: z.string(),
        context: z.string().optional(),
      })
    ),
  }),
});

export const collections = {
  grammatica,
  viaggio,
  quizzes,
  frasario,
};
