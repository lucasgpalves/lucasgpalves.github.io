import type { Lang } from '../../i18n/config';

export function diagramLang(lang?: Lang): Lang {
  return lang === 'en' ? 'en' : 'pt';
}

export const homelabArchitectureCopy = {
  pt: {
    caption: 'Homelab — arquitetura lógica',
    description:
      'Dois hosts físicos: homelab-1 concentra DNS, proxy reverso, redes Docker e serviços compartilhados; homelab-2 abriga monitoramento remoto e o grupo lógico de Devcontainers. nginx encaminha HTTP na homelab-net; redes dedicadas isolam backends e o banco compartilhado.',
    subtitle: 'Infraestrutura compartilhada, redes Docker e ambiente de desenvolvimento',
    host1Title: 'homelab-1',
    host1Role: 'Serviços de infraestrutura',
    host2Title: 'homelab-2',
    host2Role: 'Desenvolvimento e experimentação',
    dnsService: 'Serviço DNS',
    reverseProxy: 'Proxy reverso',
    monitoring: 'Monitoramento',
    webUi: 'Interface web',
    automation: 'Automação',
    secrets: 'Segredos',
    git: 'Git',
    cicd: 'CI/CD',
    visualization: 'Visualização',
    sharedNet: 'Rede Docker · homelab-net',
    dedicatedNets: 'Redes Docker dedicadas',
    sharedDb: 'Banco de dados compartilhado',
    jobRunner: 'Execução de jobs',
    remoteMonitoring: 'Monitoramento remoto',
    logicalGroup: 'Grupo lógico · Devcontainers',
    scripts: 'Scripts',
    scriptsDesc: 'Shell, Ansible e automação',
    projects: 'Projetos',
    projectsDesc: 'Desenvolvimento de software',
    labs: 'Laboratórios',
    labsDesc: 'Testes e experimentação',
    perProjectNote: 'Redes por projeto não detalhadas',
    lanNote: 'Monitoramento entre hosts — direção a confirmar',
    dbNote: 'As redes dedicadas são independentes; a instância db participa de várias redes.',
    legendHost: 'Host físico',
    legendNet: 'Rede Docker',
    legendService: 'Serviço / container',
    legendGroup: 'Grupo lógico',
    legendHttp: 'Fluxo HTTP',
    legendLink: 'Vínculo de rede',
    legendPending: 'Comunicação a validar',
  },
  en: {
    caption: 'Homelab — logical architecture',
    description:
      'Two physical hosts: homelab-1 holds DNS, reverse proxy, Docker networks and shared services; homelab-2 hosts remote monitoring and the Devcontainers logical group. nginx routes HTTP on homelab-net; dedicated networks isolate backends and the shared database.',
    subtitle: 'Shared infrastructure, Docker networks and development environment',
    host1Title: 'homelab-1',
    host1Role: 'Infrastructure services',
    host2Title: 'homelab-2',
    host2Role: 'Development and experimentation',
    dnsService: 'DNS service',
    reverseProxy: 'Reverse proxy',
    monitoring: 'Monitoring',
    webUi: 'Web UI',
    automation: 'Automation',
    secrets: 'Secrets',
    git: 'Git',
    cicd: 'CI/CD',
    visualization: 'Visualization',
    sharedNet: 'Docker network · homelab-net',
    dedicatedNets: 'Dedicated Docker networks',
    sharedDb: 'Shared database',
    jobRunner: 'Job execution',
    remoteMonitoring: 'Remote monitoring',
    logicalGroup: 'Logical group · Devcontainers',
    scripts: 'Scripts',
    scriptsDesc: 'Shell, Ansible and automation',
    projects: 'Projects',
    projectsDesc: 'Software development',
    labs: 'Labs',
    labsDesc: 'Tests and experimentation',
    perProjectNote: 'Per-project networks not detailed',
    lanNote: 'Cross-host monitoring — direction TBD',
    dbNote: 'Dedicated networks are independent; the db instance joins several of them.',
    legendHost: 'Physical host',
    legendNet: 'Docker network',
    legendService: 'Service / container',
    legendGroup: 'Logical group',
    legendHttp: 'HTTP flow',
    legendLink: 'Network link',
    legendPending: 'Communication to validate',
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
