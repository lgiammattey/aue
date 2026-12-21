# Handoff: feed comunitário com conversas em primeiro plano

**Status:** In progress
**Tipo:** Delivery
**Trilha:** Fast track
**Architecture review:** não — mudança visual e de composição no módulo `novo-aue`, sem contrato, persistência ou regra de pontuação novos.

## Objetivo

Fazer a home do Auê priorizar leitura e conversa, com posts mais densos e respostas ligadas ao post, em desktop e celular.

## Decisão do Luiz

O Auê é, neste corte, uma comunidade de resenha sobre arrotos. Feed e conversas são o produto principal; Arena e X1 são recursos da comunidade. Reddit é referência de densidade, leitura e encadeamento, sem copiar a identidade. Preservar Auê, wordmark, laranja e voz. Proposta visual revisada e aprovada nesta sessão antes da execução.

## Escopo

- **Dentro:** home `/` e `/feed`; hierarquia de navegação e filtros; composição dos posts de texto, áudio, vídeo e respostas; ação de comentar como principal; X1 contextual somente quando houver estado real; alinhamento dos documentos canônicos à decisão.
- **Fora:** backend, migrations, regra do X1, votos, comunidades novas, rebranding, publicação, deploy, PR e commit.

## Critérios de aceite

- [ ] Desktop e celular mostram posts reais em uma coluna de leitura, separados por filetes, sem moldura excessiva.
- [ ] Respostas visíveis seguem o post e preservam o vínculo real de pai e filho.
- [ ] Play, onda, duração e nota cabem na largura; resposta em áudio permanece no fio.
- [ ] Vídeo com prévia não repete URL crua no texto visível.
- [ ] `Comentar` tem prioridade; X1 não aparece em posts comuns, nem se cria CTA de desafio sem convite verificável.
- [ ] Navegação, ordenação, categoria e ações são distinguíveis; no celular, busca, criação e Arena continuam acessíveis sem empilhar controles.
- [ ] Sem rolagem horizontal a 390 px; alvos de toque e contraste são conferidos na rota real.
- [ ] `typecheck`, `lint`, `test`, `build` e contrato visual pertinente passam, ou falhas são registradas.

## Responsáveis

| Agente | Papel nesta demanda | Modelo / esforço | Motivo |
|---|---|---|---|
| Lucas | Escopo, documentos e sign-off | Padrão / médio | Decisão de produto e integração |
| Davi | Direção visual e revisão da rota | Padrão / médio | Fidelidade à proposta aprovada |
| Camillo | Implementação no módulo `novo-aue` | Padrão / médio | Mudança de interface ativa |
| Renan | Prova independente | Padrão / médio | Verificar comportamento e aparência |

## Riscos e rollback

- **Riscos:** CSS antigo de casca ou perfil contaminar o feed; dados do preview não reproduzidos localmente; X1 textual ser confundido com convite estruturado.
- **Rollback:** alterações em branch e worktree separados; reverter apenas os arquivos desta missão se a validação falhar.

## Evidências exigidas

- [ ] Comparação da rota real antes/depois em desktop e 390 px com posts reais.
- [ ] Estado de reprodução de áudio, resposta em áudio, vídeo e conversa expandida.
- [ ] Verificação de largura do documento no celular.
- [ ] Comandos de qualidade e diff final revisados por agente distinto.

## Registro

- 21/12/2026, Windows: `git fetch --all --prune`; `main` alinhada a `origin/main` em `77d5a5b`. Worktree criado em `feat/feed-comunidade-conversas`. O diretório não rastreado `android/` na cópia principal foi preservado.

- 21/12/2026, Windows, retomada no Claude Code (não implementou o recorte original; a correção do avatar abaixo é dele e não teve revisão de terceiro):
  - `typecheck`, `lint` (só avisos) e `build` passam; contrato visual `e2e/feed-comunidade.spec.ts` passa em 1440 e 390 px.
  - `test`: 11 falhas no worktree contra 12 em cópia limpa de `origin/main`. A única que não apareceu na base (`Arena.test`) passou isolada (145/145). Nenhuma falha nova atribuída ao feed.
  - Corrigido: avatar invadia o nome do autor no feed (coluna e link herdavam 44/40px).
  - `NOT VERIFIED`: rota real com posts reais. O `.env.local` aponta para um host que não resolve.

## Sign-off

- **Lucas:** pendente.
- **Luiz:** execução autorizada; visual aprovado e commit autorizado em 21/12/2026, a partir da página de teste com posts de exemplo. Publicação não autorizada.

## Recorte v4 (aprovado pelo Luiz em 21/12/2026, sobre mockup)

Substitui o critério "respostas visíveis seguem o post" no feed.

- **Feed:** só os posts; tocar no post abre a conversa. Linha miúda (categoria, autor, data), texto do post em destaque, ações em pílula, ordenação "Recentes / Em alta".
- **Anúncios Adsterra:** pedido do Luiz, "o máximo que puder". Um bloco depois de cada post (nativo e 300x250 alternados), coluna à direita no desktop largo e dois blocos na conversa. Sem teto por página.
- **Fora:** 728x90, 468x60, 160x600, 160x300 e 320x50 (não há zona criada no Adsterra); pop-under, barra flutuante e Smartlink.
- **Mantido:** confirmação de 18+, chave remota de desligamento e iframes isolados.
- **Risco aceito pelo Luiz:** densidade alta de anúncio, sobretudo no celular.

### Verificação do recorte v4

- `typecheck`, `lint` e `build`: passam.
- `npm test`: 2579 passam, 10 falham, 9 ignorados. As falhas já existiam na main.
- `e2e/feed-comunidade.spec.ts`: 2 de 2 (1440px e 390px).
- Prévia local com posts reais conferida no computador e em 375px. Anúncios simulados; rede real `NOT VERIFIED`.
- Depois da bateria entrou só um ajuste de CSS nos avatares das respostas.
- Revisão por agente distinto: não houve. Aceite do Luiz: pendente.
