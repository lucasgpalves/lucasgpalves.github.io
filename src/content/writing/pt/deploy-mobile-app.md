---
title: Publicação de aplicativo mobile
date: 2026-12-24
labels:
  - IA
  - Mobile
  - Android
  - Vercel
  - Homelab
published: true
---

Eu nunca tinha publicado um aplicativo na Play Store. Sabia que havia pré-requisitos. Ainda assim, achava que o caminho era curto: desenvolver e enviar. No Benona, a primeira barreira veio antes da ficha. O aplicativo em si, com origem, privacidade e o que ele faz, está em [Desenvolvimento de aplicativo mobile](/writing/mobile-app/). A landing em [benona.com.br](https://benona.com.br) informa que o app ainda não está na Google Play.

## Requisitos que surpreenderam

A primeira coisa que fiz foi entender os cuidados da publicação. Eu imaginava gerar o pacote e soltar na loja. Antes da ficha, a loja pede identidade do pacote, versão controlada e um site que qualquer pessoa abra sem login.

- versionamento do aplicativo;
- nome do pacote e disponibilidade desse identificador;
- site público com política de privacidade, canal de suporte e exclusão de dados.

O pacote definido é `com.benona.app`. A versão de trabalho no repositório do app é `1.4.3`. Pedi a uma IA uma lista do que o aplicativo precisava antes da publicação, com o link da documentação. Também pedi etapas para eu seguir e revisar depois.

## Conta na Play Console

Depois desses cuidados, vi que a publicação exige conta na Play Console. A taxa é única. Passei pela verificação da conta, com transparência sobre a finalidade de uso.

A ficha ainda não existe. Ainda faltam o app `com.benona.app` na Console, o AAB de production, Data safety, classificação etária e o listing. O primeiro envio previsto é teste interno, não produção pública.

## Site público

A loja pede páginas que qualquer pessoa abra sem autenticação. No Benona, esse conjunto ficou no domínio próprio. Eu precisava da landing, da privacidade, do suporte e da exclusão de dados no ar, sem login, antes de pensar na ficha.

O site institucional é um app Next.js. Ele não publica o aplicativo e não apaga dados do celular. As páginas abaixo são as que a loja e o próprio app precisam apontar.

| Página | Endereço | Papel |
| --- | --- | --- |
| Landing | [https://benona.com.br](https://benona.com.br) | Apresenta o aplicativo e em que ponto a publicação está. |
| Funcionalidades | [https://benona.com.br/features](https://benona.com.br/features) | Detalha o que o app faz hoje. |
| Privacidade | [https://benona.com.br/privacy](https://benona.com.br/privacy) | Descreve dados locais, backup e consultas de câmbio. |
| Suporte | [https://benona.com.br/support](https://benona.com.br/support) | Canal público de dúvidas e problemas. |
| Exclusão de dados | [https://benona.com.br/data-deletion](https://benona.com.br/data-deletion) | Explica como apagar o histórico no aparelho. |

A landing, a política, o suporte e a exclusão precisam continuar no ar e sem login enquanto a ficha da loja existir. No app, Sobre já aponta para a política e para a exclusão de dados.

<!-- screenshot: public/img/writing/deploy-mobile-app/landing.png
     alt: Landing pública do Benona em benona.com.br.
     caption: Landing do Benona, acessível sem autenticação. -->

<!-- screenshot: public/img/writing/deploy-mobile-app/privacy.png
     alt: Página da política de privacidade do Benona.
     caption: Política de privacidade publicada no domínio próprio. -->

## Domínio, DNS e HTTPS na Vercel

Pensei que bastava uma landing. A primeira ideia de hospedagem foi GitHub Pages ou Vercel. Eu nunca tinha usado a Vercel e resolvi testar. Em seguida quis um endereço próprio e registrei um domínio. Esse foi o primeiro domínio que registrei.

O repositório do site documenta o deploy na Vercel: importar o projeto Next.js, cadastrar as variáveis públicas e só então associar o domínio. Na Vercel, incluí o domínio para emitir o certificado TLS e servir o site em HTTPS. Também apontei os registros que a plataforma pede: endereço A e CNAME. A plataforma me pareceu prática. O site público responde em [benona.com.br](https://benona.com.br).

## Testes com pessoas próximas

Depois de publicar o site, comecei a chamar pessoas próximas para testar o aplicativo. Ainda estou nesse ciclo: feedback de uso antes da ficha na loja.

O teste interno com instalação pela própria loja ainda não aconteceu. Enquanto o link oficial da ficha não existir, a landing continua em “Lançamento em breve”.

## O que falta

O site já está no ar. O aplicativo ainda não foi à loja. A lista abaixo é o que ainda separa o laboratório da ficha pública.

- [ ] Fechar o smoke nativo da 1.4: bloqueio, backup e Auto Backup no binário.
- [ ] Gerar o AAB `production` com o pacote `com.benona.app`.
- [ ] Criar o app na Play Console e preencher Data safety, classificação e listing.
- [ ] Manter landing, privacidade, suporte e exclusão de dados no ar, sem login.
- [ ] Encerrar a rodada de testes com pessoas próximas e registrar o que mudou no aplicativo.
- [ ] Fazer o teste interno pela Play e só então pensar em produção pública.

O site público já está no ar com HTTPS. O aplicativo ainda não foi publicado na loja. Falta fechar os testes da 1.4 e só então montar a ficha.

<!-- screenshot: public/img/writing/deploy-mobile-app/play-listing.png
     alt: Assets da ficha do Benona na Google Play, quando existirem.
     caption: Ficha da loja. Incluir quando os assets existirem. -->
