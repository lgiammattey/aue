import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

import { ORIGEM_CANONICA, URL_CANONICA_DA_HOME } from '../shared/enderecoPublico';

/**
 * O contrato entre sitemap, canonical, robots e o endereço que o app usa.
 *
 * POR QUE ISTO EXISTE
 * -------------------
 * O domínio do Auê está escrito em cinco lugares, em quatro linguagens
 * diferentes: HTML, XML, texto puro e TypeScript. Nenhum deles falha quando
 * diverge — o site continua no ar, o build passa, os testes passam, e o único
 * sintoma é o buscador tratando as páginas como duplicata de outra coisa,
 * semanas depois, sem aviso.
 *
 * Foi exatamente esse o defeito que esta mudança conserta: `sitemap.xml`
 * declarava `/privacidade` como URL indexável enquanto o `index.html` servido
 * naquele caminho dizia que a canônica era a raiz. Duas fontes discordando sobre
 * a mesma URL, e quem decide é o canonical.
 *
 * A REGRA TRAVADA AQUI: **toda URL do sitemap tem que ter um HTML de entrada com
 * o canonical apontando para ela mesma.** É o que separa "listado" de
 * "indexável", e é a única forma de a lista não voltar a mentir.
 *
 * O que este arquivo NÃO promete: que a página vá ser indexada, ou ranquear. Ele
 * garante que a declaração está coerente. Contrato MVP1 §3.11 pede preparo
 * técnico e diz, com todas as letras, que aparecer no Google não é critério de
 * aceite.
 */

function ler(caminhoRelativo: string): string {
  const caminhoAteARaiz = caminhoRelativo.replace(/^\.\.\//, '../../');
  // O checkout no Windows entrega CRLF; o contrato é o conteúdo.
  return readFileSync(fileURLToPath(new URL(caminhoAteARaiz, import.meta.url)), 'utf8').replace(/\r\n/g, '\n');
}

/**
 * Cada rota indexável e o arquivo HTML que a serve.
 *
 * As entradas vêm de `vite.config.ts` (`build.rollupOptions.input`) e são
 * apontadas pelos rewrites de `vercel.json`. Acrescentar uma rota ao sitemap sem
 * acrescentar a entrada aqui derruba o teste — que é o ponto.
 */
const ENTRADAS: ReadonlyArray<{ caminho: string; arquivo: string; temOpenGraph: boolean }> = [
  { caminho: '/', arquivo: '../index.html', temOpenGraph: true },
  { caminho: '/en', arquivo: '../paginas/en.html', temOpenGraph: true },
  { caminho: '/como-jogar', arquivo: '../paginas/como-jogar.html', temOpenGraph: true },
  { caminho: '/como-arrotar', arquivo: '../paginas/como-arrotar.html', temOpenGraph: true },
  { caminho: '/tipos-de-arroto', arquivo: '../paginas/tipos-de-arroto.html', temOpenGraph: true },
  { caminho: '/ranking-de-arrotos', arquivo: '../paginas/ranking-de-arrotos.html', temOpenGraph: true },
  { caminho: '/grupos', arquivo: '../paginas/grupos.html', temOpenGraph: true },
  /*
    As duas legais ficam SEM Open Graph, e é decisão, não esquecimento: ninguém
    compartilha termo de uso no grupo do WhatsApp. Cada bloco `og:` a mais é
    mais um lugar onde o endereço envelhece calado. Se um dia precisarem, viram
    `true` aqui e o teste abaixo passa a cobrá-las.
  */
  { caminho: '/privacidade', arquivo: '../paginas/privacidade.html', temOpenGraph: false },
  { caminho: '/termos', arquivo: '../paginas/termos.html', temOpenGraph: false },
];

/** O valor de uma meta `og:*` ou `twitter:*` da página, ou `null`. */
function metaDe(html: string, nome: string): string | null {
  const achado = new RegExp(`(?:property|name)="${nome}" content="([^"]+)"`).exec(html);
  return achado ? achado[1] : null;
}

function canonicalDe(html: string): string | null {
  const achado = /<link\s+rel="canonical"\s+href="([^"]+)"\s*\/?>/.exec(html);
  return achado ? achado[1] : null;
}

