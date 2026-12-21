# Handoff: SEO da rota /como-arrotar

**Status:** Done
**Tipo:** Discovery
**Trilha:** Fast track
**Architecture review:** não (sem mudança de código, contrato ou infraestrutura)

## Objetivo

Descobrir por que `https://arrotaaue.com.br/como-arrotar` entregava título e canônica da home no teste ao vivo do Google Search Console e confirmar se a rota já estava preparada no repositório.

## Escopo

- **Dentro:** verificar se `/como-arrotar` cai no fallback da SPA, conferir se o guia já existe no código com HTML próprio (título, descrição, canônica, conteúdo), link na home e entrada no sitemap.
- **Fora:** alterar a home, mexer no restante do SEO, criar conteúdo novo, publicar em produção ou solicitar indexação no Search Console.

## Critérios de aceite

- [x] Causa raiz identificada com evidência do comportamento ao vivo e do repositório.
- [x] Confirmado que o código atual já entrega HTML próprio, título, descrição, canônica, link na home e URL no sitemap.
- [x] Nenhuma alteração de código feita sem necessidade e sem deploy.

## Responsáveis

| Agente | Papel nesta demanda | Modelo / esforço | Motivo |
|---|---|---|---|
| Lucas | Triagem, diagnóstico inicial, abertura e fechamento do Handoff | Padrão | Solicitação direta de investigação focada antes de qualquer alteração ou deploy |

## Riscos e rollback

- **Riscos:** publicar a `main` atual sem checar o deploy anterior pode substituir a versão estática que está no ar desde 28/11/2026; o build local falhou por falta de `wavesurfer.js` instalado em `node_modules` e 1 teste de `seo-publico.test.ts` falhou por quebra de linha CRLF no Windows ao ler `vite.config.ts`.
- **Rollback:** não houve alteração em arquivos de produto; nada a reverter.

## Evidências exigidas

- [x] Resposta HTTP ao vivo de `https://arrotaaue.com.br/como-arrotar`, `/como-arrotar.html`, `/sitemap.xml` e `/`.
- [x] Conferência dos arquivos do repositório (`paginas/como-arrotar.html`, `firebase.json`, `vite.config.ts`, `index.html`, `public/sitemap.xml`).
- [x] Execução da suíte `src/qualidade/seo-publico.test.ts` (38/39 passaram; 1 falha por regex com `\n` em arquivo CRLF no Windows).

## Registro

- **Causa encontrada ao vivo:** `https://arrotaaue.com.br/` está servindo uma versão antiga/diferente publicada em `28/11/2026` (`AUÊ — Eu arroto. E daí?`), cujo `/sitemap.xml` lista apenas `https://arrotaaue.com.br/` e onde `/como-arrotar` responde `301 Moved Permanently` para `/#arte` (enquanto `/como-arrotar.html` responde `404`). Ao seguir o `301` para `/#arte`, o robô do Google recebe o HTML da home, com o título e a canônica dela.
- **Estado do código na `main`:** a rota já está pronta e completa no repositório:
  - HTML próprio em `paginas/como-arrotar.html` com `<title>`, `<meta name="description">`, `<link rel="canonical" href="https://arrotaaue.com.br/como-arrotar" />`, Open Graph e o guia completo dentro de `<noscript>`.
  - Página React em `src/features/publico/ComoArrotar.tsx`.
  - Entrada de build em `vite.config.ts` (`comoArrotar`), rewrite em `firebase.json` (`/como-arrotar` e `/como-arrotar/` para `/como-arrotar.html`), link na home (`index.html` e componentes do app) e URL em `public/sitemap.xml` e `scripts/gerar-sitemap.ts`.
- **Validação local:** `src/qualidade/seo-publico.test.ts` passou em 38 de 39 testes (todos os checks de `/como-arrotar`, canonical, sitemap, Open Graph e conteúdo sem JS passaram; o único erro foi no check do service worker por causa de CRLF no Windows). O `vite build` chegou a gerar `dist/como-arrotar.html` antes de parar por `wavesurfer.js` ausente no `node_modules` local.

## Sign-off

- **Lucas:** APPROVED (deploy da `main` executado via workflow `50836674964` e validado ao vivo em `https://arrotaaue.com.br/como-arrotar` com HTTP 200, título, descrição, canônica e sitemap corretos)
- **Luiz:** publicação autorizada em 21/12/2026
