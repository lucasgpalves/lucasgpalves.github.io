export const languages = {
  pt: 'Português',
  en: 'English',
} as const;

export type Lang = keyof typeof languages;

export const defaultLang: Lang = 'pt';

/** Segmentos de URL fixos (iguais em todos os idiomas). */
export const segments = {
  projects: 'projects',
  about: 'about',
  writing: 'writing',
  cv: 'cv',
} as const;

export type PathKey = 'home' | keyof typeof segments;

/** Prefixo de locale: PT sem prefixo, EN com `/en`. */
export function localePrefix(lang: Lang): string {
  return lang === 'en' ? '/en' : '';
}

export function localizePath(lang: Lang, key: PathKey): string {
  if (key === 'home') return lang === 'en' ? '/en' : '/';
  return `${localePrefix(lang)}/${segments[key]}`;
}

/** Paths canônicos por idioma (derivados dos segmentos). */
export const paths = {
  pt: {
    home: localizePath('pt', 'home'),
    projects: localizePath('pt', 'projects'),
    about: localizePath('pt', 'about'),
    writing: localizePath('pt', 'writing'),
    cv: localizePath('pt', 'cv'),
  },
  en: {
    home: localizePath('en', 'home'),
    projects: localizePath('en', 'projects'),
    about: localizePath('en', 'about'),
    writing: localizePath('en', 'writing'),
    cv: localizePath('en', 'cv'),
  },
} as const;

export function projectPath(lang: Lang, id: string) {
  return `${localizePath(lang, 'projects')}/${id}`;
}

export function writingPath(lang: Lang, id: string) {
  return `${localizePath(lang, 'writing')}/${id}`;
}

/** PDF estático em public/cv/ */
export function cvPdfPath(lang: Lang) {
  return lang === 'en'
    ? '/cv/lucas-alves-devops-en.pdf'
    : '/cv/lucas-alves-devops.pdf';
}
