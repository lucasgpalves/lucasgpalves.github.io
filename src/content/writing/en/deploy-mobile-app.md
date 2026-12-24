---
title: Mobile app publication
date: 2026-12-24
labels:
  - AI
  - Mobile
  - Android
  - Vercel
  - Homelab
published: true
---

I had never published an app on the Play Store. I knew there were prerequisites. Even so, I thought the path was short: develop and submit. On Benona, the first barrier came before the listing. The app itself, with origin, privacy, and what it does, is in [Mobile app development](/en/writing/mobile-app/). The landing at [benona.com.br](https://benona.com.br) says the app is not on Google Play yet.

## Requirements that surprised me

The first thing I did was understand the care around publication. I imagined generating the package and putting it on the store. Before the listing, the store asks for package identity, a controlled version, and a site that anyone can open without login.

- app versioning;
- package name and availability of that identifier;
- public site with a privacy policy, support channel, and data deletion.

The defined package is `com.benona.app`. The working version in the app repository is `1.4.3`. I asked an AI for a list of what the app needed before publication, with the documentation link. I also asked for steps I could follow and review later.

## Play Console account

After those precautions, I saw that publication requires a Play Console account. The fee is one-time. I went through account verification, with transparency about the intended use.

The listing does not exist yet. The `com.benona.app` app on the Console, the production AAB, Data safety, age rating, and the listing are still missing. The first planned submission is internal testing, not public production.

## Public site

The store asks for pages that anyone can open without authentication. On Benona, that set stayed on the custom domain. I needed the landing, privacy, support, and data deletion pages live, without login, before thinking about the listing.

The institutional site is a Next.js app. It does not publish the app and does not delete data from the phone. The pages below are the ones the store and the app itself need to point to.

| Page | Address | Role |
| --- | --- | --- |
| Landing | [https://benona.com.br](https://benona.com.br) | Presents the app and where publication stands. |
| Features | [https://benona.com.br/features](https://benona.com.br/features) | Details what the app does today. |
| Privacy | [https://benona.com.br/privacy](https://benona.com.br/privacy) | Describes local data, backup, and exchange-rate lookups. |
| Support | [https://benona.com.br/support](https://benona.com.br/support) | Public channel for questions and problems. |
| Data deletion | [https://benona.com.br/data-deletion](https://benona.com.br/data-deletion) | Explains how to delete the history on the device. |

The landing, privacy, support, and deletion pages need to stay live and without login while the store listing exists. In the app, About already points to the privacy policy and to data deletion.

<!-- screenshot: public/img/writing/deploy-mobile-app/landing.png
     alt: Public Benona landing at benona.com.br.
     caption: Benona landing, reachable without authentication. -->

<!-- screenshot: public/img/writing/deploy-mobile-app/privacy.png
     alt: Benona privacy policy page.
     caption: Privacy policy published on the custom domain. -->

## Domain, DNS, and HTTPS on Vercel

I thought a landing would be enough. The first hosting idea was GitHub Pages or Vercel. I had never used Vercel and decided to try it. Then I wanted my own address and registered a domain. That was the first domain I registered.

The site repository documents the Vercel deploy: import the Next.js project, set the public variables, and only then attach the domain. On Vercel, I added the domain to issue the TLS certificate and serve the site over HTTPS. I also pointed the records the platform asks for: A and CNAME. The platform felt practical to me. The public site responds at [benona.com.br](https://benona.com.br).

## Tests with people close to me

After publishing the site, I started asking people close to me to test the app. I am still in that cycle: usage feedback before the store listing.

Internal testing with install through the store itself has not happened yet. Until the official listing link exists, the landing stays on “Lançamento em breve”.

## What is still missing

The site is already live. The app has not gone to the store yet. The list below is what still separates the lab from the public listing.

- [ ] Close the native smoke of 1.4: lock, backup, and Auto Backup on the binary.
- [ ] Generate the `production` AAB with the package `com.benona.app`.
- [ ] Create the app on Play Console and fill in Data safety, rating, and listing.
- [ ] Keep landing, privacy, support, and data deletion live, without login.
- [ ] Close the round of tests with people close to me and record what changed in the app.
- [ ] Run the internal test through Play and only then think about public production.

The public site is already live with HTTPS. The app has not been published on the store yet. The native tests of 1.4 still need to close, and only then the listing gets assembled.

<!-- screenshot: public/img/writing/deploy-mobile-app/play-listing.png
     alt: Benona Google Play listing assets, when they exist.
     caption: Store listing. Include when the assets exist. -->
