import type { ItemDoFeed } from './tipos';

export const TAGS_DO_FEED = ['Arroto', 'História', 'Dúvida', 'Zoeira'] as const;

export type TagDoFeed = (typeof TAGS_DO_FEED)[number];

const PADRAO_PREFIXO_TAG = /^\s*\[(Arroto|Hist[oó]ria|D[uú]vida|Zoeira)\]\s*/i;

function normalizarTag(bruta: string): TagDoFeed {
  const limpa = bruta.trim().toLowerCase();
  if (limpa === 'arroto') return 'Arroto';
  if (limpa === 'historia' || limpa === 'história') return 'História';
  if (limpa === 'duvida' || limpa === 'dúvida') return 'Dúvida';
  return 'Zoeira';
}

export function extrairTagECorpo(
  post: Pick<ItemDoFeed, 'corpo' | 'temAudio' | 'enderecoDoAudio' | 'anexo'>,
): { readonly tag: TagDoFeed; readonly corpoLimpo: string } {
  const corpo = post.corpo ?? '';
  const match = PADRAO_PREFIXO_TAG.exec(corpo);
  if (match) {
    return {
      tag: normalizarTag(match[1]),
      corpoLimpo: corpo.slice(match[0].length),
    };
  }
  const temAudio = Boolean(post.temAudio || post.enderecoDoAudio || post.anexo?.tipo === 'audio');
  return {
    tag: temAudio ? 'Arroto' : 'Zoeira',
    corpoLimpo: corpo,
  };
}

export function removerPrefixoTag(texto: string): string {
  return texto.replace(PADRAO_PREFIXO_TAG, '').trim();
}

export function aplicarTagNoCorpo(corpo: string, tag: TagDoFeed): string {
  const semPrefixo = removerPrefixoTag(corpo);
  if (!semPrefixo) return `[${tag}]`;
  return `[${tag}] ${semPrefixo}`;
}
