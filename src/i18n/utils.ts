import {
  defaultLang,
  localePrefix,
  localizePath,
  paths,
  segments,
  type Lang,
  type PathKey,
} from './config';
import { ui, type UiKey } from './ui';

export { localizePath };

export function useTranslations(lang: Lang) {
  return function t(key: UiKey) {
    return ui[lang][key] ?? ui[defaultLang][key];
  };
}

export function getLangFromUrl(url: URL): Lang {
  const [, maybe] = url.pathname.split('/');
  return maybe === 'en' ? 'en' : 'pt';
}

/** Remove o prefixo `/en` se existir; devolve o resto do path. */
function stripLocalePrefix(pathname: string): string {
  const clean = pathname.replace(/\/$/, '') || '/';
  if (clean === '/en') return '/';
  if (clean.startsWith('/en/')) return clean.slice(3) || '/';
  return clean;
}

/**
 * Converte o path atual para o equivalente no outro idioma.
 * Com segmentos fixos, basta trocar o prefixo `/en`.
 * (Escritos com slug traduzido usam `alternatePath` no layout.)
 */
export function switchLanguagePath(pathname: string, target: Lang): string {
  const rest = stripLocalePrefix(pathname);
  if (rest === '/') return paths[target].home;
  return `${localePrefix(target)}${rest}` || paths[target].home;
}

export type { PathKey, Lang };
export { paths, segments };
