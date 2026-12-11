---
title: Monitoramento de aplicações web
date: 2026-12-11
labels:
  - Zabbix
  - Ansible
  - Estudos
  - Homelab
published: true
---
Uma das melhorias que gostaria de aplicar no meu ambiente é o monitoramento dos serviços que tenho disponibilizados. Para isso, criei um playbook Ansible para padronizar a inclusão do monitoramento no meu ambiente, utilizando o módulo [Community Zabbix](https://docs.ansible.com/projects/ansible/latest/collections/community/zabbix/index.html) e preparando o ambiente do Zabbix para receber essa integração. Termos e pré-requisitos usados no texto estão em [Possíveis dúvidas](#possíveis-dúvidas).

## Preparação do ambiente

Na plataforma do Zabbix, criei a estrutura **Template Group** `Templates/HTTP scenarios` > **Template** `HTTPS scenarios`. Templates prontos como *Website by Browser* não cobrem por padrão [Web scenarios](https://www.zabbix.com/documentation/current/pt/manual/web_monitoring), que é o que preciso aqui.

No template há dois cenários — **Availability** e **Authentication** — com triggers. A ideia é cobrir dois gaps comuns: o host está Ok, mas a aplicação está parada; ou a aplicação responde, porém o login (AD/SSO/BASIC) falha.

Export resumido do template:

```yml
zabbix_export:
  version: '8.0'
  template_groups:
    - name: 'Templates/HTTP scenarios'
  templates:
    - template: 'HTTPS scenarios'
      name: 'HTTPS scenarios'
      groups:
        - name: 'Templates/HTTP scenarios'
      httptests:
        - name: Authentication
          authentication: BASIC
          http_user: '{$WEB.AUTH.USER}'
          http_password: '{$WEB.AUTH.PASS}'
          verify_peer: 'YES'
          verify_host: 'YES'
          steps:
            - name: 'Verify session'
              url: '{$WEB.AUTH.URL}'
              required: '{$WEB.AUTH.STRING.OK}'
              status_codes: '{$WEB.STATUS.OK}'
        - name: Availability
          attempts: '2'
          steps:
            - name: 'Check availability'
              url: '{$WEB.URL}'
              status_codes: '{$WEB.STATUS.OK}'
      macros:
        - macro: '{$WEB.AUTH.PASS}'
          type: SECRET_TEXT
        - macro: '{$WEB.AUTH.STRING.OK}'
        - macro: '{$WEB.AUTH.URL}'
        - macro: '{$WEB.AUTH.USER}'
        - macro: '{$WEB.NAME}'
        - macro: '{$WEB.RESPONSE.TIME.MAX}'
          value: '5'
        - macro: '{$WEB.STATUS.OK}'
          value: '200'
        - macro: '{$WEB.URL}'
  triggers:
    - expression: 'count(/HTTPS scenarios/web.test.fail[Authentication],#3,"gt","0")=3'
      name: 'Authentication failed {$WEB.NAME}'
      priority: HIGH
    - expression: 'count(/HTTPS scenarios/web.test.rspcode[Availability,Check availability],#3,"ne",{$WEB.STATUS.OK})=3'
      name: 'Step scenario failed {$WEB.NAME}'
      priority: HIGH
```

Pontos do template:

- **Availability** — checa `{$WEB.URL}` e espera o status em `{$WEB.STATUS.OK}` (default `200`; pode ser `301`/`302` no host, se a app redirecionar).
- **Authentication** — BASIC com `{$WEB.AUTH.USER}` / `{$WEB.AUTH.PASS}`, URL em `{$WEB.AUTH.URL}` e string esperada em `{$WEB.AUTH.STRING.OK}`.
- **`{$WEB.RESPONSE.TIME.MAX}`** — macro reservada (default `5`); neste export ainda não há trigger de tempo de resposta ligada a ela.
- **`verify_peer` / `verify_host`** — validação de certificado SSL ligada; no homelab com cert interno isso costuma gerar o erro de issuer (ver *Como validar?*).

Os triggers:

- `count(/HTTPS scenarios/web.test.fail[Authentication],#3,"gt","0")=3` — abre problema se as **últimas 3** execuções do cenário Authentication falharem. Com `attempts: 2` no Availability e intervalo default de **1m** nos web scenarios, o alerta de autenticação só sobe após falhas consecutivas (não no primeiro erro isolado).
- `count(/HTTPS scenarios/web.test.rspcode[Availability,Check availability],#3,"ne",{$WEB.STATUS.OK})=3` — abre problema se o status HTTP do step *Check availability* for diferente de `{$WEB.STATUS.OK}` nas últimas 3 coletas. Usar macro no host evita editar o template só por causa de redirect.

## Criação de usuário

Neste exemplo a autenticação é **BASIC**. Para LDAP ou SSO o template precisa de outro fluxo (form login, cookie, header etc.) — o YAML acima não cobre esses casos sem alteração.

## Script Ansible

Prefiro roles com `present` (criação/atualização) e `absent` (remoção). Assim a UI do Ansible (AWX/Semaphore) consegue expor a operação de forma clara via survey. Aqui mostro só o caminho `present`.

Estrutura da role:

```
zabbix/
├── manage_web_scenarios.yml
└── roles
    └── manage_web_scenarios
        ├── defaults
        │   └── main.yml
        └── tasks
            ├── absent.yml
            ├── main.yml
            └── present.yml
```

Playbook de entrada — conexão HTTP API com o Zabbix (host e API key via env):

```yml
# manage_web_scenarios.yml
---
- name: Manage web scenarios
  hosts: localhost
  gather_facts: false
  vars:
    ansible_connection: httpapi
    ansible_network_os: community.zabbix.zabbix
    ansible_host: "{{ (lookup('ansible.builtin.env', 'ZABBIX_HOST') or none) | mandatory('ZABBIX_HOST environment variable is required') }}"
    ansible_httpapi_port: 443
    ansible_httpapi_use_ssl: true
    ansible_httpapi_validate_certs: false
    ansible_zabbix_url_path: "{{ lookup('ansible.builtin.env', 'ZABBIX_URL_PATH') | default('', true) }}"
    ansible_zabbix_auth_key: "{{ (lookup('ansible.builtin.env', 'ZABBIX_API_KEY') or none) | mandatory('ZABBIX_API_KEY environment variable is required') }}"
  roles:
    - manage_web_scenarios
```

Defaults — `web_name` e `web_url` derivados do `hostname` do survey:

```yml
# defaults/main.yml
---
state: present
web_name: "{{ hostname.split('.')[0] }}"
web_url: "https://{{ hostname }}"
```

Entrypoint da role — escolhe `present.yml` ou `absent.yml` conforme `state`:

```yml
# tasks/main.yml
---
- name: Manage hosts by state
  ansible.builtin.include_tasks: "{{ state | default('present') }}.yml"
```

Task `present` — cria/atualiza o host, liga o template e preenche só as macros básicas de URL/nome:

```yml
# tasks/present.yml
---
- name: Create or update web host
  community.zabbix.zabbix_host:
    host_name: "{{ hostname }}"
    visible_name: "{{ visible_name | default(hostname) }}"
    host_groups: "{{ host_groups }}"
    link_templates: "{{ link_templates }}"
    status: enabled
    state: present
    force: false
    interfaces:
      - type: agent
        main: 1
        useip: 0
        dns: "{{ hostname }}"
        ip: "127.0.0.1"
        port: "10050"
    macros:
      - macro: "{$WEB.NAME}"
        value: "{{ web_name }}"
      - macro: "{$WEB.URL}"
        value: "{{ web_url }}"
```

Responsabilidade de cada arquivo:

- `manage_web_scenarios.yml` — variáveis globais e conexão com a API
- `defaults/main.yml` — padrões derivados (`web_name`, `web_url`, `state`)
- `tasks/main.yml` — entrypoint da modularização
- `tasks/present.yml` — cria o host e aplica macros básicas

No survey (AWX/Semaphore), as entradas manuais são estas; o resto vem de `defaults/main.yml`:

| Nome | Tipo |
| --- | --- |
| `hostname`      | String |
| `host_groups`   | Select (Multi-select) |
| `link_templates` | Select (Multi-select) |

Exemplo de input após o survey:

```json
{
  "host_groups": ["Applications"],
  "link_templates": ["HTTPS scenarios"],
  "hostname": "app.example.com"
}
```

O playbook cria o host e define `{$WEB.NAME}` / `{$WEB.URL}`. As macros de autenticação (`{$WEB.AUTH.*}`) vêm do template e ainda precisam ser preenchidas no host. Export esperado depois desse ajuste manual:

```yml
zabbix_export:
  version: '8.0'
  host_groups:
    - name: Applications
  hosts:
    - host: app.example.com
      name: app.example.com
      templates:
        - name: 'HTTPS scenarios'
      groups:
        - name: Applications
      interfaces:
        - useip: 'NO'
          dns: app.example.com
          interface_ref: if1
      macros:
        - macro: '{$WEB.AUTH.PASS}'
          type: SECRET_TEXT
        - macro: '{$WEB.AUTH.STRING.OK}'
          value: '"login":"zabbix"'
        - macro: '{$WEB.AUTH.URL}'
          value: 'https://app.example.com/api/v1/user'
        - macro: '{$WEB.AUTH.USER}'
          value: zabbix
        - macro: '{$WEB.NAME}'
          value: app
        - macro: '{$WEB.URL}'
          value: 'https://app.example.com'
```

Macros a completar no Zabbix após o playbook: `{$WEB.AUTH.PASS}`, `{$WEB.AUTH.USER}`, `{$WEB.AUTH.URL}` (e `{$WEB.AUTH.STRING.OK}` conforme a resposta esperada da API).

## Como validar?

1. Em **Monitoring > Latest data**, filtre pelo host que recebeu o template.
2. Abra o item automático `Last error message of scenario "Authentication"`.
3. Em **History**, confira as mensagens. Erros comuns:

- `SSL certificate OpenSSL verify result: unable to get local issuer certificate (20)` — certificado não confiado pela stack OpenSSL do Zabbix. Com `verify_peer`/`verify_host` em `YES`, o scenario exige cadeia válida:
```yml
# ... outras configurações
httptests:
  - name: Authentication
    authentication: BASIC
    http_user: '{$WEB.AUTH.USER}'
    http_password: '{$WEB.AUTH.PASS}'
    verify_peer: 'YES' # <-- Nestes values
    verify_host: 'YES' # <-- Nestes values
    steps:
      - name: 'Verify session'
        url: '{$WEB.AUTH.URL}'
        required: '{$WEB.AUTH.STRING.OK}'
        status_codes: '{$WEB.STATUS.OK}'
# ... outras configurações
```
- `URL rejected: Malformed input to a URL function` — `{$WEB.AUTH.URL}` vazia ou malformada; confira a macro no host.
- `response code "401" did not match any of the required status codes "200"` — Unauthorized: revise `{$WEB.AUTH.USER}` e `{$WEB.AUTH.PASS}`.

Alerta de login sem abrir a UI, faz uma enorme diferença e mitiga o esforço necessário para a avaliação do incidente.

## Próximos passos
_Pretendo repassar todos os meus templates e scripts Ansible para repositórios dentro do próprio GitHub._

## Possíveis dúvidas

Vocabulário e pontos que costumam travar na leitura:

- **Web scenario** — o Zabbix (ou o proxy) executa periodicamente uma ou mais requisições HTTP/HTTPS (steps), checando status code, tempo e, se quiser, uma string no corpo da resposta.
- **Template → host → macros** — o cenário e as triggers ficam no template; ao vincular o template a um host, cada instância personaliza URLs e credenciais com macros `{$...}` no host, sem recriar o cenário.
- **Trigger / expressão** — regra que abre um problema a partir de itens gerados pelo scenario (ex.: `web.test.fail`, `web.test.rspcode`). O `count(...,#3)=3` significa “nas últimas 3 coletas”.
- **HTTP BASIC** — autenticação via usuário/senha no próprio request (header `Authorization`). Não é o mesmo fluxo de formulário web, LDAP ou SSO.
- **`required` / `{$WEB.AUTH.STRING.OK}`** — trecho que deve aparecer na resposta HTTP para o step ser considerado Ok (não é JSON de configuração do Zabbix).
- **Ansible + Community Zabbix** — o playbook roda em `localhost` com `ansible_connection: httpapi` e fala com a API do Zabbix (`ZABBIX_HOST`, `ZABBIX_API_KEY`). Não usa SSH no servidor monitorado.
- **Interface agent no host** — o Zabbix exige uma interface no cadastro; aqui uso DNS do hostname e `127.0.0.1:10050` só para satisfazer o objeto. Quem coleta o scenario é o server/proxy, não o agente.
- **Survey (AWX/Semaphore)** — formulário na UI que injeta variáveis no job (`hostname`, `host_groups`, `link_templates`). Em Ansible puro, o equivalente é `-e` / inventário.
- **Export YAML** — dump do que já existe na UI/API do Zabbix (template ou host). Não é o playbook Ansible.

Pré-requisitos implícitos: Zabbix acessível por API, template `HTTPS scenarios` já importado, collection `community.zabbix` instalada, e o host group usado no survey já existente.

## Referências

**Zabbix**
- [Web monitoring / Web scenarios](https://www.zabbix.com/documentation/8.0/pt/manual/web_monitoring)
- [Exemplo real de web scenario](https://www.zabbix.com/documentation/8.0/pt/manual/web_monitoring/example)
- [User macros](https://www.zabbix.com/documentation/8.0/pt/manual/config/macros/user_macros)
- [Templates](https://www.zabbix.com/documentation/8.0/pt/manual/config/templates)
- [Hosts (UI / export)](https://www.zabbix.com/documentation/8.0/pt/manual/web_interface/frontend_sections/data_collection/hosts)
- [Trigger expression](https://www.zabbix.com/documentation/8.0/pt/manual/config/triggers/expression)

**Ansible / automação**
- [Collection Community Zabbix](https://docs.ansible.com/projects/ansible/latest/collections/community/zabbix/index.html)
- [Módulo `community.zabbix.zabbix_host`](https://docs.ansible.com/projects/ansible/latest/collections/community/zabbix/zabbix_host_module.html)
- [AWX — Job Templates](https://docs.ansible.com/projects/awx/en/24.6.1/userguide/job_templates.html)
- [AWX — Surveys](https://docs.ansible.com/projects/awx/en/24.6.1/userguide/job_templates.html#surveys)
- [Semaphore — Task templates](https://semaphoreui.com/docs/user-guide/task-templates/)

**Contexto HTTP**
- [HTTP authentication (BASIC)](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Authentication)
