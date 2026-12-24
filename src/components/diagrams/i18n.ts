import type { Lang } from '../../i18n/config';

export function diagramLang(lang?: Lang): Lang {
  return lang === 'en' ? 'en' : 'pt';
}

export const homelabArchitectureCopy = {
  pt: {
    caption: 'Homelab — arquitetura lógica',
    description:
      'Dois hosts físicos: homelab-1 concentra DNS, nginx, Prometheus e apps em *-proxy-net / *-db-net; homelab-2 abriga a stack Nextcloud, zabbix-agent2 e node-exporter. nginx alcança o Nextcloud via HTTP na LAN; o Prometheus faz scrape dos node-exporters.',
    svgDesc: 'Redes Docker dedicadas e comunicação entre dois hosts.',
    subtitle: 'Redes dedicadas · infraestrutura e observabilidade',
    host1Role: 'Serviços de infraestrutura',
    host2Role: 'Armazenamento e workloads',
    dnsService: 'Serviço DNS',
    reverseProxy: 'Proxy reverso',
    monitoring: 'Monitoramento',
    webUi: 'Interface web',
    automation: 'Automação',
    secrets: 'Segredos',
    git: 'Git',
    cicd: 'CI/CD',
    visualization: 'Visualização',
    metrics: 'Métricas',
    hostMetrics: 'Métricas do host',
    files: 'Arquivos',
    auxService: 'Serviço auxiliar*',
    antivirus: 'Antivírus',
    persistence: 'Persistência',
    scrape: 'scrape',
    sharedDb: 'Banco compartilhado · interfaces em redes independentes',
    jobRunner: 'Executor de jobs',
    remoteMonitoring: 'Monitoramento remoto',
    proxyZone: 'REDES DOCKER · PROXY',
    nextcloudStack: 'STACK NEXTCLOUD',
    zabbixPending: 'ZABBIX_IP / ZABBIX_URL · modo a validar',
    auxNote: '* Função do segundo container a confirmar.',
    legend: 'LEGENDA',
    legendProxy: 'Rede proxy dedicada',
    legendDb: 'Rede de banco',
    legendZabbix: 'Zabbix / monitoramento',
    legendBackend: 'Rede de backend',
    legendHttp: 'HTTP entre hosts',
    legendScrape: 'Scrape de métricas',
    legendNote:
      'Blocos = serviços  ·  Etiquetas coloridas = redes Docker independentes  ·  Linhas = associação ou comunicação; não representam um barramento físico.',
  },
  en: {
    caption: 'Homelab — logical architecture',
    description:
      'Two physical hosts: homelab-1 holds DNS, nginx, Prometheus and apps on *-proxy-net / *-db-net; homelab-2 runs the Nextcloud stack, zabbix-agent2 and node-exporter. nginx reaches Nextcloud over LAN HTTP; Prometheus scrapes the node-exporters.',
    svgDesc: 'Dedicated Docker networks and communication between two hosts.',
    subtitle: 'Dedicated networks · infrastructure and observability',
    host1Role: 'Infrastructure services',
    host2Role: 'Storage and workloads',
    dnsService: 'DNS service',
    reverseProxy: 'Reverse proxy',
    monitoring: 'Monitoring',
    webUi: 'Web UI',
    automation: 'Automation',
    secrets: 'Secrets',
    git: 'Git',
    cicd: 'CI/CD',
    visualization: 'Visualization',
    metrics: 'Metrics',
    hostMetrics: 'Host metrics',
    files: 'Files',
    auxService: 'Helper service*',
    antivirus: 'Antivirus',
    persistence: 'Persistence',
    scrape: 'scrape',
    sharedDb: 'Shared database · interfaces on independent networks',
    jobRunner: 'Job runner',
    remoteMonitoring: 'Remote monitoring',
    proxyZone: 'DOCKER NETWORKS · PROXY',
    nextcloudStack: 'NEXTCLOUD STACK',
    zabbixPending: 'ZABBIX_IP / ZABBIX_URL · mode to confirm',
    auxNote: '* Role of the second container to confirm.',
    legend: 'LEGEND',
    legendProxy: 'Dedicated proxy network',
    legendDb: 'Database network',
    legendZabbix: 'Zabbix / monitoring',
    legendBackend: 'Backend network',
    legendHttp: 'HTTP across hosts',
    legendScrape: 'Metrics scrape',
    legendNote:
      'Blocks = services  ·  Colored labels = independent Docker networks  ·  Lines = association or communication; not a physical bus.',
  },
} as const;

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
