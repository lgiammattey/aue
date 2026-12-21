# Handoff — marca nova (Bocão arrotando)

**Status:** In review
**Tipo:** Delivery
**Trilha:** Standard
**Architecture review:** não

## Objetivo

Trocar o wordmark `AUÊ!` e o ícone `A!` pelo Bocão arrotando nas cascas, nos ícones e na prévia de link.

## Escopo

- **Dentro:** componente `<Marca />`, cabeçalhos e barras, favicon, ícones PWA e Apple, og-image, página estática de grupo, gerador de ativos.
- **Fora:** Bolha da Arena, cartões de compartilhamento e textos corridos que dizem "Auê".

Decisões do Luiz em 21/12/2026: ajustar a logo do arquivo antes de adotar; boca "2 Arrotando". Nome em Bricolage, confirmado pelo Luiz depois de comparar com o desenho original engrossado.

## Critérios de aceite

- [x] Marca nova nas cascas, sem rolagem lateral em 375px
- [x] Ícones e og-image gerados por script, `public/` igual ao design system
- [x] `typecheck`, `lint`, `test` e `build` passando
- [ ] Contrato visual E2E: 7 falhas, a mesma quantidade de antes desta frente
- [ ] Aceite visual do Luiz

## Responsáveis

| Agente | Papel nesta demanda | Modelo / esforço | Motivo |
|---|---|---|---|
| Gui e Davi | Avaliação da logo original | subagentes | Marca e design system |
| Sessão principal | Rodada 2 e implementação | Claude | Execução |

## Riscos e rollback

- **Riscos:** cache de ícone e de prévia de link em navegadores e apps de mensagem; busca de anterioridade de marca não foi feita.
- **Rollback:** reverter o commit desta frente.

## Evidências exigidas

- [ ] Capturas desktop e mobile, antes e depois
- [ ] Ícone instalado em Android e iOS

## Registro

- A rodada 2 não passou por Gui nem Davi.
- Conferido no Windows: home, login, redefinição de senha, guias, `/arena`, `/perfil`, `/landing` e `/en`; página de grupo em claro e escuro; máscaras dos ícones de Android e iOS por simulação. A home é sempre clara. O fórum não tem rota ativa. Instalação em aparelho real: NOT VERIFIED.
- Busca na web por marca parecida (21/12/2026): nada encontrado. Não houve consulta à base do INPI nem busca por imagem.
- `ArenaV2.test.tsx` passou a conferir o nome acessível da marca no lugar do texto "AUÊ!".
- `build-favicons.py` foi aposentado. `gerar-marca.mjs` (Bolha) continua no `assets:marca` e reescreve os SVGs dela só em fim de linha.

## Sign-off

- **Lucas:** NOT VERIFIED
- **Luiz:**