function locsDoSitemap(): string[] {
  const sitemap = ler('../public/sitemap.xml');
  return [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}

/** A URL absoluta esperada para um caminho. A home leva barra; as outras, não. */
function urlEsperada(caminho: string): string {
  return caminho === '/' ? URL_CANONICA_DA_HOME : `${ORIGEM_CANONICA}${caminho}`;
}

describe('SEO público — sitemap, canonical e robots contam a mesma história', () => {
  it('cada entrada HTML declara o canonical da PRÓPRIA rota', () => {
    for (const { caminho, arquivo } of ENTRADAS) {
      const canonical = canonicalDe(ler(arquivo));
      expect(canonical, `${arquivo} ficou sem <link rel="canonical">`).toBe(urlEsperada(caminho));
    }
  });

  it('toda URL do sitemap tem uma entrada HTML que a reivindica', () => {
    // A direção que importa: listar no sitemap uma URL cujo HTML aponta para
    // outro canonical é pedir para o buscador ignorar a página.
    const declaradas = ENTRADAS.map(({ caminho }) => urlEsperada(caminho));
    for (const loc of locsDoSitemap()) {
      expect(declaradas, `${loc} está no sitemap sem entrada HTML com canonical próprio`).toContain(
        loc,
      );
    }
  });

  it('as duas páginas legais estão listadas — o Contrato MVP1 §3.10 pede as duas', () => {
    const locs = locsDoSitemap();
    expect(locs).toContain(`${ORIGEM_CANONICA}/privacidade`);
    expect(locs).toContain(`${ORIGEM_CANONICA}/termos`);
  });

  it('nenhuma entrada indexável se declara noindex', () => {
    for (const { arquivo } of ENTRADAS) {
      expect(ler(arquivo), `${arquivo} pede para não ser indexado`).not.toMatch(
        /<meta\s+name="robots"[^>]*noindex/i,
      );
    }
  });

  it('robots.txt aponta para o sitemap no mesmo domínio', () => {
    const robots = ler('../public/robots.txt');
    expect(robots).toContain(`Sitemap: ${ORIGEM_CANONICA}/sitemap.xml`);
  });

  it('o service worker não trata sitemap e robots como rota da SPA', () => {
    const config = ler('../vite.config.ts');
    expect(config).toContain('navigateFallbackAllowlist');
    expect(config).toContain('/^\\\/$/');
    expect(config).toContain('(?:x1|b|d|u|perfil|resenha|historia|conto)');
    expect(config).toContain('\\/[^/]+\\/?$');
    const allowlist = /navigateFallbackAllowlist:\s*\[([\s\S]*?)\],\n\s*\/\*/.exec(config)?.[1] ?? '';
    expect(allowlist, 'a allowlist do Workbox desapareceu').not.toBe('');
    expect(allowlist).toContain('|disputas|');
    expect(allowlist, 'grupo estático não pode receber index.html do cache').not.toMatch(/(?:\(|\|)g(?:\||\))/);
  });

  it('o domínio é o mesmo em todo lugar — inclusive no og:url e no JSON-LD da home', () => {
    /*
      Se alguém trocar o domínio no canonical e esquecer do og:url, o card
      compartilhado no WhatsApp passa a apontar para um endereço morto — e isso
      é o produto inteiro, porque o Auê se espalha por link.
    */
    const home = ler('../index.html');
    expect(home).toContain(`<meta property="og:url" content="${URL_CANONICA_DA_HOME}" />`);
    expect(home).toContain(`"url": "${URL_CANONICA_DA_HOME}"`);
    expect(home).toContain(`content="${ORIGEM_CANONICA}/og-image.png"`);
  });

  it('cada página com Open Graph aponta o card para ELA MESMA, com título e descrição próprios', () => {
    /*
      O DEFEITO QUE ISTO TRAVA, e ele é real: uma página de conteúdo sem tag
      `og:` nenhuma não fica "sem card" — ela fica com o card ERRADO. O
      rastreador do WhatsApp busca a URL, a hospedagem devolve HTML, e se esse
      HTML for o da home o link do manual chega no grupo com o título, a
      descrição e o endereço do jogo. Ninguém percebe olhando o site.

      Por isso o `og:url` é conferido contra o canonical da PRÓPRIA rota, e não
      só contra o domínio: um `og:url` apontando para a home é exatamente o bug,
      escrito à mão.
    */
    for (const { caminho, arquivo, temOpenGraph } of ENTRADAS) {
      const html = ler(arquivo);

      if (!temOpenGraph) {
        expect(
          metaDe(html, 'og:url'),
          `${arquivo} ganhou Open Graph sem entrar na lista — declare aqui`,
        ).toBeNull();
        continue;
      }

      expect(metaDe(html, 'og:url'), `${arquivo} sem og:url`).toBe(urlEsperada(caminho));

      for (const tag of ['og:title', 'og:description', 'twitter:title', 'twitter:description']) {
        const valor = metaDe(html, tag);
        expect(valor, `${arquivo} sem ${tag}`).toBeTruthy();
        expect((valor as string).length, `${arquivo}: ${tag} vazio`).toBeGreaterThan(10);
      }

      // Enquanto não existir arte por página, todas apontam para a mesma
      // imagem — e é melhor a mesma que nenhuma: link sem imagem no WhatsApp
      // vira uma linha de texto que ninguém clica.
      expect(metaDe(html, 'og:image'), `${arquivo} sem og:image`).toBe(
        `${ORIGEM_CANONICA}/og-image.png`,
      );
    }
  });

  it('nenhum arquivo público carrega um domínio antigo', () => {
    // `aue.app` foi o domínio SUPOSTO antes de 2026-08-08 e chegou a estar
    // escrito em vários lugares. Um resto dele em qualquer arquivo público é
    // canonical mentindo de novo.
    for (const arquivo of [
      '../index.html',
      '../paginas/en.html',
      '../paginas/como-jogar.html',
      '../paginas/como-arrotar.html',
      '../paginas/tipos-de-arroto.html',
      '../paginas/ranking-de-arrotos.html',
      '../paginas/grupos.html',
      '../paginas/privacidade.html',
      '../paginas/termos.html',
      '../public/sitemap.xml',
      '../public/robots.txt',
    ]) {
      const conteudo = ler(arquivo);
      // O `.replace` tira ponto final de frase: os comentários dos arquivos
      // citam o endereço no meio do texto, e `https://aue.vercel.app.` não é
      // outro domínio, é pontuação.
      const suspeitas = [...conteudo.matchAll(/https?:\/\/[a-z0-9.-]+/gi)].map((m) =>
        m[0].replace(/\.+$/, ''),
      );
      for (const url of suspeitas) {
        // Fontes e esquemas de terceiros são permitidos; o que não pode é outro
        // domínio do próprio Auê.
        if (/aue/i.test(url)) {
          expect(url, `${arquivo} referencia um domínio do Auê que não é o canônico`).toBe(
            ORIGEM_CANONICA,
          );
        }
      }
    }
  });

  it('as entradas legais avisam o rastreador sem JavaScript, em vez de servir vazio', () => {
    // Nenhuma delas é prerenderizada — o texto legal só aparece com JS. O
    // <noscript> é o que impede a URL de ser, para um rastreador que não
    // renderiza, uma página em branco.
    for (const arquivo of [
      '../paginas/como-jogar.html',
      '../paginas/como-arrotar.html',
      '../paginas/tipos-de-arroto.html',
      '../paginas/ranking-de-arrotos.html',
      '../paginas/grupos.html',
      '../paginas/privacidade.html',
      '../paginas/termos.html',
    ]) {
      const html = ler(arquivo);
      expect(html, `${arquivo} sem <noscript>`).toContain('<noscript>');
      expect(html).toContain('<h1>');
    }
  });

  it('o Firebase serve cada rota de conteúdo antes do catch-all', () => {
    /*
      POR QUE O FIREBASE ENTROU AQUI, e este é o buraco que a #138 fecha.

      Este teste conhecia só o `vercel.json`. Só que desde a #137 a hospedagem
      canônica é o Firebase — e lá o catch-all é `**`, não `/(.*)`. Uma rota sem
      rewrite próprio no `firebase.json` não dá erro: ela cai no `index.html`,
      é servida com o canonical da HOME, e o buscador trata a página como
      duplicata da raiz. Build passa, deploy passa, teste passava.

      Agora as duas hospedagens são cobradas pelo mesmo critério, com a mesma
      lista de rotas. Rota nova que esquecer uma das duas derruba a suíte.
    */
    const hospedagens = [
      {
        nome: 'firebase.json',
        rewrites: (
          JSON.parse(ler('../firebase.json')) as {
            hosting: { rewrites: Array<{ source?: string; regex?: string; destination: string }> };
          }
        ).hosting.rewrites,
      },
    ];

    // A home é arquivo físico; as páginas indexáveis usam HTML próprio.
    const rotas = ENTRADAS.map(({ caminho }) => caminho).filter((caminho) => caminho !== '/');

    for (const { nome, rewrites } of hospedagens) {
      const posicao = (fonte: string) => rewrites.findIndex((r) => r.source === fonte);
      expect(posicao('**'), `${nome} não pode devolver index.html para URL desconhecida`).toBe(-1);

      for (const rota of rotas) {
        const indice = posicao(rota);
        expect(indice, `${nome}: ${rota} não tem rewrite próprio`).toBeGreaterThan(-1);
        expect(rewrites[indice].destination).toBe(`${rota}.html`);
        expect(rewrites.find((r) => r.source === `${rota}/`)?.destination, `${nome}: ${rota}/ perdeu a compatibilidade`).toBe(`${rota}.html`);
      }
    }
  });

  it('o Hosting só reescreve aliases e padrões dinâmicos conhecidos', () => {
    const firebase = JSON.parse(ler('../firebase.json')) as {
      hosting: { rewrites: Array<{ source?: string; regex?: string; destination: string }> };
    };
    const fontes = new Map(firebase.hosting.rewrites.flatMap((regra) => regra.source ? [[regra.source, regra.destination]] : []));
    const regexes = new Map(firebase.hosting.rewrites.flatMap((regra) => regra.regex ? [[regra.regex, regra.destination]] : []));
    for (const rota of [
      '/feed', '/em-alta', '/seguindo', '/arena', '/arena/em-breve', '/desafios', '/disputas', '/perfil', '/login', '/entrar',
      '/redefinir-senha', '/admin', '/ranking', '/landing', '/versoes', '/mobile', '/versao-mobile',
    ]) {
      expect(fontes.get(rota), `${rota} deixou de funcionar ao recarregar`).toBe('/index.html');
      expect(fontes.get(`${rota}/`), `${rota}/ deixou de funcionar ao recarregar`).toBe('/index.html');
    }
    for (const regex of [
      '^/x1/[^/]+/?$', '^/b/[^/]+/?$', '^/d/[^/]+/?$', '^/u/[^/]+/?$', '^/perfil/[^/]+/?$',
      '^/resenha/[^/]+/?$', '^/historia/[^/]+/?$', '^/conto/[^/]+/?$', '^/g/[^/]+/?$',
    ]) {
      expect(regexes.get(regex), `${regex} deixou de funcionar ao recarregar`).toBe('/index.html');
    }
    for (const [source, destino] of fontes) {
      if (destino !== '/index.html') continue;
      expect(source, `${source} não pode aceitar segmentos extras`).not.toContain('**');
    }
    for (const [regex, destino] of regexes) {
      expect(destino).toBe('/index.html');
      expect(regex).toMatch(/^\^\/[^/]+\/\[\^\/\]\+\/\?\$$/);
    }
  });

  it('as rotas de comunidades e vídeos, que saíram do produto (ADR 0015), redirecionam com 301 para a home', () => {
    const firebase = JSON.parse(ler('../firebase.json')) as {
      hosting: {
        redirects: Array<{ source?: string; regex?: string; destination: string; type: number }>;
        rewrites: Array<{ source?: string; regex?: string; destination: string }>;
      };
    };
    for (const source of ['/comunidades', '/comunidade', '/videos', '/videos-de-arroto']) {
      expect(firebase.hosting.redirects).toContainEqual({ source, destination: '/', type: 301 });
      expect(firebase.hosting.rewrites.some((regra) => regra.source === source)).toBe(false);
    }
    const aposentadas = firebase.hosting.redirects.flatMap((regra) => regra.source ? [regra.source] : []);
    for (const source of [
      '/bondes', '/bondes/', '/comm', '/comm/', '/explorar', '/explorar/',
    ]) {
      expect(aposentadas, `${source} é alias real do roteador e precisa de 301`).toContain(source);
    }
    const regexes = firebase.hosting.redirects.flatMap((regra) => regra.regex ? [regra.regex] : []);
    for (const regex of [
      '^/comunidade/[^/]+/?$', '^/comunidades/[^/]+/?$', '^/c/[^/]+/?$', '^/c/[^/]+/novo/?$',
      '^/c/[^/]+/t/[^/]+/?$', '^/topico/[^/]+/?$', '^/t/[^/]+/?$',
    ]) expect(regexes, `${regex} é alias real do roteador e precisa de 301`).toContain(regex);
    expect(aposentadas.some((source) => source.includes('**')), 'redirect de rota aposentada não pode engolir URL inexistente').toBe(false);
  });

  it('o sitemap não lista rotas que saíram do produto', () => {
    const sitemap = ler('../public/sitemap.xml');
    expect(sitemap).not.toContain('/comunidades');
  });

  it('toda rota de conteúdo é entrada de build — senão o rewrite aponta para arquivo que não existe', () => {
    // Os rewrites mandam para `/como-jogar.html` e companhia. Esses arquivos só
    // chegam ao `dist/` porque o `vite.config.ts` os declara como entrada.
    // Tirar a entrada e manter o rewrite dá 404 numa URL que o sitemap jura que
    // existe.
    const config = ler('../vite.config.ts');
    for (const { caminho } of ENTRADAS) {
      const arquivo = caminho === '/' ? 'index.html' : `paginas/${caminho.slice(1)}.html`;
      expect(config, `${arquivo} não é entrada de build`).toContain(`entrada('${arquivo}')`);
    }
  });

  it('a instalação no iPhone tem ícone de verdade em todas as entradas', () => {
    // Quem abre uma dessas URLs no iPhone e adiciona à tela de início leva o
    // ícone declarado aqui. Sem estas tags, leva um retrato da página.
    for (const { arquivo } of ENTRADAS) {
      const html = ler(arquivo);
      expect(html, `${arquivo} sem apple-touch-icon`).toContain(
        '<link rel="apple-touch-icon" href="/apple-touch-icon.png" />',
      );
      expect(html).toContain('name="apple-mobile-web-app-capable"');
    }
  });

  it('o app só é publicado pelo Firebase; Vercel só mantém o redirect do legado', () => {
    /*
      O app continua no Firebase. A única configuração Vercel aceita no
      repositório serve o worker de migração de PWAs instalados no domínio
      histórico e redireciona todo o restante para o domínio oficial.

      Tirar a exceção de /sw.js faz o navegador receber 301 ao atualizar o
      worker instalado, algo que a especificação recusa. Transformar isto num
      rewrite ou num segundo build do jogo volta a criar duas produções.
    */
    const vercel = JSON.parse(ler('../vercel.json')) as {
      outputDirectory?: string;
      installCommand?: string;
      buildCommand?: string;
      headers?: Array<{ source: string; headers: Array<{ key: string; value: string }> }>;
      redirects?: Array<{ source: string; destination: string; statusCode: number }>;
      rewrites?: unknown;
    };
    expect(vercel.outputDirectory).toBe('dist');
    expect(vercel.installCommand).toBe('true');
    expect(vercel.buildCommand).toBe('rm -rf dist && mkdir -p dist && cp scripts/sw-legado-migracao.js dist/sw.js');
    expect(vercel.headers).toEqual([
      { source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache' }] },
    ]);
    expect(vercel.redirects).toEqual([
      { source: '/', destination: 'https://arrotaaue.com.br/', statusCode: 301 },
      {
        source: '/:path((?!sw\\.js$).*)',
        destination: 'https://arrotaaue.com.br/:path*',
        statusCode: 301,
      },
    ]);
    expect(vercel.rewrites).toBeUndefined();
    const firebase = JSON.parse(ler('../firebase.json')) as { hosting: { cleanUrls?: boolean } };
    // cleanUrls reescreve destinos `.html` e já derrubou o catch-all uma vez.
    expect(firebase.hosting.cleanUrls).toBeUndefined();
  });

  it('o build preserva a tela 404 do app com status HTTP de 404', () => {
    const config = ler('../vite.config.ts');
    expect(config).toContain("fileName: '404.html'");
    expect(config).toContain("const index = bundle['index.html']");
  });
});

/** Mural e Arena: os metadados descrevem o que a pessoa encontra no Auê. */
describe('SEO público — Arena e mural de arrotos', () => {
  const home = () => ler('../index.html');
  const comoJogar = () => ler('../paginas/como-jogar.html');

  it('o título e a descrição da home apresentam Arena e mural', () => {
    const html = home();
    const titulo = /<title>([^<]+)<\/title>/.exec(html)?.[1] ?? '';
    const descricao = /<meta name="description" content="([^"]+)"/.exec(html)?.[1] ?? '';

    expect(titulo.toLowerCase()).toContain('grave seu arroto');
    expect(titulo.toLowerCase()).toContain('resenha');
    expect(descricao.toLowerCase()).toContain('mural');
    expect(descricao.toLowerCase()).toContain('medição experimental');
  });

  it('o card compartilhado também diz quem somos, não só o que se faz', () => {
    // O card é o que chega no grupo do WhatsApp. Se ele descrever só a
    // mecânica, o link continua parecendo qualquer coisa.
    const html = home();
    expect(metaDe(html, 'og:title')?.toLowerCase()).toContain('arroto');
    expect(metaDe(html, 'twitter:title')?.toLowerCase()).toContain('arroto');
    expect(metaDe(html, 'og:description')).toContain('Grave seu arroto na Arena');
    expect(metaDe(html, 'twitter:description')).toBe(metaDe(html, 'og:description'));
  });

  it('os termos do produto aparecem no texto que o rastreador lê sem JavaScript', () => {
    /*
      Não é keyword stuffing: são formas pelas quais alguém procura este
      produto, e todas descrevem o que ele faz de verdade. O lugar delas é o
      <noscript> da home e a página que explica o Auê: o único conteúdo que
      existe antes do React montar.
    */
    const textoIndexavel = `${home()} ${comoJogar()}`.toLowerCase();

    for (const termo of [
      'mural de arrotos',
      'publicações públicas',
      'áudios',
      'medição experimental',
    ]) {
      expect(textoIndexavel, `sumiu do conteúdo indexável: ${termo}`).toContain(termo);
    }
  });

  it('nenhuma página indexável chama o Auê só de jogo, nem fala em "causo"', () => {
    for (const { arquivo, temOpenGraph } of ENTRADAS) {
      if (!temOpenGraph) continue;
      const html = ler(arquivo).replace(/<!--[\s\S]*?-->/g, '');
      const visivel = html.toLowerCase();

      expect(visivel, `${arquivo} voltou a chamar o Auê de jogo de arroto`).not.toContain(
        'jogo de arroto',
      );
      expect(visivel, `${arquivo} usa "causo"`).not.toMatch(/\bcausos?\b/);
      expect(visivel, `${arquivo} usa "peido"`).not.toContain('peido');
    }
  });

  it('o JSON-LD da home declara rede social e declara gratuito', () => {
    const bloco = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(home())?.[1];
    expect(bloco, 'a home ficou sem dados estruturados').toBeTruthy();

    const dados = JSON.parse(bloco as string) as Record<string, unknown>;
    expect(dados.applicationCategory).toBe('SocialNetworkingApplication');
    expect(dados.isAccessibleForFree).toBe(true);
    expect(String(dados.description).toLowerCase()).toContain('mural');
    expect(dados.url).toBe(URL_CANONICA_DA_HOME);
  });

  it('a página de como funciona responde as perguntas básicas, sem JavaScript', () => {
    // Se o texto só existisse no React, um rastreador que não renderiza veria
    // uma página vazia — e uma página vazia no sitemap é pior que nenhuma.
    const html = comoJogar().toLowerCase();
    const noscript = /<noscript>([\s\S]*?)<\/noscript>/.exec(html)?.[1] ?? '';

    expect(noscript).toContain('mural');
    expect(noscript).toContain('gravar');
    expect(noscript).toContain('experimental');
    expect(noscript).not.toContain('arena está sendo preparada');
    expect(noscript).not.toContain('placar e revanche');
    expect(noscript).toContain('navegador');
    expect(noscript).toContain('de graça');
  });

  it('o diretório de grupos deixa claro que são grupos externos, não as comunidades do Auê', () => {
    const html = ler('../paginas/grupos.html');
    const titulo = /<title>([^<]+)<\/title>/.exec(html)?.[1] ?? '';
    const noscript = /<noscript>([\s\S]*?)<\/noscript>/.exec(html)?.[1] ?? '';

    expect(titulo.toLowerCase()).toContain('grupos externos');
    expect(noscript).toContain('As comunidades do Auê ficam dentro do app');
  });

  it('batalha e desafio continuam FORA do sitemap', () => {
    // Conteúdo efêmero e por usuário. Listar `/b/` seria pedir para o buscador
    // indexar o link privado de uma disputa — que é a chave de acesso dela.
    for (const loc of locsDoSitemap()) {
      expect(loc, `${loc} não devia estar no sitemap`).not.toMatch(/\/(b|d)\//);
    }
  });

  it('o robots continua liberando o site e as rotas de batalha', () => {
    /*
      Liberar não é listar. O facebookexternalhit lê o robots ANTES de montar o
      card do link compartilhado — bloquear `/b/` mataria a prévia, que é o
      único jeito de o jogo se espalhar.
    */
    const robots = ler('../public/robots.txt');
    expect(robots).toMatch(/^User-agent: \*$/m);
    for (const rota of ['Allow: /', 'Allow: /b/', 'Allow: /d/']) {
      expect(robots, `robots.txt sem "${rota}"`).toContain(rota);
    }
    expect(robots, 'apareceu um Disallow — o site inteiro é público').not.toMatch(
      /^Disallow: \S/m,
    );
  });

  it('o arquivo de verificação do Search Console continua servido e íntegro', () => {
    /*
      É o que prova ao Google que o site é do dono. Ele mora em `public/`, e não
      é entrada de build de propósito: arquivo em `public/` é copiado como está e
      servido pela hospedagem ANTES de qualquer rewrite — o mesmo caminho do
      `favicon.ico`. Passar pelo `vite` transformaria o conteúdo, e o Google
      compara byte a byte.

      O conteúdo tem que repetir o próprio nome do arquivo. Renomear um sem o
      outro derruba a verificação em silêncio, semanas depois, e o sintoma é o
      site sumir do Search Console sem ninguém entender por quê.

      NÃO é segredo: este arquivo é publicamente acessível por natureza — é
      justamente assim que a verificação funciona.
    */
    const nomes = readdirSync(fileURLToPath(new URL('../../public', import.meta.url))).filter((n) =>
      /^google[a-f0-9]+\.html$/.test(n),
    );

    expect(nomes.length, 'sumiu o arquivo de verificação do Google em public/').toBe(1);
    expect(ler(`../public/${nomes[0]}`).trim()).toBe(`google-site-verification: ${nomes[0]}`);
  });

  it('as duas páginas legais continuam de pé e indexáveis', () => {
    for (const arquivo of ['../paginas/privacidade.html', '../paginas/termos.html']) {
      const html = ler(arquivo);
      expect(html).toMatch(/<meta name="robots" content="index, follow"/);
      expect(html).toContain('<link rel="canonical"');
    }
    const locs = locsDoSitemap();
    expect(locs).toContain(`${ORIGEM_CANONICA}/privacidade`);
    expect(locs).toContain(`${ORIGEM_CANONICA}/termos`);
    expect(locs).toContain(`${ORIGEM_CANONICA}/como-jogar`);
    expect(locs).toContain(`${ORIGEM_CANONICA}/como-arrotar`);
    expect(locs).toContain(`${ORIGEM_CANONICA}/tipos-de-arroto`);
    expect(locs).toContain(`${ORIGEM_CANONICA}/ranking-de-arrotos`);
  });

  it('a página de como arrotar ensina a técnica e manda pro jogo, sem JavaScript', () => {
    /*
      Ela existe para responder a busca de quem ainda não conhece o Auê. Se o
      texto só existisse no React, um rastreador que não renderiza veria uma
      página vazia — e URL vazia no sitemap é pior que URL nenhuma.

      A versão sem JavaScript acompanha a copy aprovada e apresenta as
      modalidades, sem recuperar orientações antigas contraditórias.
    */
    const noscript = /<noscript>([\s\S]*?)<\/noscript>/.exec(
      ler('../paginas/como-arrotar.html').toLowerCase(),
    )?.[1];

    expect(noscript, 'como-arrotar.html sem <noscript>').toBeTruthy();
    expect(ler('../paginas/como-arrotar.html')).not.toContain('\"@type\": \"HowTo\"');
    for (const termo of ['arroto alto', 'arroto longo', 'arroto explosivo', 'arroto grave', 'arrotar em público', 'gravar meu arroto']) {
      expect(noscript, `sumiu do texto sem JavaScript: ${termo}`).toContain(termo);
    }
  });

  it('a página de tipos de arroto cataloga os estilos e explica as notas, sem JavaScript', () => {
    const html = ler('../paginas/tipos-de-arroto.html');
    const noscript = /<noscript>([\s\S]*?)<\/noscript>/.exec(html.toLowerCase())?.[1];

    expect(noscript, 'tipos-de-arroto.html sem <noscript>').toBeTruthy();
    for (const termo of ['trovão', 'trator', 'rajada', 'fraseado', 'sopro oco', 'arena']) {
      expect(noscript, `sumiu do texto sem JavaScript: ${termo}`).toContain(termo);
    }

    // Valida JSON-LD FAQPage
    expect(html).toContain('"@type": "FAQPage"');
  });

  it('a página de ranking descreve a Arena atual sem prometer ranking ou nota geral', () => {
    const html = ler('../paginas/ranking-de-arrotos.html');
    const noscript = /<noscript>([\s\S]*?)<\/noscript>/.exec(html.toLowerCase())?.[1];

    expect(noscript, 'ranking-de-arrotos.html sem <noscript>').toBeTruthy();
    for (const termo of ['ranking ainda não está disponível', 'duração detectada', 'ruído do ambiente', 'laudo experimental']) {
      expect(noscript, `sumiu do texto sem JavaScript: ${termo}`).toContain(termo);
    }
    // Recorde de decibéis de terceiros, sem fonte conferida, não entra.
    expect(html.toLowerCase()).not.toContain('guinness');
    expect(html).not.toContain('112,4');
    expect(html).not.toContain('inteligência artificial do Auê');
    expect(html).not.toContain('escala de notas de 0 a 100');

    const json = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)?.[1];
    const dados = JSON.parse(json ?? '{}');
    expect(dados['@type']).toBe('FAQPage');
    expect(dados.mainEntity.map((item: { name: string }) => item.name)).toEqual([
      'O que a Arena mede?', 'O Auê tem ranking de arrotos?',
    ]);
    expect(dados.mainEntity[1].acceptedAnswer.text).toContain('Ainda não há ranking');
  });

  it('o diretório de grupos declara CollectionPage em JSON-LD', () => {
    const html = ler('../paginas/grupos.html');
    expect(html).toContain('"@type": "CollectionPage"');
    expect(html).toContain('"url": "https://arrotaaue.com.br/grupos"');
  });

});

