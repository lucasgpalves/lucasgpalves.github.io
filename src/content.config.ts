import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const projetos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projetos' }),
  schema: z.object({
    title: z.string(),
    titleEn: z.string(),
    summary: z.string(),
    summaryEn: z.string(),
    date: z.coerce.number(),
    labels: z.array(z.string()),
    featured: z.boolean().default(false),
    category: z.enum(['devops', 'backend']).default('devops'),
    /** professional = entrega em ambiente de trabalho; lab = estudo/homelab */
    context: z.enum(['professional', 'lab']).default('lab'),
    /** Menor = mais alto na lista (dentro do mesmo contexto) */
    order: z.number().default(100),
    repo: z.string().url().optional(),
    image: z.string().optional(),
  }),
});

const writing = defineCollection({
  /** Layout: writing/{pt|en}/meu-texto.md — locale e slug vêm do path. */
  loader: glob({ pattern: '{pt,en}/*.{md,mdx}', base: './src/content/writing' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    /** Docs vivos: atualiza sem criar post novo; ordenação usa esta data se existir. */
    lastReviewed: z.coerce.date().optional(),
    labels: z.array(z.string()).default([]),
    published: z.boolean().default(true),
    /** Liga traduções com filenames diferentes (default = nome do arquivo). */
    translationKey: z.string().optional(),
  }),
});

export const collections = { projetos, writing };
