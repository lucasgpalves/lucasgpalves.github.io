---
title: Desenvolvimento de aplicativo mobile
date: 2026-12-24
labels:
  - IA
  - Mobile
  - Android
  - Homelab
published: true
---

Eu mantinha as transações numa planilha. Queria algo mais prático do que abrir aquela tabela, e uma leitura mais clara do que os aplicativos de banco me davam. Dali saiu o [Benona](https://benona.com.br). A publicação, com conta na loja, site público e domínio, está em [Publicação de aplicativo mobile](/writing/deploy-mobile-app/).

## Da planilha ao primeiro desenho do produto

A planilha já respondia a uma pergunta simples: para onde o dinheiro estava indo. Nos aplicativos de banco eu via os números. Não via se o gasto era lazer, alimentação ou algo essencial para mim.

Antes da planilha, e de novo depois, procurei aplicativos prontos. Nenhum aderiu ao jeito como eu já organizava as transações. A barreira juntava praticidade, privacidade e segurança.

O primeiro desenho ficou estreito de propósito: registrar transações e visualizar os escopos. Eu queria a regra de negócio funcionando antes da aparência. Incluir uma transação equivalia a incluir uma linha. As abas de resumo e gráfico viraram queries e telas.

Hoje o produto organiza três objetivos: registrar e organizar movimentações, compreender o histórico e planejar com metas e limites opcionais. O Benona mostra como a pessoa gasta. O saldo da tela é o líquido registrado, não o saldo do banco.

![Tela inicial do Benona com o líquido registrado, atalhos e as últimas transações de demonstração](/img/writing/mobile-app/home.png)

*Início: líquido registrado, atalhos e últimas transações. Valores de demonstração.*

## Privacidade como restrição de desenho

OpenFinance ficaria de fora. O produto não se conecta a bancos e não cria conta na nuvem. O que eu queria evitar era guardar os dados do usuário fora do aparelho. O histórico vive no celular.

Por isso o desenho guarda os dados no dispositivo. Cada linha da tabela abaixo existe para um motivo concreto: o histórico financeiro precisa ficar com a pessoa, e a troca de aparelho precisa de um caminho dela, sem sincronização minha.

| Decisão | Motivo |
| --- | --- |
| SQLite local com AES-GCM; chave no Secure Store | O histórico financeiro fica no aparelho; o arquivo em disco não deve ser legível em texto puro. A chave não acompanha um backup automático. |
| Bloqueio opcional com biometria, PIN, padrão ou senha do aparelho | Quem pega o celular bloqueado não deve abrir os lançamentos. O Benona não cria senha própria. |
| Exportação e importação do arquivo `.benona` com senha | A troca de aparelho precisa de um caminho da pessoa, sem sincronização minha. Sem o arquivo, reinstalar não recupera o histórico. |
| Auto Backup do Android desligado | A chave fica no Keystore e não viaja com o SQLite. Restaurar pelo Google não é o caminho oficial. |
| Consulta a APIs de câmbio só em JSON, com allowlist | [AwesomeAPI](https://economia.awesomeapi.com.br), [ExchangeRate-API](https://open.er-api.com) e [Frankfurter / BCE](https://api.frankfurter.dev) entram só como GET JSON, nessa ordem. Se uma dessas URLs passar a devolver arquivo, o Benona não grava esse arquivo. |

Os dados do usuário ficam locais. Se a pessoa mudar de dispositivo, exporta um arquivo `.benona`, criptografado com senha, e importa no outro aparelho. A importação substitui o que já está no aparelho depois da confirmação. Esse desenho está descrito na [Política de Privacidade do Benona](https://benona.com.br/privacy).

## Stack e navegação

Eu mexi pouco com mobile. Passei por Android Studio com Kotlin e Java, e testei Flutter. Fiquei com o Expo, que me pareceu mais prático para algumas coisas. A stack atual é Expo SDK 58, React Native, TypeScript e Expo Router.

Com algumas noções de design mobile, e com padrões que eu já via em outros aplicativos, comecei a desenhar a navegação. A regra que adotei: usar o que funciona em mobile, sem copiar e colar a tela de outro produto. A navegação principal tem quatro abas: Início, Transações, Visão e Resumo. O botão central abre uma nova transação. Perfil concentra contas, metas, limites, backup e o bloqueio de acesso.

![Formulário de nova transação do Benona com data, descrição, tipo, valor, categoria e conta](/img/writing/mobile-app/transaction-new.png)

*Nova transação: entrada, saída ou transferência, com categoria e conta. Valores de demonstração.*

Transferência só move valor entre contas e não entra no líquido.

![Tela Visão do Benona com gastos por categoria no período](/img/writing/mobile-app/visualization.png)

*Visão: participação de cada categoria nas saídas do período. Valores de demonstração.*

## Práticas de desenvolvimento

Não me considero expert em desenvolvimento mobile. Neste projeto eu juntei o que já usava em decisão escrita, ciclo curto e revisão visual, com IA como apoio em parte do caminho. A lista abaixo é o que já entrou no Benona.

- ADR com IA, para deixar a decisão escrita antes de virar código.
- Fases no roadmap, cada uma fechando uma etapa: registro, análise, loja.
- Componentização e modularização: rotas, features, domínio e dados em pastas separadas.
- Highlight nas modificações, para revisar o que de fato mudou.
- Dev Hub em `__DEV__`, com playgrounds de tema, gráficos, highlights e outros componentes de produção.
- Testes com Vitest nas regras de contas, transações, backup e câmbio.
- Feedback de pessoas próximas sobre o produto.
- Planejamento antes da execução.

A publicação do site e o domínio próprio entram no aprendizado de deploy. Esse caminho está em [Publicação de aplicativo mobile](/writing/deploy-mobile-app/).

## O que já existe e o que está planejado

A versão de trabalho é `1.4.3`. O código já cobre lançamentos, contas, categorias, Visão, Resumo, metas, limites, bloqueio opcional e backup `.benona`. Ainda falta o aceite em aparelho (bloquear, exportar, importar) para fechar essa linha.

Ainda estão planejadas, e fora da ida à loja, estas três coisas. Quero retomar cada uma depois de fechar o que o app já faz no aparelho.

- relatório em PDF, retomado depois da 1.4;
- preenchimento assistido pela câmera, com revisão obrigatória;
- perfis de uso básico, intermediário e avançado.

O aplicativo ainda não está na Google Play. A landing em [benona.com.br](https://benona.com.br) mostra “Lançamento em breve”. O site e os testes estão no escrito de publicação. O que falta neste produto é fechar o smoke nativo da 1.4 antes de ampliar o que o app cobre.
