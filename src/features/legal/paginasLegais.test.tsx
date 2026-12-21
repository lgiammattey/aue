/**
 * O que as duas páginas legais não podem deixar de dizer.
 *
 * Cada asserção aqui corresponde a uma afirmação que já esteve errada, ausente
 * ou implícita demais — e que, sendo documento publicado, custa caro quando
 * volta a estar.
 */
import { describe, expect, it, vi, afterEach } from 'vitest';
import { createElement } from 'react';
import type { FC } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';

import { PoliticaDePrivacidade } from './PoliticaDePrivacidade';
import { TermosDeUso } from './TermosDeUso';
import { FLAGS } from '../../shared/flags';

function montar(componente: FC): string {
  return renderToStaticMarkup(createElement(MemoryRouter, null, createElement(componente)));
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('política de privacidade', () => {
  it('informa o Google Analytics e não trata abertura de opções como compartilhamento confirmado', () => {
    const html = montar(PoliticaDePrivacidade);
    expect(html).toContain('Google Analytics');
    expect(html).toContain('não confirma que o áudio foi enviado');
    expect(html).not.toContain('Não usa Google Analytics');
  });
  it('diz com todas as letras que o áudio fica guardado sem prazo', () => {
    /*
      DECISÃO DE PRODUTO DE LUIZ: passados os 7 dias, o acesso é bloqueado e o
      arquivo é MANTIDO. O texto anterior dizia apenas "as gravações não são
      apagadas automaticamente" — verdade, mas do tipo que a pessoa completa
      sozinha imaginando um prazo.

      E o inverso é igualmente proibido: NÃO inventar prazo de expurgo. Um prazo
      escrito numa política é promessa que exige código que não existe.
    */
    const html = montar(PoliticaDePrivacidade);
    expect(html).toContain('sem prazo');
    expect(html).toContain('não existe prazo de exclusão automática');
    expect(html).toContain('O arquivo continua guardado');
    // O que expira é o acesso, e isso continua dito.
    expect(html).toContain('O <strong>link</strong> de uma batalha');
  });

  it('não promete sigilo que o app não entrega', () => {
    // A chave anônima do app é pública: qualquer pessoa consegue ouvir qualquer
    // áudio não escondido.
    expect(montar(PoliticaDePrivacidade)).toContain('não é um segredo');
  });

  it('diz o que a conta guarda e o que é público, sem prometer o que o app não faz', () => {
    const html = montar(PoliticaDePrivacidade);
    expect(html).toContain('Conta é opcional');
    expect(html).toContain('O e-mail nunca aparece no seu perfil');
    expect(html).toContain('Gravar para jogar não é autorizar a publicação');
    expect(html).toContain('Apagar minha resenha');
    expect(html).toContain('A foto de perfil fica numa');
    // Exclusão de conta ainda é por pedido: a página não pode fingir botão.
    expect(html).toContain('Ainda não existe');
    expect(html).not.toContain('não pede cadastro');
    expect(html).not.toContain('Não existe login');
  });

  it('distingue desafio privado e explica pedido pendente quando habilitado', () => {
    const anterior = FLAGS.dueloV2;
    try {
      FLAGS.dueloV2 = true;
      const html = montar(PoliticaDePrivacidade);
      expect(html).toContain('Áudio nos desafios por convite');
      expect(html).toContain('pode ficar pendente de confirmação');
      expect(html).toContain('batalhas antigas');
    } finally { FLAGS.dueloV2 = anterior; }
  });

  it('aponta para os termos de uso', () => {
    expect(montar(PoliticaDePrivacidade)).toContain('href="/termos"');
  });
});

describe('termos de uso', () => {
  it('existem, e dizem o que a pessoa aceita', () => {
    // Contrato MVP1 §3.10. Até esta mudança a palavra "termos" não aparecia em
    // `src/`: havia só `/privacidade`, e o contrato pede os dois documentos.
    const html = montar(TermosDeUso);
    expect(html).toContain('gravações feitas por você');
    expect(html).toContain('Moderação');
  });

  it('não inventa cobrança nem verificação de idade, e diz que a conta é opcional', () => {
    /*
      As três armadilhas deste documento, todas presentes no desenho original:

      - "plano opcional pago": Auê+ está desligado por flag e não há provedor de
        pagamento integrado. Cobrança escrita em termos é promessa de cobrar.
      - "suspender contas": não existe conta. O que existe é esconder conteúdo.
      - "conforme verificado na Entrada" (idade): não existe verificação nenhuma.
        A regra pode existir; a alegação de que ela é conferida, não.
    */
    const html = montar(TermosDeUso);
    expect(html).toContain('não existe cobrança');
    expect(html).toContain('conta, com e-mail e senha, é opcional');
    expect(html).toContain('Não existe verificação de idade');
  });

  it('explica a moderação do desafio sem alterar a regra antiga', () => {
    const anterior = FLAGS.dueloV2;
    try {
      FLAGS.dueloV2 = true;
      const html = montar(TermosDeUso);
      expect(html).toContain('No desafio por convite, uma denúncia');
      expect(html).toContain('Nas batalhas antigas');
    } finally { FLAGS.dueloV2 = anterior; }
  });

  it('aponta para a política de privacidade', () => {
    expect(montar(TermosDeUso)).toContain('href="/privacidade"');
  });
});

describe('quem responde, nos dois documentos', () => {
  it('a identificação do responsável está PUBLICADA, não pendente', async () => {
    /*
      Era um aviso vermelho de pendência de lançamento nos dois documentos.
      Luiz fechou a decisão em 2026-08-08: o responsável é a Buildea Labs.

      O teste trava o contrário do que travava antes — presença da
      identificação, e ausência do aviso de "ainda não foi publicada". CNPJ e
      endereço continuam fora de propósito: não foram informados, e política
      publicada não é lugar para número inventado.
    */
    for (const componente of [PoliticaDePrivacidade, TermosDeUso]) {
      const html = montar(componente);
      expect(html).toContain('Buildea Labs');
      expect(html).not.toContain('ainda não foi publicada');
    }
  });

  it('com a variável configurada, o contato aparece nos dois documentos', async () => {
    vi.resetModules();
    vi.stubEnv('VITE_CONTATO_PRIVACIDADE', 'buildealabs@gmail.com');

    const { PoliticaDePrivacidade: Politica } = await import('./PoliticaDePrivacidade');
    const { TermosDeUso: Termos } = await import('./TermosDeUso');

    for (const componente of [Politica, Termos]) {
      const html = montar(componente);
      expect(html).toContain('mailto:buildealabs@gmail.com');
    }
  });

  it('sem a variável, nenhum endereço é inventado — o aviso vermelho aparece', async () => {
    /*
      `VITE_*` é resolvida em tempo de BUILD. Um deploy feito sem
      `VITE_CONTATO_PRIVACIDADE` no environment publica a política com este
      aviso, e configurar a variável depois no painel não conserta: exige build
      novo. Este teste é o registro de que o ramo continua de pé — inventar um
      endereço para "ficar bonito" seria pior do que admitir a falta.
    */
    vi.resetModules();
    vi.stubEnv('VITE_CONTATO_PRIVACIDADE', undefined);

    const { PoliticaDePrivacidade: Politica } = await import('./PoliticaDePrivacidade');
    const html = montar(Politica);

    expect(html).not.toContain('mailto:');
    expect(html).toContain('canal de contato ainda não foi configurado');
  });
});

describe('moldura das páginas legais', () => {
  it.each([
    ['política de privacidade', PoliticaDePrivacidade, 'Política de privacidade'],
    ['termos de uso', TermosDeUso, 'Termos de uso'],
  ] as const)('%s usa a casca atual do Auê, com o título como H1', (_nome, componente, titulo) => {
    const html = montar(componente);

    expect(html).toContain('app od-informativo');
    expect(html).toContain('Navegação do Auê');
    expect([...html.matchAll(/<h1[\s>]/g)]).toHaveLength(1);
    expect(html).toMatch(new RegExp(`<h1>${titulo}</h1>`));
  });

  it('entra na casca clara atual de duas colunas (sem rightbar)', () => {
    const html = montar(TermosDeUso);

    expect(html).toContain('app od-informativo');
    expect(html).toContain('sidebar');
    expect(html).not.toContain('rightbar');
  });

  it('mantém os links institucionais separados no rodapé', () => {
    const html = montar(TermosDeUso);

    expect(html).toContain('href="/como-jogar"');
    expect(html).toContain('href="/como-arrotar"');
    expect(html).toContain('href="/tipos-de-arroto"');
    expect(html).toContain('href="/termos"');
    expect(html).toContain('href="/privacidade"');
  });
});
