# Handoff — tipografia e hierarquia da comunidade (direção A)

**Status:** In review
**Tipo:** Delivery
**Trilha:** Standard
**Architecture review:** não

## Objetivo

A casca da comunidade passa a usar Bricolage Grotesque nos títulos, Source Sans 3 na leitura e Anton só na nota, com o título do post e a nota acima do resto.

## Escopo

- **Dentro:** feed, conversa, navegação, abas e blocos laterais da casca `.app--mural`.
- **Fora:** logo (sem decisão), Arena, X1, cartão de compartilhamento, páginas públicas e anúncios.

Proposta aprovada pelo Luiz em 21/12/2026 ("Direção A"): [`docs/design/propostas/tipografia-e-logo.html`](../../docs/design/propostas/tipografia-e-logo.html).

## Critérios de aceite

- [x] Título do post 22px no desktop e no celular, maior que corpo (16px) e meta (13px)
- [x] Nota em Anton, 36px
- [x] Ações sem fundo cinza em repouso, alvo de 44px
- [x] Sem rolagem lateral em 375px
- [x] Fontes auto-hospedadas e pré-carregadas em `index.html` (as páginas estáticas não usam as novas)
- [x] `typecheck`, `lint`, `test` e `build` passando
- [x] `DESIGN.md` §3 e `AGENTS.md` atualizados

## Responsáveis

| Agente | Papel nesta demanda | Modelo / esforço | Motivo |
|---|---|---|---|
| Davi | Proposta tipográfica | subagente | Guarda o design system |
| Gui | Avaliação de marca | subagente | Personalidade da fonte |
| Camillo | Levantamento técnico | subagente | Pontos de contato no código |
| Sessão principal | Implementação | Claude | Execução |

## Riscos e rollback

- **Riscos:** fonte nova muda quebra de linha; nomes `Archivo` fixos em CSS antigo podem sobrar.
- **Rollback:** remover `src/features/novo-aue/tipografiaComunidade.css` e o import.

## Evidências exigidas

- [ ] Capturas desktop e mobile, antes e depois
- [ ] Contrato visual E2E: 7 falhas, as mesmas sem esta mudança

## Registro

- Os `.woff2` foram baixados do Google Fonts com autorização do Luiz. Branch `feat/tipografia-comunidade`, a partir da `origin/main`.
- Conferido em 1280px e 375px no Windows. Tema escuro e monitor largo: NOT VERIFIED.
- Quem implementou não auditou a própria entrega com agente distinto.
- Havia alterações de anúncios sem commit na pasta, feitas por fora desta missão. Não foram tocadas.

## Sign-off

- **Lucas:** NOT VERIFIED
- **Luiz:**
