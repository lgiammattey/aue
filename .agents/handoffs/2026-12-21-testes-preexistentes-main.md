# Handoff: testes que já falhavam na main

**Status:** In review
**Tipo:** Delivery
**Trilha:** Fast track
**Architecture review:** não. Sem contrato, banco, API ou regra de pontuação.

## Objetivo

`npm test`, `npm run typecheck`, `npm run lint` e `npm run build` passam numa branch a partir da `main` (`77d5a5b`), em cópia limpa no Windows.

## Escopo

- **Dentro:** os 9 arquivos de teste que falham; altura de toque das abas do topo no celular.
- **Fora:** redesign, o feed de `feat/feed-comunidade-conversas`, push, PR e deploy.

## Critérios de aceite

- [x] Cada falha classificada como defeito de código, teste ou ambiente, com a causa corrigida.
- [x] Os quatro comandos passam.

## Responsáveis

| Agente | Papel nesta demanda | Modelo / esforço | Motivo |
|---|---|---|---|
| Sessão única | Enquadramento e correção | Sonnet 5.5 | Tarefa delegada. Sem Lucas nem Renan em instância separada |

## Riscos e rollback

- **Riscos:** conflito com o feed em `estilosDoPerfil.test.ts`.
- **Rollback:** reverter o commit desta branch.

## Evidências exigidas

- [x] Saída dos quatro comandos.

## Registro

Ponto de partida, 21/12/2026, Windows: 12 falhas em 9 arquivos, 2577 testes passando.

| Arquivo | Falhas | Defeito | Causa e correção |
|---|---|---|---|
| `respostas-no-mural`, `seo-publico`, `verificar-sitemap-final` | 3 | Ambiente | `core.autocrlf=true` sem `.gitattributes` entrega CRLF. O teste normaliza a leitura |
| `estilosDoPerfil` | 1 | Código e teste | Abas do topo com 36px (regra pede 44px), corrigido no CSS. Seletores e altura de 52px eram do topo anterior a `189ca43` |
| `RankingRotas` | 2 | Teste | `189ca43` tirou os destaques do Início. O teste passou para `/ranking-de-arrotos` |
| `TelaExplorar` | 1 | Teste | Pegava o botão global "+ Postar arroto". A busca ficou no conteúdo do Explorar |
| `LayoutPublico` | 1 | Teste | Menu novo de `189ca43` |
| `NotaNosComentarios`, `PreviaDaConversa` | 4 | Teste | `b4edd07` trocou `<audio controls>` pelo player próprio |

Depois: 2589 testes passando, 9 ignorados. `typecheck` e `build` passam, `lint` só com avisos. Em 390px as abas medem 44px (antes 36px), sem rolagem lateral.

`npm run test:e2e` não faz parte do aceite e falha: 16 casos com um `.env.local` falso, os mesmos com e sem a mudança de CSS. Sem esse arquivo são 19.

Sobras para o Luiz decidir:

- O Ranking saiu do Início e do menu.
- O player próprio não deixa avançar nem voltar o áudio, coisa que o controle nativo deixava.
- "+ Postar arroto" no celular mede 40px.

## Sign-off

- **Lucas:** NOT VERIFIED
- **Luiz:** pendente
