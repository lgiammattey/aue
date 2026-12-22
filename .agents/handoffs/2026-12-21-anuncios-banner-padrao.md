# Handoff: anúncios só no formato banner, sem blocos em branco repetidos

**Status:** In review
**Tipo:** Delivery
**Trilha:** Fast track
**Architecture review:** não

## Objetivo

Parar de mostrar blocos de anúncio em branco e usar só o banner padrão 300x250 da Adsterra. O banner nativo sai do produto.

## O que estava errado

- O feed colocava um anúncio depois de **cada post**, alternando nativo e 300x250, sempre com a mesma zona. Uma página chegava a ter dezenas de frames iguais; só os primeiros preenchem e os demais ficam em branco.
- Depois da troca de zonas (`2026-12-21-adsterra-zonas-novas.md`) o 300x250 aparecia em branco mesmo sozinho. O código do frame (formato `iframe`, 300x250, sandbox) é o formato padrão da Adsterra e não foi alterado.

## Escopo

- **Dentro:** remove `AdsterraNativeBanner` e a configuração do nativo; todos os pontos que usavam o nativo passam a usar `AdsterraBanner300x250` (feed, coluna, thread, perfil, home da Arena, M05); o feed passa a ter 1 anúncio a cada 5 posts, no máximo 3 por tela (`POSTS_ENTRE_ANUNCIOS` e `MAXIMO_DE_ANUNCIOS_NO_FEED` em `AnunciosDoFeed.tsx`); a coluna lateral e a thread ficam com 1 banner.
- **Fora:** chaves e scripts da zona 300x250, isolamento do frame, flag, chave remota, frequência do M05 e do perfil, publicação.

## Registro

- Typecheck e suíte de testes passam (2.589 testes).
- Preenchimento real do 300x250 no ar: `NOT VERIFIED`. O código do frame não explica o branco; se continuar vazio com 1 banner por tela, a causa está na zona (sem demanda, em análise ou sem aprovação do domínio no painel da Adsterra) e a conferência é no painel.
- Aceite: Luiz.
