import type { Lang } from '../i18n/config';

/**
 * Pool da 404 (estilo “Dogs of Amazon”).
 * Troque os arquivos em `public/img/404/` mantendo o mesmo nome,
 * ou atualize `src` / textos aqui quando adicionar novas imagens.
 */
export type NotFoundMascot = {
  id: string;
  /** Caminho público, ex.: `/img/404/01.svg` */
  src: string;
  /** Texto curto sob a imagem (opcional). */
  caption: Record<Lang, string>;
  alt: Record<Lang, string>;
};

export const notFoundMascots: NotFoundMascot[] = [
  {
    id: '01',
    src: '/img/404/01.svg',
    caption: {
      pt: 'ingress-bot — sem rota no Service',
      en: 'ingress-bot — no route on the Service',
    },
    alt: {
      pt: 'Ilustração placeholder de um robô',
      en: 'Placeholder illustration of a robot',
    },
  },
  {
    id: '02',
    src: '/img/404/02.svg',
    caption: {
      pt: 'dns-resolver — NXDOMAIN forever',
      en: 'dns-resolver — NXDOMAIN forever',
    },
    alt: {
      pt: 'Ilustração placeholder de um robô com antena',
      en: 'Placeholder illustration of a robot with an antenna',
    },
  },
  {
    id: '03',
    src: '/img/404/03.svg',
    caption: {
      pt: 'namespace-cat — apagou o Deployment',
      en: 'namespace-cat — deleted the Deployment',
    },
    alt: {
      pt: 'Ilustração placeholder de um gato',
      en: 'Placeholder illustration of a cat',
    },
  },
  {
    id: '04',
    src: '/img/404/04.svg',
    caption: {
      pt: 'yaml-whiskers — indentação errada',
      en: 'yaml-whiskers — bad indentation',
    },
    alt: {
      pt: 'Ilustração placeholder de um gato curioso',
      en: 'Placeholder illustration of a curious cat',
    },
  },
];
