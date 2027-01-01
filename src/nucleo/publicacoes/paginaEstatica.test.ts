// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import {
  acrescentarPublicacoesAoSitemap,
  hashDasPublicacoes,
  montarPaginaDaPublicacao,
  textosDaPublicacao,
  type PublicacaoParaPagina,
} from './paginaEstatica';

const ORIGEM = 'https://arrotaaue.com.br';
const publicacao: PublicacaoParaPagina = {
  id: '11111111-2222-3333-4444-555555555555',
  titulo: '[Arroto] O trovão de sexta',
  corpo: '[Arroto] Saiu depois do guaraná <script>alert(1)</script> "$&"',
  apelido: 'Marcelo',
  handle: 'marcelo',
  criadoEm: '2026-12-30T12:00:00Z',
};
const modelo = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');

describe('página estática da publicação', () => {
  it('troca título, descrição, canonical e Open Graph do index.html real', () => {
    const html = montarPaginaDaPublicacao(modelo, publicacao, ORIGEM);
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const url = `${ORIGEM}/post/${publicacao.id}/`;
    expect(doc.title).toContain('Arroto de Marcelo no Auê');
    expect(doc.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(url);
    expect(doc.querySelector('meta[property="og:url"]')?.getAttribute('content')).toBe(url);
    expect(doc.querySelector('meta[property="og:title"]')?.getAttribute('content')).toBe(doc.title);
    expect(doc.querySelector('meta[property="og:description"]')?.getAttribute('content')).toContain('Saiu depois do guaraná');
    expect(doc.querySelectorAll('link[hreflang]')).toHaveLength(0);
    expect(doc.getElementById('root')).toBeTruthy();
    expect(doc.querySelector('script[type="module"]')).toBeTruthy();
  });

  it('não deixa o texto da pessoa virar marcação', () => {
    const html = montarPaginaDaPublicacao(modelo, publicacao, ORIGEM);
    expect(html).not.toContain('<script>alert(1)</script>');
    const json = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)![1];
    expect(JSON.parse(json).author.name).toBe('Marcelo');
  });

  it('publicação só com mídia não repete o título automático', () => {
    const textos = textosDaPublicacao({ ...publicacao, titulo: 'Mídia no perfil', corpo: '' });
    expect(textos.titulo).toBe('Publicação de Marcelo no Auê');
    expect(textos.texto).toBe('');
  });

  it('quebra o build se o index.html perder uma tag', () => {
    expect(() => montarPaginaDaPublicacao('<html></html>', publicacao, ORIGEM)).toThrow(/index\.html sem/);
  });

  it('entra no sitemap e muda o hash quando o texto muda', async () => {
    const sitemap = acrescentarPublicacoesAoSitemap('<urlset>\n</urlset>', [publicacao], ORIGEM);
    expect(sitemap).toContain(`<loc>${ORIGEM}/post/${publicacao.id}/</loc>`);
    expect(await hashDasPublicacoes([publicacao])).not.toBe(await hashDasPublicacoes([{ ...publicacao, corpo: 'outro' }]));
  });
});
