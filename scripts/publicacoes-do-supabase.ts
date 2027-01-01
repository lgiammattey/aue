import { ID_DE_PUBLICACAO, type PublicacaoParaPagina } from '../src/nucleo/publicacoes/paginaEstatica.ts';

interface Linha {
  id: string;
  titulo: string | null;
  corpo?: string | null;
  apelido: string | null;
  handle: string | null;
  criado_em: string;
}

/** Teto por origem: as mais recentes. Acima disso a publicação fica sem página própria. */
const MAXIMO_POR_ORIGEM = 500;

async function lerOrigem(
  url: string,
  chave: string,
  rpc: string,
  argumentos: (ultima: Linha | undefined) => Record<string, unknown>,
): Promise<Linha[]> {
  const linhas: Linha[] = [];
  while (linhas.length < MAXIMO_POR_ORIGEM) {
    const resposta = await fetch(`${url}/rest/v1/rpc/${rpc}`, {
      method: 'POST',
      headers: { apikey: chave, Authorization: `Bearer ${chave}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(argumentos(linhas.at(-1))),
      signal: AbortSignal.timeout(15000),
    });
    if (!resposta.ok) throw new Error(`${rpc} respondeu ${resposta.status}`);
    const pagina = (await resposta.json()) as Linha[];
    if (pagina.length === 0) break;
    if (pagina.at(-1)?.id === linhas.at(-1)?.id) break;
    linhas.push(...pagina);
  }
  return linhas.slice(0, MAXIMO_POR_ORIGEM);
}

/**
 * Lê as publicações públicas pelas mesmas funções que o visitante usa, com a
 * chave pública: apagada ou escondida pela moderação não volta. `null` quando
 * a leitura falhou: quem chama decide o que fazer.
 */
export async function lerPublicacoesPublicas(url: string, chave: string): Promise<PublicacaoParaPagina[] | null> {
  try {
    const pessoais = await lerOrigem(url, chave, 'listar_publicacoes_pessoais', (ultima) => ({
      p_limite: 100,
      p_cursor_criado_em: ultima?.criado_em ?? null,
      p_cursor_id: ultima?.id ?? null,
    }));
    const deComunidade = await lerOrigem(url, chave, 'explorar_topicos', (ultima) => ({
      p_limite: 100,
      p_ordem: 'recentes',
      p_cursor_valor: ultima?.criado_em ?? null,
      p_cursor_id: ultima?.id ?? null,
    }));
    return [...pessoais, ...deComunidade]
      // O id vira nome de pasta: só UUID passa.
      .filter((l) => ID_DE_PUBLICACAO.test(l.id))
      .map((l) => ({
        id: l.id,
        titulo: l.titulo ?? '',
        corpo: l.corpo ?? '',
        apelido: l.apelido,
        handle: l.handle,
        criadoEm: l.criado_em,
      }));
  } catch (erro) {
    console.warn('publicações: não consegui ler o Supabase', erro);
    return null;
  }
}
