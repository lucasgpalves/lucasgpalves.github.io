---
title: Homelab
date: 2026-11-25
labels:
  - DevOps
  - Studies
  - CICD
  - Gitea
  - DroneCI
  - Automation
published: true
---

Lately I have been building a piece of the homelab around a practical question: can I publish to GitHub without handing it the whole workflow — and still require validation before code leaves the private side?

The answer I am building uses **Gitea** and **Drone CI** on my own infrastructure. GitHub stays as a public mirror; the site deploy (GitHub Pages) only happens at the end of the path.

## Flow

<figure class="flow-diagram" aria-label="Current flow architecture">
  <figcaption class="flow-diagram__caption">Current flow architecture</figcaption>
  <div class="flow-diagram__board">
    <section class="flow-zone flow-zone--dev" aria-label="Development">
      <header class="flow-zone__head">
        <span class="flow-zone__mark" aria-hidden="true"><span class="flow-tech flow-tech--git"></span></span>
        <span class="flow-zone__label">Development</span>
      </header>
      <div class="flow-node">
        <span class="flow-node__title"><span class="flow-tech flow-tech--laptop" aria-hidden="true"></span><strong>Local machine</strong></span>
        <span>local development and git</span>
      </div>
    </section>
    <div class="flow-edge" aria-hidden="true">
      <span class="flow-edge__line"></span>
      <span class="flow-edge__label">push / commit</span>
    </div>
    <section class="flow-zone flow-zone--lab" aria-label="Homelab">
      <header class="flow-zone__head">
        <span class="flow-zone__mark" aria-hidden="true"><span class="flow-tech flow-tech--house"></span></span>
        <div>
          <span class="flow-zone__label">Homelab</span>
          <span class="flow-zone__sub">Own infrastructure</span>
        </div>
      </header>
      <div class="flow-node">
        <span class="flow-node__title"><span class="flow-tech flow-tech--gitea" aria-hidden="true"></span><strong>Gitea</strong></span>
        <span>private repository</span>
      </div>
      <div class="flow-edge flow-edge--inner" aria-hidden="true">
        <span class="flow-edge__line"></span>
        <span class="flow-edge__label">webhook</span>
      </div>
      <div class="flow-node flow-node--ci">
        <div class="flow-node__row">
          <span class="flow-node__title"><span class="flow-tech flow-tech--drone" aria-hidden="true"></span><strong>Drone CI</strong></span>
        </div>
        <ul class="flow-checks">
          <li class="flow-check flow-check--soon">
            <span class="flow-tech flow-tech--flask" aria-hidden="true"></span>
            <strong>Tests</strong>
          </li>
          <li class="flow-check flow-check--soon">
            <span class="flow-tech flow-tech--docker" aria-hidden="true"></span>
            <strong>Docker</strong>
          </li>
          <li class="flow-check flow-check--live">
            <span class="flow-tech flow-tech--lock" aria-hidden="true"></span>
            <strong>Secrets</strong>
          </li>
        </ul>
        <p class="flow-gate">Publishes only if everything is OK</p>
      </div>
    </section>
    <div class="flow-edge" aria-hidden="true">
      <span class="flow-edge__line"></span>
      <span class="flow-edge__label">publish · main + success</span>
    </div>
    <section class="flow-zone flow-zone--public" aria-label="Public">
      <header class="flow-zone__head">
        <span class="flow-zone__mark" aria-hidden="true"><span class="flow-tech flow-tech--github"></span></span>
        <span class="flow-zone__label">Public</span>
      </header>
      <div class="flow-node">
        <span class="flow-node__title"><span class="flow-tech flow-tech--github" aria-hidden="true"></span><strong>GitHub</strong></span>
        <span>public repository (mirror)</span>
      </div>
      <div class="flow-edge flow-edge--inner" aria-hidden="true">
        <span class="flow-edge__line"></span>
        <span class="flow-edge__label">deploy</span>
      </div>
      <div class="flow-node">
        <span class="flow-node__title"><span class="flow-tech flow-tech--githubactions" aria-hidden="true"></span><strong>Actions → Pages</strong></span>
        <span>Astro build and publish</span>
      </div>
    </section>
  </div>
  <p class="flow-diagram__goal">
    <span class="flow-diagram__goal-mark" aria-hidden="true">→</span>
    <span><strong>Goal:</strong> validate quality and security before public exposure</span>
  </p>
</figure>

In one sentence: the code is born in private, gets cleaned up in Drone, and only then shows up in public.

## What the pipeline already blocks

Today the main gate is secret safety. The `secrets` step runs [Gitleaks](https://github.com/gitleaks/gitleaks) and stops the build if it finds credentials or sensitive material. The mirror to GitHub only fires when the event is a `push` to `main` **and** the pipeline finishes successfully — pull requests and side branches do not leak to the public remote.

I am still maturing automated tests and Docker image checks. The next step is to force failures on purpose and confirm that, in those cases, the push to GitHub simply does not happen.

## Side note

This essay itself — and the commit that carries it to the site — goes through that path. The text is edited and pushed to Gitea; Drone validates; only then GitHub receives the change and Actions deploy it. If you are reading this page, the flow has already completed the cycle at least once.

More than stacking tools, the goal is to understand how they chain together, which problems each stage solves, and how to make the process a little more reliable with each iteration.

This thread is still alive on the site and in the [homelab](https://github.com/lucasgpalves/homelab).
