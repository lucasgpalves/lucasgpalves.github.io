---
title: Monitoring web applications
date: 2026-12-11
labels:
  - Zabbix
  - Ansible
  - Study
  - Homelab
published: true
---

One of the improvements I want to apply in my environment is monitoring the services I have available. To do that, I created an Ansible playbook to standardize how monitoring is added to my homelab, using the [Community Zabbix module](https://docs.ansible.com/projects/ansible/latest/collections/community/zabbix/index.html) and preparing Zabbix to receive this integration. Terms and prerequisites used in this article are in [Possible questions](#possible-questions).

## Preparing the environment

On the Zabbix platform, I created the structure **Template Group** `Templates/HTTP scenarios` > **Template** `HTTPS scenarios`. Built-in templates such as *Website by Browser* do not cover [Web scenarios](https://www.zabbix.com/documentation/current/en/manual/web_monitoring) by default, which is what I need here.

This template has two scenarios — **Availability** and **Authentication** — with triggers. The idea is to cover two common gaps: the host is OK, but the application is down; or the application returns a response, but login (AD/SSO/BASIC) fails.

Condensed template export:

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

Notes on the template:

- **Availability** — checks `{$WEB.URL}` and expects the status in `{$WEB.STATUS.OK}` (default `200`; it can be `301`/`302` on the host if the app redirects).
- **Authentication** — BASIC with `{$WEB.AUTH.USER}` / `{$WEB.AUTH.PASS}`, URL in `{$WEB.AUTH.URL}`, and the expected string in `{$WEB.AUTH.STRING.OK}`.
- **`{$WEB.RESPONSE.TIME.MAX}`** — reserved macro (default `5`); this export still has no response-time trigger tied to it.
- **`verify_peer` / `verify_host`** — SSL certificate validation is on; in a homelab with an internal certificate this often produces an issuer error (see [*How to validate?*](#how-to-validate)).

The triggers:

- `count(/HTTPS scenarios/web.test.fail[Authentication],#3,"gt","0")=3` — opens a problem if the **last 3** runs of the Authentication scenario fail. With `attempts: 2` on Availability and the default **1m** interval on web scenarios, the authentication alert is raised only after consecutive failures (not on the first isolated error).
- `count(/HTTPS scenarios/web.test.rspcode[Availability,Check availability],#3,"ne",{$WEB.STATUS.OK})=3` — opens a problem if the HTTP status of the *Check availability* step differs from `{$WEB.STATUS.OK}` over the last 3 checks. Using the macro on the host avoids editing the template just because of a redirect.

## Creating a user

In this example, authentication is **BASIC**. For LDAP or SSO, the template needs a different flow (form login, cookie, header, and so on) — the YAML above does not cover those cases without changes.

## Ansible script

I prefer roles with `present` (create or update) and `absent` (remove). That way the Ansible UI (AWX/Semaphore) can expose the operation clearly through a survey. Here I only show the `present` path.

Role structure:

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

Entry playbook — HTTP API connection to Zabbix (host and API key from the environment):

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

Defaults — `web_name` and `web_url` derived from the survey `hostname`:

```yml
# defaults/main.yml
---
state: present
web_name: "{{ hostname.split('.')[0] }}"
web_url: "https://{{ hostname }}"
```

Role entry point — chooses `present.yml` or `absent.yml` according to `state`:

```yml
# tasks/main.yml
---
- name: Manage hosts by state
  ansible.builtin.include_tasks: "{{ state | default('present') }}.yml"
```

Task `present` — creates or updates the host, links the template, and fills only the basic URL and name macros:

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

What each file is responsible for:

- `manage_web_scenarios.yml` — global variables and the API connection
- `defaults/main.yml` — derived defaults (`web_name`, `web_url`, `state`)
- `tasks/main.yml` — modularization entry point
- `tasks/present.yml` — creates the host and applies the basic macros

In the survey (AWX/Semaphore), the manual inputs are these; the rest comes from `defaults/main.yml`:

| Name | Type |
| --- | --- |
| `hostname`      | String |
| `host_groups`   | Select (Multi-select) |
| `link_templates` | Select (Multi-select) |

Example input after the survey:

```json
{
  "host_groups": ["Applications"],
  "link_templates": ["HTTPS scenarios"],
  "hostname": "app.example.com"
}
```

The playbook creates the host and sets `{$WEB.NAME}` / `{$WEB.URL}`. The authentication macros (`{$WEB.AUTH.*}`) come from the template and still need to be filled in on the host. Expected export after that manual adjustment:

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

Macros to complete in Zabbix after the playbook: `{$WEB.AUTH.PASS}`, `{$WEB.AUTH.USER}`, `{$WEB.AUTH.URL}` (and `{$WEB.AUTH.STRING.OK}`, matching the expected API response).

## How to validate?

1. In **Monitoring > Latest data**, filter by the host that received the template.
2. Open the automatic item `Last error message of scenario "Authentication"`.
3. In **History**, check the messages. Common errors:

- `SSL certificate OpenSSL verify result: unable to get local issuer certificate (20)` — certificate not trusted by Zabbix's OpenSSL stack. With `verify_peer`/`verify_host` set to `YES`, the scenario requires a valid chain:
```yml
# ... other settings
httptests:
  - name: Authentication
    authentication: BASIC
    http_user: '{$WEB.AUTH.USER}'
    http_password: '{$WEB.AUTH.PASS}'
    verify_peer: 'YES' # <-- These values
    verify_host: 'YES' # <-- These values
    steps:
      - name: 'Verify session'
        url: '{$WEB.AUTH.URL}'
        required: '{$WEB.AUTH.STRING.OK}'
        status_codes: '{$WEB.STATUS.OK}'
# ... other settings
```
- `URL rejected: Malformed input to a URL function` — `{$WEB.AUTH.URL}` is empty or malformed; check the macro on the host.
- `response code "401" did not match any of the required status codes "200"` — Unauthorized: check `{$WEB.AUTH.USER}` and `{$WEB.AUTH.PASS}`.

A login alert, without opening the UI, makes a huge difference and reduces the effort needed to assess the incident.

## Next steps
_I intend to move all of my templates and Ansible scripts into repositories on GitHub._

## Possible questions

Vocabulary and points that often get in the way while reading:

- **Web scenario** — Zabbix (or the proxy) periodically runs one or more HTTP/HTTPS requests (steps), checking the status code, the response time, and, if you want, a string in the response body.
- **Template → host → macros** — the scenario and the triggers live on the template; when you link the template to a host, each instance customizes URLs and credentials with `{$...}` macros on the host, without recreating the scenario.
- **Trigger / expression** — a rule that opens a problem from items generated by the scenario (for example `web.test.fail`, `web.test.rspcode`). `count(...,#3)=3` means “over the last 3 checks.”
- **HTTP BASIC** — authentication with a username and password on the request itself (`Authorization` header). It is not the same flow as a web form, LDAP, or SSO.
- **`required` / `{$WEB.AUTH.STRING.OK}`** — a snippet that must appear in the HTTP response for the step to be considered OK (it is not Zabbix configuration JSON).
- **Ansible + Community Zabbix** — the playbook runs on `localhost` with `ansible_connection: httpapi` and talks to the Zabbix API (`ZABBIX_HOST`, `ZABBIX_API_KEY`). It does not use SSH on the monitored server.
- **Agent interface on the host** — Zabbix requires an interface on the host object; here I use the hostname's DNS and `127.0.0.1:10050` only to satisfy that object. The server or proxy collects the scenario, not the agent.
- **Survey (AWX/Semaphore)** — a form in the UI that injects variables into the job (`hostname`, `host_groups`, `link_templates`). In plain Ansible, the equivalent is `-e` or the inventory.
- **YAML export** — a dump of what already exists in the Zabbix UI or API (template or host). It is not the Ansible playbook.

Implicit prerequisites: Zabbix reachable through the API, the `HTTPS scenarios` template already imported, the `community.zabbix` collection installed, and the host group used in the survey already present.

## References

**Zabbix**
- [Web monitoring / Web scenarios](https://www.zabbix.com/documentation/8.0/en/manual/web_monitoring)
- [A real web scenario example](https://www.zabbix.com/documentation/8.0/en/manual/web_monitoring/example)
- [User macros](https://www.zabbix.com/documentation/8.0/en/manual/config/macros/user_macros)
- [Templates](https://www.zabbix.com/documentation/8.0/en/manual/config/templates)
- [Hosts (UI / export)](https://www.zabbix.com/documentation/8.0/en/manual/web_interface/frontend_sections/data_collection/hosts)
- [Trigger expression](https://www.zabbix.com/documentation/8.0/en/manual/config/triggers/expression)

**Ansible / automation**
- [Community Zabbix collection](https://docs.ansible.com/projects/ansible/latest/collections/community/zabbix/index.html)
- [`community.zabbix.zabbix_host` module](https://docs.ansible.com/projects/ansible/latest/collections/community/zabbix/zabbix_host_module.html)
- [AWX — Job Templates](https://docs.ansible.com/projects/awx/en/24.6.1/userguide/job_templates.html)
- [AWX — Surveys](https://docs.ansible.com/projects/awx/en/24.6.1/userguide/job_templates.html#surveys)
- [Semaphore — Task templates](https://semaphoreui.com/docs/user-guide/task-templates/)

**HTTP context**
- [HTTP authentication (BASIC)](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Authentication)
