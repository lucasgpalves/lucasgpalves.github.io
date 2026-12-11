import type { Lang } from '../../i18n/config';

export function diagramLang(lang?: Lang): Lang {
  return lang === 'en' ? 'en' : 'pt';
}

export const nginxCopy = {
  pt: {
    osVsDocker: {
      caption: 'Nginx no SO × Nginx no Docker',
      description:
        'Esquerda: Nginx permanece no ar; só app-1 retorna 502. Direita: Nginx falha ao iniciar, então app-1, app-2 e app-3 ficam inacessíveis.',
      leftPanel: 'Nginx nativo — IP fixo',
      rightPanel: 'Nginx no Docker — DNS indisponível',
      operational: 'Operacional',
      restarting: 'Reiniciando',
      hostnameMissing: 'hostname ausente',
      allInaccessible: 'Todos inacessíveis',
    },
    httpScenario: {
      caption: 'Cenário de exemplo',
      description:
        'Cliente HTTP chega ao Nginx. O Nginx pode consultar o DNS em 10.1.1.3 e então faz proxy para app-1, app-2 e app-3.',
      flow: 'Fluxo do cliente ao upstream',
    },
    upstream: {
      caption: 'Apps independentes × instâncias replicadas',
      description:
        'Esquerda: um upstream por app independente. Direita: um upstream com várias réplicas do mesmo app.',
      leftPanel: 'Aplicações independentes',
      rightPanel: 'Instâncias replicadas',
    },
    dns: {
      caption: 'Resolução nativa × Docker Embedded DNS',
      description:
        'Nginx nativo resolve via stack do SO até /etc/hosts ou o resolver DNS do SO, depois o DNS da rede. Nginx containerizado usa o Docker Embedded DNS em 127.0.0.11 para nomes de container ou consultas externas.',
      leftPanel: 'Nginx nativo',
      rightPanel: 'Nginx no Docker',
      osResolution: 'Resolução no SO',
      localOnly: 'apenas local',
      networkDns: 'DNS da rede',
      embedded: 'DNS embutido',
      containersExt: 'containers / externo',
    },
  },
  en: {
    osVsDocker: {
      caption: 'Nginx on the OS × Nginx in Docker',
      description:
        'Left: Nginx stays up; only app-1 returns 502. Right: Nginx fails to start, so app-1, app-2, and app-3 are all unreachable.',
      leftPanel: 'Native Nginx — fixed IP',
      rightPanel: 'Docker Nginx — DNS unavailable',
      operational: 'Operational',
      restarting: 'Restarting',
      hostnameMissing: 'hostname missing',
      allInaccessible: 'All inaccessible',
    },
    httpScenario: {
      caption: 'Example scenario',
      description:
        'HTTP client reaches Nginx. Nginx may query DNS at 10.1.1.3, then proxies to app-1, app-2, and app-3.',
      flow: 'Client to upstream flow',
    },
    upstream: {
      caption: 'Independent apps × replicated instances',
      description:
        'Left: one upstream per independent app. Right: one upstream with multiple replicas of the same app.',
      leftPanel: 'Independent applications',
      rightPanel: 'Replicated instances',
    },
    dns: {
      caption: 'Native resolution × Docker Embedded DNS',
      description:
        'Native Nginx resolves through the OS stack to /etc/hosts or the OS DNS resolver, then the network DNS server. Containerized Nginx uses Docker Embedded DNS at 127.0.0.11 for container names or external queries.',
      leftPanel: 'Native Nginx',
      rightPanel: 'Docker Nginx',
      osResolution: 'OS resolution',
      localOnly: 'local only',
      networkDns: 'Network DNS',
      embedded: 'Embedded DNS',
      containersExt: 'containers / external',
    },
  },
} as const;
