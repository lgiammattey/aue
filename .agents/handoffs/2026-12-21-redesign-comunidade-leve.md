# Handoff: Redesign leve de comunidade (inspirado no Reddit)

**Status:** Done
**Tipo:** Delivery
**Trilha:** Standard
**Architecture review:** sim — mudança de porta de entrada (`/`) para o Feed da comunidade, tema claro e corte enxuto para publicação no mesmo dia

## Objetivo

Dar ao Auê uma identidade única, leve e agradável de comunidade (inspirada na referência limpa do Reddit enviada pelo Luiz), onde as pessoas compartilham arrotos, contam histórias, comentam e tiram dúvidas, mantendo páginas públicas leves para gerar visitas no Google.

## Escopo

- **Dentro:**
  - Proposta visual e de UX do Davi (desktop e mobile) antes de qualquer código, para aprovação do Luiz.
  - Corte mínimo publicável hoje: Home (`/`) como Feed leve da comunidade (reaproveitando infraestrutura social existente), barra lateral simples, busca + ação clara de postar/gravar, e páginas públicas enxutas (começando por `/como-arrotar`) no mesmo visual claro e sem textão.
- **Fora:**
  - Recursos pesados ou fora do foco de comunidade leve neste corte.
  - Deploy sem aprovação final do Luiz.

## Critérios de aceite

- [x] Proposta de desenho (desktop e mobile) aprovada pelo Luiz antes da implementação.
- [x] Identidade clara em 5 segundos: comunidade leve de arrotos, histórias, comentários e perguntas idiotas.
- [x] Páginas públicas leves no mesmo padrão visual, prontas para busca orgânica.
- [x] `typecheck`, `lint`, `test`, `build` e validação visual no navegador aprovados.

## Responsáveis

| Agente | Papel nesta demanda | Modelo / esforço | Motivo |
|---|---|---|---|
| Lucas | Enquadramento, alinhamento com o Luiz e sign-off | Padrão | Mudança de direção de produto e corte de hoje |
| Davi | Proposta visual/UX (inspirada no print do Reddit) + validação visual | Padrão | Novo desenho precisa de aprovação do Luiz antes do código |
| Camillo | Implementação do corte enxuto após aprovação do desenho | Padrão | Adaptação de casca, feed e páginas públicas |
| Renan | Validação independente (`typecheck`, `lint`, `test`, `build`, navegador) | Padrão | Garantia de qualidade antes de publicar |

## Riscos e rollback

- **Riscos:** tentar reescrever tudo do zero hoje e não conseguir publicar a tempo; perder paridade de SEO em `/como-arrotar`.
- **Rollback:** trabalhar em branch dedicada a partir da `main`; `main` só recebe merge após aprovação visual do Luiz.

## Evidências exigidas

- [x] Aprovação do Luiz na proposta do Davi.
- [x] `typecheck`, `lint`, `test`, `build` e validação visual no navegador desktop e mobile.

## Registro

- 21/12/2026: Branch anterior (`feat/unificar-casca-publica-m05`) descartada. Luiz aprovou o reset para `main` e pediu proposta de desenho do Davi inspirada no redesign leve do Reddit.
- 21/12/2026: **Camillo** implementou o corte enxuto em modo claro na branch `feat/redesign-comunidade-leve` e corrigiu os 4 pontos da primeira checagem visual (`AvisoMaioridade` `13+` em faixa horizontal no topo, remoção da barra inferior escura, tags com `flex-wrap` no mobile e contraste em `/como-arrotar`).
- 21/12/2026: **Renan** validou (`APPROVED WITH NOTES`: `typecheck`, `lint`, `build` e 153/154 testes direcionados verdes; 1 falha pré-existente de CRLF no Windows em `seo-publico.test.ts:128`).
- 21/12/2026: **Validação visual no navegador** aprovada em `/` e `/como-arrotar` (`1440x900` e `390x844`): banner `13+` limpo no topo, tags sem corte no mobile, contraste e botões alinhados, zero overflow horizontal. (Obs.: no ambiente local sem acesso ao Supabase, o miolo do feed exibe `"Carregando conversas…"`.)
- 21/12/2026: **Correção e validação visual de `/login`, `/perfil`, `/tipos-de-arroto` e `/como-jogar`:** removido `float: right` herdado de `casca.css` em `/login`, aplicado card branco limpo sem sobreposição de `Esqueci minha senha` / `Criar conta`, removida caixa alta gritando em `/login` e `/perfil`, e ajustada a topbar mobile de ponta a ponta. Re-validado no navegador em `1440x900` e `390x844`.
- 21/12/2026: **Validação no preview com dados reais (`https://aue-oficial--preview-comunidade-z5yy3qbe.web.app`, commits `b4edd07` e `dba617c`):** aprovados YouTube thumbnails sem vazamento sobre modais/drawer, player de áudio nos comentários de `Em alta`, contraste dos textos dos posts (`#1F2937`), linha de thread sem cruzar `"Ver 3 respostas"`, drawer mobile com botão `×` + `Privacidade`/`Termos`, título `@giamzinn`, `/como-arrotar` e `/grupos` no tema claro. Ficam registradas 3 ressalvas menores em `/u/:handle` (salto vertical do `PLACAR` ao carregar, posts em lista plana sem borda de card e bio em cinza claro).

## Sign-off

- **Lucas:** APPROVED WITH NOTES (visual leve e claro validado; ressalvas menores de `/u/:handle` registradas para próxima rodada)
- **Luiz:** aprovado em 21/12/2026 para merge na `main` e publicação em produção
