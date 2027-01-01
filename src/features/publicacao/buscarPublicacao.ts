import { ID_DE_PUBLICACAO } from '../../nucleo/publicacoes/paginaEstatica';
import type { CursorDoForum, PortaDeForum } from '../../portas/forum';
import type { EntradaDaResenha } from '../novo-aue/paginacaoDoMural';
import { hidratarPaginaDaResenha } from '../novo-aue/publicacoesDaResenha';
import type { ItemDoFeed } from '../novo-aue/tipos';

/** Publicação pessoal não tem leitura por id: procura nas mais recentes. */
const PAGINAS_DE_BUSCA = 10;

/**
 * Acha a publicação pelas leituras que o visitante já usa, sem função nova no
 * banco. `null` = não existe (ou é antiga demais para a busca); erro lança.
 */
export async function buscarPublicacao(forum: PortaDeForum, id: string): Promise<ItemDoFeed | null> {
  if (!ID_DE_PUBLICACAO.test(id)) return null;
  const falhar = (): never => { throw new Error('Não foi possível carregar a publicação.'); };

  let entrada: EntradaDaResenha | null = null;
  const topico = await forum.obterTopico(id);
  if (!topico.ok) falhar();
  else if (topico.valor) entrada = { tipo: 'comunidade', valor: topico.valor };

  let cursor: CursorDoForum | null = null;
  for (let pagina = 0; !entrada && forum.listarPublicacoesPessoais && pagina < PAGINAS_DE_BUSCA; pagina += 1) {
    const leitura: Awaited<ReturnType<NonNullable<PortaDeForum['listarPublicacoesPessoais']>>> =
      await forum.listarPublicacoesPessoais({ limite: 100, ...(cursor ? { cursor } : {}) });
    if (!leitura.ok) return falhar();
    const achada = leitura.valor.itens.find((p) => p.id === id);
    if (achada) entrada = { tipo: 'pessoal', valor: achada };
    cursor = leitura.valor.proximo;
    if (!cursor) break;
  }

  if (!entrada) return null;
  const [item] = await hidratarPaginaDaResenha(forum, [entrada]);
  return item ?? null;
}
