# Handoff: link curto rastreável para o TikTok

**Status:** In review
**Tipo:** Delivery
**Trilha:** Fast track
**Architecture review:** não

## Objetivo

Um link curto, no próprio domínio, para o Luiz divulgar o Auê no TikTok e ver a origem no GA4 e na telemetria.

## Escopo

- **Dentro:** redirect 302 `/tiktok` e `/tiktok/` em `firebase.json` para a home com `src`, `campaign` e `utm_*`; teste `src/qualidade/link-tiktok.test.ts`; `docs/technical/links-rastreaveis.md`.
- **Fora:** código do app, leitura de parâmetros, painel, outros links.

## Registro

- O teste usa `lerAquisicaoDaURL` real: origem `tiktok`, campanha `tiktok-bio`.
- Funcionamento no ar (302 e destino): `NOT VERIFIED` até o deploy. Conferir com `curl -sI https://arrotaaue.com.br/tiktok`.
- Aceite: Luiz.
