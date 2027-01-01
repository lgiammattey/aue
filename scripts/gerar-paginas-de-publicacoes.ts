/**
 * Roda depois do `vite build`, junto das páginas de grupos. Escreve em `dist/`:
 *   post/<id>/index.html   uma página por publicação pública
 *   post/lista.json        a identidade da lista (o agendamento compara com ela)
 *   sitemap.xml            ganha as páginas das publicações
 *
 * Mesma regra de falha do gerador de grupos: sem credencial, pula; leitura
 * falhou e `EXIGIR_GRUPOS=1` (publicação), para antes de tirar URL do Google.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { ORIGEM_CANONICA } from '../src/shared/enderecoPublico.ts';
import {
  acrescentarPublicacoesAoSitemap,
  hashDasPublicacoes,
  montarPaginaDaPublicacao,
} from '../src/nucleo/publicacoes/paginaEstatica.ts';
import { credenciaisDoBuild } from './grupos-do-supabase.ts';
import { lerPublicacoesPublicas } from './publicacoes-do-supabase.ts';

const DIST = join(import.meta.dirname, '..', 'dist');

const credenciais = credenciaisDoBuild();
if (!credenciais) {
  console.log('publicações: sem credencial do Supabase neste build, páginas puladas.');
  process.exit(0);
}

const publicacoes = await lerPublicacoesPublicas(credenciais.url, credenciais.chave);
if (!publicacoes) {
  if (process.env.EXIGIR_GRUPOS === '1') {
    console.error('publicações: leitura falhou e a publicação exige a lista. Nada foi publicado.');
    process.exit(1);
  }
  console.warn('publicações: leitura falhou, o site sai sem as páginas desta vez.');
  process.exit(0);
}

const modelo = readFileSync(join(DIST, 'index.html'), 'utf8');
for (const publicacao of publicacoes) {
  const pasta = join(DIST, 'post', publicacao.id);
  mkdirSync(pasta, { recursive: true });
  writeFileSync(join(pasta, 'index.html'), montarPaginaDaPublicacao(modelo, publicacao, ORIGEM_CANONICA));
}

mkdirSync(join(DIST, 'post'), { recursive: true });
writeFileSync(
  join(DIST, 'post', 'lista.json'),
  JSON.stringify({ hash: await hashDasPublicacoes(publicacoes), total: publicacoes.length, geradoEm: new Date().toISOString() }),
);

const caminhoDoSitemap = join(DIST, 'sitemap.xml');
writeFileSync(
  caminhoDoSitemap,
  acrescentarPublicacoesAoSitemap(readFileSync(caminhoDoSitemap, 'utf8'), publicacoes, ORIGEM_CANONICA),
);

console.log(`publicações: ${publicacoes.length} página(s) gerada(s) em dist/post/.`);
