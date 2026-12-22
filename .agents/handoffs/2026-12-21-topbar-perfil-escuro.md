# Handoff: topbar, perfil alinhado e modo escuro na comunidade

**Status:** implementado na branch `feat/topbar-perfil-escuro`, em PR, aguarda aceite do Luiz.
**Tipo:** Delivery
**Trilha:** Standard
**Architecture review:** sim. A preferência de tema mexe na fronteira de navegador (`localStorage`, `prefers-color-scheme`), que só pode viver em `src/plataforma/`.

## Objetivo

A casca da comunidade ganha uma barra superior única, um só fundo, modo claro e escuro, e um perfil com a mesma linguagem do feed.

## Pedido do Luiz (21/12/2026)

"a tela de perfil n parece casar com as demais. sinto falta de um topbar, tipo do reddit. esse negocio de duas cores me incomoda. quero ter modo escuro. e, ainda acho sem vida"

## Escopo

- **Dentro:** feed, conversa, perfil, guias e `/grupos` na casca da comunidade; topbar em desktop e celular; tema claro e escuro; cor, avatar, nota e movimento.
- **Fora:** backend, migrations, Arena, X1, cartão de compartilhamento, `/landing`, regras de anúncio, publicação.

## Desenho proposto (papel do Davi, feito na sessão principal, sem agente distinto)

Mockup: [`docs/design/propostas/topbar-perfil-escuro.html`](../../docs/design/propostas/topbar-perfil-escuro.html).

1. **Topbar** de ponta a ponta: marca, busca ao centro, Criar, avisos, tema e conta. A lateral perde logo e bloco "Conta". No celular: menu, marca, busca, Criar e avatar; a troca de tema vai para dentro do menu.
2. **Um fundo só** nas três colunas, separadas por filete de 1px.
3. **Escuro:** fundo `#0f1113`, apoio `#1a1d22`, linha `#2a2e35`, texto `#eceef1`, apagado `#9aa1ac`, laranja `#ff5500`. Segue o sistema na primeira visita; a escolha manual fica em `bda-theme`.
4. **Perfil:** capa chapada, avatar sobreposto, Bricolage e Source Sans 3, placar na coluna direita (faixa de números no celular), abas em pílula e o mesmo cartão de post do feed.
5. **Vida:** cor por categoria, avatar colorido sem foto, nota em selo, onda do player em laranja, curtida e player com movimento curto (desligado com `prefers-reduced-motion`).

## Conflitos com os documentos

Resolvidos junto com o código: `DESIGN.md` ganhou o §2.3 (claro e escuro da comunidade) e o §3.1 passou a incluir o perfil; o mapa de telas registra a casca nova.

## Desvios do mockup

- **Sino de avisos ficou de fora:** não existe tela nem rota para abrir uma menção, e botão sem destino fingiria funcionar.

## Critérios de aceite

- [x] Luiz aprovou o mockup antes do código.
- [x] Topbar, fundo único e perfil conferidos em desktop e 390 px, claro e escuro.
- [x] Sem rolagem lateral em 390 px; alvos de 44px na topbar e no menu.
- [ ] Contraste AA medido: `NOT VERIFIED` (só inspeção visual).
- [x] `typecheck`, `lint`, `test`, `build` e contrato visual, com falhas antigas registradas à parte.

## Responsáveis

| Agente | Papel nesta demanda | Modelo / esforço | Motivo |
|---|---|---|---|
| Sessão principal (papéis de Lucas e Davi) | Enquadramento e desenho | Padrão | Proposta antes do código |
| Camillo | Implementação e tema em `src/plataforma/` | Padrão | Só após o aceite |
| Renan | Prova independente | Padrão | Quem implementa não audita |

## Riscos e rollback

- **Riscos:** cores fixas no CSS antigo (`casca.css`, `InicioOpenDesign.css`) sobrarem no escuro; frames de anúncio continuarem claros.
- **Rollback:** branch própria; reverter a branch.

## Evidências exigidas

- [x] Capturas antes e depois, desktop e 390 px, dois temas.

## Registro

- 21/12/2026, Windows: telas no ar capturadas (feed, `/u/giamzinn`, `/como-arrotar`). Perfil fora do padrão, laterais cinza contra miolo branco e barra de rolagem escura confirmados. Nenhum código alterado.
- 21/12/2026: Luiz aprovou o mockup ("Aprovo, pode implementar").
- 21/12/2026, Windows: implementado. `typecheck`, `lint`, `build` e `test` passam (2581 testes, 9 pulados). E2E `contrato-visual` e `feed-comunidade`: 2 passam e 7 falham, a mesma lista de falhas da base antes da mudança.
- Capturas em build local com respostas públicas gravadas do site no ar (sem login): feed, perfil público, guia, conversa, menu, login e compositor, em 1440 e 390 px. Perfil próprio logado, `/grupos`, anúncios e Safari: `NOT VERIFIED`.
- Sem agente distinto. Prova do Renan: `NOT VERIFIED`.
- 21/12/2026: Luiz autorizou commit e PR. Merge e publicação não autorizados.

## Sign-off

- **Lucas:** pendente.
- **Luiz:** pendente.
