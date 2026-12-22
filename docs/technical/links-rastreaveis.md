# Links rastreáveis

Links curtos no próprio domínio que redirecionam para a home já com a origem marcada. Ficam em `hosting.redirects` do `firebase.json`; não usam encurtador externo.

| Link | Onde usar | Marcação |
|---|---|---|
| `https://arrotaaue.com.br/tiktok` | Bio e descrição de vídeos do TikTok | `src=tiktok`, `campaign=tiktok-bio`, `utm_source=tiktok`, `utm_medium=social`, `utm_campaign=tiktok-bio` |

## Como a origem é lida

- **Telemetria própria** (`eventos_de_telemetria`): `?src=` vira a origem (texto livre, minúsculo), `?campaign=` a campanha e `?content=` o conteúdo. Sem `src`, a origem é `direct`. Regra em `src/nucleo/telemetria/aquisicao.ts`.
- **GA4** (`src/plataforma/web/analyticsArenaV2.ts`): `utm_*`, `src`, `campaign` e `content` passam para a URL enviada; `src` e `campaign` viram `utm_source` e `utm_campaign` quando os `utm_*` não vêm. No GA4 o tráfego aparece como origem `tiktok` e meio `social`.

## Como criar outro link

1. Acrescentar dois redirects (com e sem barra final) em `firebase.json`, com `"type": 302`, para `/?src=<rede>&campaign=<nome>&utm_source=<rede>&utm_medium=<meio>&utm_campaign=<nome>`.
2. Cobrir no teste `src/qualidade/link-tiktok.test.ts` (ou num teste análogo).
3. O link só vale depois do deploy na `main`.

Use 302, não 301: o destino pode mudar e o navegador não deve guardar o redirecionamento.
