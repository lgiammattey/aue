/**
 * As páginas públicas de conteúdo usam `LayoutPublico`. O conteúdo (título,
 * texto e ordem) não muda quando a casca muda; a leitura segue dentro da
 * mesma navegação OpenDesign do restante da rede.
 */
import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import type { FC } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';

import { ComoJogar } from './ComoJogar';
import { ComoArrotar } from './ComoArrotar';
import { TiposDeArroto } from './TiposDeArroto';
import { RankingDeArrotos } from './RankingDeArrotos';

function montar(componente: FC): string {
  return renderToStaticMarkup(createElement(MemoryRouter, null, createElement(componente)));
}

describe('/como-jogar com a moldura pública', () => {
  it('tem um H1 só, e é o da página', () => {
    const html = montar(ComoJogar);
    expect([...html.matchAll(/<h1[\s>]/g)]).toHaveLength(1);
    expect(html).toMatch(/<h1>[\s\S]*Como funciona o Auê/);
  });

  it('explica a comunidade e a Arena disponível sem prometer nota ou X1', () => {
    const html = montar(ComoJogar);
    expect(html).toContain('Toque pra gravar');
    expect(html).toContain('a medição de duração e potência relativa é experimental');
    expect(html).not.toContain('A Arena está sendo preparada');
    expect(html).not.toContain('placar e revanche');
    expect(html).toContain('sem baixar um aplicativo');
    expect(html).not.toContain('burp game');
    expect(html).toContain('Os grupos de WhatsApp ficam fora do Auê');
  });

  it('usa a casca clara compartilhada', () => {
    const html = montar(ComoJogar);
    expect(html).toContain('app od-informativo');
    expect(html).toContain('Navegação do Auê');
  });

  it('leva pra política de privacidade e de volta pro jogo', () => {
    const html = montar(ComoJogar);
    expect(html).toContain('href="/privacidade"');
    expect(html).toContain('href="/"');
  });

  it('o rodapé atual mantém os links institucionais', () => {
    const html = montar(ComoJogar);
    expect(html).toContain('href="/como-jogar"');
    expect(html).toContain('href="/como-arrotar"');
    expect(html).toContain('href="/privacidade"');
    expect(html).toContain('href="/termos"');
  });
});

describe('/como-arrotar com a moldura pública', () => {
  it('tem um H1 só, e é o da página', () => {
    const html = montar(ComoArrotar);
    expect([...html.matchAll(/<h1[\s>]/g)]).toHaveLength(1);
    expect(html).toMatch(/<h1>[\s\S]*Como arrotar/);
  });

  it('apresenta técnicas passo a passo, lendas e aviso de saúde sem incentivar forçar o corpo', () => {
    const html = montar(ComoArrotar);
    expect(html).toContain('Engole vento, campeão');
    expect(html).toContain('Refri, o combustível do porco');
    expect(html).toContain('Chiclete, a arma do sonso');
    expect(html).toContain('O acorda vizinho');
    expect(html).toContain('A sirene');
    expect(html).toContain('O tiro de escopeta');
    expect(html).toContain('Demônio do porão');
    expect(html).toContain('Alfabeto, o chefão final');
    expect(html).toContain('Aqui é resenha, não é médico');
    expect(html).toContain('Migué da internet');
    expect(html).toContain('Quando parar de graça');
    expect(html).toContain('coisa de médico');
    expect(html).toContain('Sem forçar a voz');
    expect(html).not.toContain('cerveja');
  });

  it('não usa card nem caixa em volta das técnicas', () => {
    const html = montar(ComoArrotar);
    expect(html).not.toContain('como-arrotar-card');
    expect(html).not.toContain('como-arrotar-passo');
  });

  it('usa a casca clara compartilhada', () => {
    const html = montar(ComoArrotar);
    expect(html).toContain('app od-informativo');
    expect(html).toContain('Navegação do Auê');
  });

  it('leva de volta pro jogo e pra como jogar', () => {
    const html = montar(ComoArrotar);
    expect(html).toContain('href="/"');
    expect(html).toContain('href="/como-jogar"');
  });
});

describe('/tipos-de-arroto com a moldura pública', () => {
  it('tem um H1 só, e é o da página', () => {
    const html = montar(TiposDeArroto);
    expect([...html.matchAll(/<h1[\s>]/g)]).toHaveLength(1);
    expect(html).toMatch(/<h1>[\s\S]*Tipos de arroto/);
  });

  it('traz os cinco estilos e os critérios acústicos', () => {
    const html = montar(TiposDeArroto);
    expect(html).toContain('O Trovão');
    expect(html).toContain('O Trator');
    expect(html).toContain('A Rajada');
    expect(html).toContain('O Fraseado');
    expect(html).toContain('O Sopro Oco');
    expect(html).toContain('duração');
    expect(html).toContain('potência');
  });

  it('usa a casca compartilhada e links de retorno', () => {
    const html = montar(TiposDeArroto);
    expect(html).toContain('app od-informativo');
    expect(html).toContain('href="/como-arrotar"');
    expect(html).toContain('href="/ranking-de-arrotos"');
  });
});

describe('/ranking-de-arrotos com a moldura pública', () => {
  it('tem um H1 só, e é o da página', () => {
    const html = montar(RankingDeArrotos);
    expect([...html.matchAll(/<h1[\s>]/g)]).toHaveLength(1);
    expect(html).toMatch(/<h1>[\s\S]*Ranking de arrotos no Auê/);
  });

  it('exibe o placar ao vivo e explica o laudo experimental sem promessas irreais', () => {
    const html = montar(RankingDeArrotos);
    expect(html).not.toContain('Guinness');
    expect(html).not.toContain('112,4 dB');
    expect(html).toContain('Top arrotadores');
    expect(html).toContain('duração detectada');
    expect(html).toContain('relativo ao ruído do ambiente');
    expect(html).not.toContain('YAMNet');
    expect(html).not.toContain('Tá roubado. Não é possível.');
  });

  it('usa a casca compartilhada e links de retorno', () => {
    const html = montar(RankingDeArrotos);
    expect(html).toContain('app od-informativo');
    expect(html).toContain('href="/como-jogar"');
    expect(html).toContain('href="/tipos-de-arroto"');
  });
});

describe('voz das páginas públicas', () => {
  const paginas: ReadonlyArray<[string, FC]> = [
    ['/como-jogar', ComoJogar],
    ['/como-arrotar', ComoArrotar],
    ['/tipos-de-arroto', TiposDeArroto],
    ['/ranking-de-arrotos', RankingDeArrotos],
  ];

  it.each(paginas)('%s não chama o Auê de jogo de arroto nem fala em "causo"', (_rota, componente) => {
    const texto = montar(componente).replace(/<[^>]+>/g, ' ').toLowerCase();

    expect(texto).not.toContain('jogo de arroto');
    expect(texto).not.toMatch(/\bcausos?\b/);
  });

  it('a faixa final convida pra participar, sem falar em competição', () => {
    const html = montar(ComoArrotar);

    expect(html).toContain('Treinou? Então prova.');
    expect(html).toContain('Soltar o monstro');
    expect(html).not.toContain('Bora fazer barulho?');
    expect(html).not.toContain('entra na competição');
  });

  it('a navegação atual tem o atalho para o feed e guias', () => {
    const html = montar(ComoJogar);

    expect(html).toContain('aria-label="Menu principal"');
    expect(html).toContain('href="/feed"');
  });
});
