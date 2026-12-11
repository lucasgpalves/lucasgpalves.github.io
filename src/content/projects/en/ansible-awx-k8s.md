---
title: "AWX — Kubernetes"
summary: "AWX Operator deploy on Kubernetes (lab) under resource constraints — automation and control-plane practice."
date: 2025
labels:
  - Kubernetes
  - AWX
  - Ansible
  - GitOps
featured: false
category: devops
context: lab
order: 110
repo: https://github.com/lucasgpalves/ansible-awx-setup
---

Homelab study: deploy the AWX Operator on a Kubernetes cluster with constrained resources, documenting operational decisions.

### Context
Bring the “playbook → job → inventory” flow closer to a real control plane, without mixing it with corporate delivery.

### What was done
- Install and operate the AWX Operator
- Tune for resource scarcity
- Document the deploy path and issues found

### Outcome
A practical automation baseline on cluster and stronger day-to-day Ansible use.
