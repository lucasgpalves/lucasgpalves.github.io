import { getCollection, type CollectionEntry } from 'astro:content';
import { paths, writingPath, type Lang } from './config';

export type Essay = CollectionEntry<'writing'>;

export function projectTitle(
  project: CollectionEntry<'projetos'>,
  lang: Lang,
) {
  return lang === 'en' ? project.data.titleEn : project.data.title;
}

export function projectSummary(
  project: CollectionEntry<'projetos'>,
  lang: Lang,
) {
  return lang === 'en' ? project.data.summaryEn : project.data.summary;
}

/** Entry id: `pt/devfolio` ou `en/devfolio`. */
export function essayLocale(essay: Essay): Lang {
  const [locale] = essay.id.split('/');
  return locale === 'en' ? 'en' : 'pt';
}

export function essaySlug(essay: Essay): string {
  const parts = essay.id.split('/');
  return parts[parts.length - 1] ?? essay.id;
}

export function essayTitle(essay: Essay): string {
  return essay.data.title;
}

/** Data ISO (YYYY-MM-DD) sem horário. */
export function essayDateIso(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Relevância na listagem: revisão recente sobe o doc vivo. */
export function essayFreshness(essay: Essay): Date {
  return essay.data.lastReviewed ?? essay.data.date;
}

/** Pares com nomes diferentes usam `translationKey`; senão, o filename. */
export function essayTranslationKey(essay: Essay): string {
  return essay.data.translationKey ?? essaySlug(essay);
}

/** Slugs só daquele locale, para getStaticPaths. */
export async function listEssaySlugs(lang: Lang): Promise<string[]> {
  const essays = await listEssays(lang);
  return essays.map((essay) => essaySlug(essay));
}

/** Resolve o escrito só na pasta do idioma pedido. */
export async function getEssay(
  slug: string,
  lang: Lang,
): Promise<Essay | undefined> {
  const essays = await getCollection(
    'writing',
    (essay) =>
      essayLocale(essay) === lang &&
      essaySlug(essay) === slug &&
      essay.data.published,
  );
  return essays[0];
}

/** Lista publicados só da pasta do idioma. */
export async function listEssays(lang: Lang): Promise<Essay[]> {
  const essays = await getCollection(
    'writing',
    (essay) => essayLocale(essay) === lang && essay.data.published,
  );
  return essays.sort(
    (a, b) => essayFreshness(b).valueOf() - essayFreshness(a).valueOf(),
  );
}

/** Slug do irmão no outro idioma (via translationKey), se existir. */
export async function getEssayAlternateSlug(
  essay: Essay,
  targetLang: Lang,
): Promise<string | undefined> {
  const key = essayTranslationKey(essay);
  const siblings = await getCollection(
    'writing',
    (entry) =>
      essayLocale(entry) === targetLang &&
      entry.data.published &&
      essayTranslationKey(entry) === key,
  );
  const sibling = siblings[0];
  return sibling ? essaySlug(sibling) : undefined;
}

/** Path alternativo do escrito, ou a listagem do idioma se não houver tradução. */
export async function getEssayAlternatePath(
  essay: Essay,
  targetLang: Lang,
): Promise<string> {
  const slug = await getEssayAlternateSlug(essay, targetLang);
  if (slug) return writingPath(targetLang, slug);
  return paths[targetLang].writing;
}
