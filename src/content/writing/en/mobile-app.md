---
title: Mobile app development
date: 2026-12-24
labels:
  - AI
  - Mobile
  - Android
  - Homelab
published: true
---

I kept my transactions in a spreadsheet. I wanted something more practical than opening that table, and a clearer reading than my bank apps gave me. [Benona](https://benona.com.br) came from that. Publication, with the store account, public site, and domain, is in [Mobile app publication](/en/writing/deploy-mobile-app/).

## From the spreadsheet to the first product sketch

The spreadsheet already answered a simple question: where the money was going. In the bank apps I saw the numbers. I did not see whether a spend was leisure, food, or something essential for me.

Before the spreadsheet, and again afterward, I looked for ready-made apps. None of them matched the way I already organized transactions. The barrier mixed practicality, privacy, and security.

The first sketch stayed narrow on purpose: record transactions and view the scopes. I wanted the business rules working before the appearance. Adding a transaction was the same as adding a row. The summary and chart tabs became queries and screens.

Today the product organizes three goals: record and organize movements, understand the history, and plan with optional goals and limits. Benona shows how a person spends. The balance on the screen is the recorded net, not the bank balance.

![Benona home screen with the recorded net, shortcuts, and the latest demo transactions](/img/writing/mobile-app/home.png)

*Home: recorded net, shortcuts, and latest transactions. Demo values.*

## Privacy as a design constraint

OpenFinance would stay out. The product does not connect to banks and does not create a cloud account. What I wanted to avoid was keeping user data off the device. The history lives on the phone.

That is why the design keeps the data on the device. Each row in the table below exists for a concrete reason: the financial history needs to stay with the person, and switching phones needs a path that belongs to them, without sync from me.

| Decision | Reason |
| --- | --- |
| Local SQLite with AES-GCM; key in Secure Store | The financial history stays on the device; the file on disk should not be readable as plain text. The key does not travel with an automatic backup. |
| Optional lock with biometrics, PIN, pattern, or the device password | Someone who picks up the locked phone should not open the entries. Benona does not create its own password. |
| Export and import of the `.benona` file with a password | Switching devices needs a path that belongs to the person, without sync from me. Without the file, reinstalling does not recover the history. |
| Android Auto Backup turned off | The key stays in the Keystore and does not travel with the SQLite file. Restoring through Google is not the official path. |
| Exchange-rate API calls as JSON only, with an allowlist | [AwesomeAPI](https://economia.awesomeapi.com.br), [ExchangeRate-API](https://open.er-api.com), and [Frankfurter / ECB](https://api.frankfurter.dev) enter only as GET JSON, in that order. If one of those URLs starts returning a file, Benona does not save that file. |

User data stays local. If the person changes devices, they export a `.benona` file, encrypted with a password, and import it on the other device. Import replaces what is already on the device after confirmation. That design is described in the [Benona Privacy Policy](https://benona.com.br/privacy).

## Stack and navigation

I had little mobile experience. I went through Android Studio with Kotlin and Java, and I tried Flutter. I stayed with Expo, which felt more practical for some things. The current stack is Expo SDK 58, React Native, TypeScript, and Expo Router.

With some notes on mobile design, and with patterns I already saw in other apps, I started sketching navigation. The rule I adopted: use what works on mobile, without copying and pasting another product's screen. The main navigation has four tabs: Início, Transações, Visão, and Resumo. The center button opens a new transaction. Profile holds accounts, goals, limits, backup, and the access lock.

![Benona new transaction form with date, description, type, amount, category, and account](/img/writing/mobile-app/transaction-new.png)

*New transaction: income, expense, or transfer, with category and account. Demo values.*

A transfer only moves value between accounts and does not enter the net.

![Benona Visão screen with spending by category in the period](/img/writing/mobile-app/visualization.png)

*Visão: each category's share of expenses in the period. Demo values.*

## Development practices

I do not consider myself an expert in mobile development. On this project I brought together what I already used for written decisions, short cycles, and visual review, with AI as support along part of the way. The list below is what already went into Benona.

- ADR with AI, to leave the decision written before it becomes code.
- Phases on the roadmap, each one closing a stage: recording, analysis, store.
- Componentization and modularization: routes, features, domain, and data in separate folders.
- Highlight on modifications, to review what actually changed.
- Dev Hub in `__DEV__`, with playgrounds for theme, charts, highlights, and other production components.
- Tests with Vitest on the rules for accounts, transactions, backup, and exchange rates.
- Feedback from people close to me about the product.
- Planning before execution.

Publishing the site and the custom domain belong to the deploy learning. That path is in [Mobile app publication](/en/writing/deploy-mobile-app/).

## What already exists and what is planned

The working version is `1.4.3`. The code already covers entries, accounts, categories, Visão, Resumo, goals, limits, optional lock, and `.benona` backup. Device acceptance (lock, export, import) still needs to close that line.

These three items are still planned, and outside the store release. I want to return to each one after closing what the app already does on the device.

- PDF report, resumed after 1.4;
- assisted fill from the camera, with mandatory review;
- basic, intermediate, and advanced usage profiles.

The app is not on Google Play yet. The landing at [benona.com.br](https://benona.com.br) shows “Lançamento em breve”. The site and the tests are in the publication write-up. What is still missing on this product is closing the native smoke of 1.4 before expanding what the app covers.