describe('SEO público — home em inglês (/en)', () => {
  const ORIGEM_PT = URL_CANONICA_DA_HOME;
  const ORIGEM_EN = `${ORIGEM_CANONICA}/en`;

  /** Os `<link rel="alternate" hreflang>` da página, como pares idioma → URL. */
  function hreflangsDe(html: string): Record<string, string> {
    const pares = [...html.matchAll(/<link\s+rel="alternate"\s+hreflang="([^"]+)"\s+href="([^"]+)"\s*\/?>/g)];
    return Object.fromEntries(pares.map((m) => [m[1], m[2]]));
  }

  const PAR_ESPERADO = { 'pt-BR': ORIGEM_PT, en: ORIGEM_EN, 'x-default': ORIGEM_PT };

  it('a página em inglês é inglês: lang, locale, descrição e JSON-LD', () => {
    const html = ler('../paginas/en.html');
    expect(html).toMatch(/<html lang="en">/);
    expect(metaDe(html, 'og:locale')).toBe('en_US');
    expect(html).toContain('"inLanguage": "en"');
    expect(html).toContain('"priceCurrency": "USD"');
    const descricao = /<meta\s+name="description"\s+content="([^"]+)"/.exec(html)?.[1] ?? '';
    expect(descricao.length, 'description fora do tamanho que o Google exibe').toBeLessThanOrEqual(160);
    expect(descricao.length).toBeGreaterThan(70);
    const titulo = /<title>([^<]+)<\/title>/.exec(html)?.[1] ?? '';
    expect(titulo.length, 'title longo demais, o Google corta').toBeLessThanOrEqual(60);
  });

  it('hreflang é recíproco: a home PT e a home EN declaram o mesmo trio', () => {
    // Se um dos lados perde o par, o Google ignora os dois.
    expect(hreflangsDe(ler('../index.html'))).toEqual(PAR_ESPERADO);
    expect(hreflangsDe(ler('../paginas/en.html'))).toEqual(PAR_ESPERADO);
  });

  it('o sitemap lista /en com os mesmos alternates nos dois sentidos', () => {
    const sitemap = ler('../public/sitemap.xml');
    const bloco = (loc: string) => new RegExp(`<url><loc>${loc}</loc>.*?</url>`).exec(sitemap)?.[0] ?? '';
    for (const loc of [ORIGEM_PT, ORIGEM_EN]) {
      const url = bloco(loc);
      expect(url, `${loc} sumiu do sitemap`).not.toBe('');
      for (const [idioma, href] of Object.entries(PAR_ESPERADO)) {
        expect(url, `${loc} sem alternate ${idioma}`).toContain(`hreflang="${idioma}" href="${href}"`);
      }
    }
    // Nenhuma outra URL finge ter versão em inglês.
    expect((sitemap.match(/hreflang="en"/g) ?? []).length).toBe(2);
  });

  it('o Firebase serve /en e /en/ com en.html sem fallback genérico', () => {
    const { rewrites } = (JSON.parse(ler('../firebase.json')) as {
      hosting: { rewrites: Array<{ source?: string; regex?: string; destination: string }> };
    }).hosting;
    expect(rewrites.some((r) => r.source === '**')).toBe(false);
    for (const source of ['/en', '/en/']) {
      const indice = rewrites.findIndex((r) => r.source === source);
      expect(indice, `${source} sem rewrite`).toBeGreaterThan(-1);
      expect(rewrites[indice].destination).toBe('/en.html');
    }
  });

  it('a copy em inglês não vaza português, travessão nem "causo"', () => {
    const html = ler('../paginas/en.html');
    const corpo = /<noscript>([\s\S]*?)<\/noscript>/.exec(html)?.[1] ?? '';
    expect(corpo.length).toBeGreaterThan(500);
    expect(corpo).not.toMatch(/[—–]/);
    expect(corpo).not.toMatch(/\bcauso\b/i);
    // Palavras que só existem em português. Os nomes do site (Auê, Arena) e os
    // links para as páginas legais em PT ficam de fora de propósito.
    // Endereços também saem: o `com` de `arrotaaue.com.br` não é a palavra em português.
    const semLinks = corpo.replace(/<a [^>]*>[^<]*<\/a>/g, '').replace(/https?:\/\/[^\s"'<>]+/g, '');
    expect(semLinks).not.toMatch(/\b(arroto|arrotar|você|não|para|com)\b/i);
  });

  it('sem JavaScript o rastreador acha um H1 e o link para a versão PT', () => {
    const html = ler('../paginas/en.html');
    const corpo = /<noscript>([\s\S]*?)<\/noscript>/.exec(html)?.[1] ?? '';
    expect((corpo.match(/<h1>/g) ?? []).length).toBe(1);
    // Sem JavaScript não existe Arena, então o noscript não oferece um botão de gravar que não abre nada.
    expect(corpo).not.toContain('Record my burp');
    expect(corpo).not.toMatch(/Arena is in Portuguese/i);
    expect(corpo).toContain('hreflang="pt-BR"');
  });
});
