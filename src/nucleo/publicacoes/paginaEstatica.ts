/**
 * Páginas estáticas das publicações (`/post/<id>/`, SOL-0052).
 *
 * Funções puras. Cada página é uma cópia do `index.html` do build com título,
 * descrição, canonical e Open Graph da publicação: o app sobe por cima e
 * mostra o post, e quem não roda JavaScript (robô de prévia, buscador) lê a
 * identidade certa. O áudio não entra na página: a URL dele é assinada e
 * expira em minutos.
 */

import { escaparHtml, resumoDaDescricao } from '../grupos/paginaEstatica.ts';

export interface PublicacaoParaPagina {
  readonly id: string;
  readonly titulo: string;
  readonly corpo: string;
  readonly apelido: string | null;
  readonly handle: string | null;
  readonly criadoEm: string;
}

export const ID_DE_PUBLICACAO = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const PREFIXO_DE_TAG = /^\s*\[(Arroto|Hist[oó]ria|D[uú]vida|Zoeira)\]\s*/i;
/** Título que o app gera sozinho quando a publicação é só mídia. */
const TITULO_AUTOMATICO = 'Mídia no perfil';

export function urlDaPublicacao(origem: string, id: string): string {
  return `${origem}/post/${id}/`;
}

export function textosDaPublicacao(publicacao: PublicacaoParaPagina): {
  readonly titulo: string;
  readonly descricao: string;
  readonly texto: string;
  readonly autor: string;
} {
  const autor = publicacao.apelido?.trim() || (publicacao.handle ? `@${publicacao.handle}` : 'alguém');
  const corpo = publicacao.corpo.replace(PREFIXO_DE_TAG, '').trim();
  const titulo = publicacao.titulo.replace(PREFIXO_DE_TAG, '').trim();
  const texto = corpo || (titulo === TITULO_AUTOMATICO ? '' : titulo);
  const ehArroto = [publicacao.corpo, publicacao.titulo].some((t) => /^\s*\[Arroto\]/i.test(t));
  const rotulo = `${ehArroto ? 'Arroto' : 'Publicação'} de ${autor} no Auê`;
  return {
    titulo: texto ? `${resumoDaDescricao(texto, 60)} | ${rotulo}` : rotulo,
    descricao: texto ? resumoDaDescricao(texto) : `Abra para ver e ouvir: ${rotulo}.`,
    texto,
    autor,
  };
}

function trocar(html: string, padrao: RegExp, valor: string, nome: string): string {
  if (!padrao.test(html)) throw new Error(`index.html sem ${nome}: a página da publicação sairia errada.`);
  return html.replace(padrao, () => valor);
}

export function montarPaginaDaPublicacao(modelo: string, publicacao: PublicacaoParaPagina, origem: string): string {
  const url = escaparHtml(urlDaPublicacao(origem, publicacao.id));
  const { titulo, descricao, texto, autor } = textosDaPublicacao(publicacao);
  const t = escaparHtml(titulo);
  const d = escaparHtml(descricao);
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'SocialMediaPosting',
    headline: titulo,
    description: descricao,
    url: urlDaPublicacao(origem, publicacao.id),
    datePublished: publicacao.criadoEm,
    author: { '@type': 'Person', name: autor },
    inLanguage: 'pt-BR',
  }).replace(/</g, '\\u003c');

  const meta = (atributo: 'name' | 'property', chave: string) =>
    new RegExp(`<meta\\s+${atributo}="${chave}"\\s+content="[^"]*"\\s*/>`);

  // Os comentários do index.html citam `<title>` e `<noscript>`: sem tirá-los,
  // a troca começaria dentro de um comentário e levaria junto o que vem depois.
  let html = modelo.replace(/<!--[\s\S]*?-->/g, '');
  html = trocar(html, /<title>[\s\S]*?<\/title>/, `<title>${t}</title>`, '<title>');
  html = trocar(html, meta('name', 'description'), `<meta name="description" content="${d}" />`, 'description');
  html = trocar(html, /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/, `<link rel="canonical" href="${url}" />`, 'canonical');
  html = html.replace(/\s*<link\s+rel="alternate"\s+hreflang="[^"]*"\s+href="[^"]*"\s*\/>/g, '');
  html = html.replace(/\s*<meta\s+property="og:locale:alternate"\s+content="[^"]*"\s*\/>/g, '');
  html = trocar(html, meta('property', 'og:type'), '<meta property="og:type" content="article" />', 'og:type');
  html = trocar(html, meta('property', 'og:url'), `<meta property="og:url" content="${url}" />`, 'og:url');
  html = trocar(html, meta('property', 'og:title'), `<meta property="og:title" content="${t}" />`, 'og:title');
  html = trocar(html, meta('property', 'og:description'), `<meta property="og:description" content="${d}" />`, 'og:description');
  html = trocar(html, meta('name', 'twitter:title'), `<meta name="twitter:title" content="${t}" />`, 'twitter:title');
  html = trocar(html, meta('name', 'twitter:description'), `<meta name="twitter:description" content="${d}" />`, 'twitter:description');
  html = trocar(
    html,
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
    `<script type="application/ld+json">${jsonLd}</script>`,
    'JSON-LD',
  );
  return trocar(
    html,
    /<noscript>[\s\S]*?<\/noscript>/,
    `<noscript>
      <h1>${t}</h1>
      <p>Por ${escaparHtml(autor)}</p>
${texto ? `      <p>${escaparHtml(texto)}</p>\n` : ''}      <p><a href="/">Ir para o mural do Auê</a></p>
    </noscript>`,
    '<noscript>',
  );
}

/** Muda quando muda qualquer coisa que aparece nas páginas, e só então. */
export async function hashDasPublicacoes(publicacoes: readonly PublicacaoParaPagina[]): Promise<string> {
  const linhas = [...publicacoes]
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((p) => JSON.stringify([p.id, p.titulo, p.corpo, p.apelido, p.handle]));
  const bytes = new TextEncoder().encode(linhas.join('\n'));
  const resumo = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(resumo))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function acrescentarPublicacoesAoSitemap(
  sitemap: string,
  publicacoes: readonly PublicacaoParaPagina[],
  origem: string,
): string {
  if (publicacoes.length === 0) return sitemap;
  const entradas = publicacoes
    .map(
      (p) => `  <url>
    <loc>${escaparHtml(urlDaPublicacao(origem, p.id))}</loc>
    <changefreq>weekly</changefreq>
    <priority>0.4</priority>
  </url>`,
    )
    .join('\n');
  return sitemap.replace('</urlset>', `${entradas}\n</urlset>`);
}
