// @vitest-environment jsdom
import * as analytics from '../../plataforma/web/analyticsArenaV2';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CardDoPost } from './CardDoPost';
import type { ItemDoFeed } from './tipos';

describe('CardDoPost (Formato Twitter / OpenDesign)', () => {
  afterEach(() => {
    cleanup();
  });

  const postExemplo: ItemDoFeed = {
    id: 'topico-1',
    tipo: 'topico',
    comunidadeSlug: 'arena-do-arroto',
    comunidadeAvatarUrl: 'https://cdn.test/arena.jpg',
    titulo: 'O arroto que ecoou no estádio',
    corpo: 'Estava 0x0 quando soltei o trovão e a torcida calou.',
    autorNome: 'Mestre do Eco',
    autorHandle: 'mestre_eco',
    autorAvatarUrl: 'https://cdn.test/avatar-mestre.jpg',
    criadoEm: '2026-10-20T12:00:00Z',
    respostasTotal: 7,
    nota: 88,
  };

  it('renderiza o post com avatar lateral em imagem, autor com handle, tempo e placa de nota sem comunidade', () => {
    render(
      <MemoryRouter>
        <CardDoPost
          post={{ ...postExemplo, temAudio: true }}
          salvo={false}
          audioTocando={false}
          tempoAtualDoAudio={0}
          duracaoDoAudio={null}
          aoAlternarSalvar={vi.fn()}
          aoTocarAudio={vi.fn()}
        />
      </MemoryRouter>,
    );

    const imgAvatar = screen.getByRole('img', { name: 'Mestre do Eco' });
    expect(imgAvatar).toBeTruthy();
    expect(imgAvatar.getAttribute('src')).toBe('https://cdn.test/avatar-mestre.jpg');
    expect(screen.getByText('Mestre do Eco')).toBeTruthy();
    expect(screen.getAllByText('@mestre_eco').length).toBeGreaterThan(0);
    const metadadosDoAutor = document.querySelector('.post-meta-details');
    expect(metadadosDoAutor?.querySelector('.post-meta-handle')?.textContent).toBe('@mestre_eco');
    expect(metadadosDoAutor?.querySelector('time')).toBeTruthy();
    expect(screen.queryByRole('link', { name: /Abrir comunidade/ })).toBeNull();
    expect(screen.getByRole('img', { name: 'Nota: 88 de 100' })).toBeTruthy();
    expect(screen.getByText('NOTA')).toBeTruthy();
    expect(screen.getByText('O arroto que ecoou no estádio')).toBeTruthy();
    expect(screen.getByText('Estava 0x0 quando soltei o trovão e a torcida calou.')).toBeTruthy();
  });

  it('em post com áudio, Desafiar fica visível no card e sai do menu', () => {
    const aoDesafiar = vi.fn();
    render(
      <MemoryRouter>
        <CardDoPost post={{ ...postExemplo, temAudio: true }} audioTocando={false} tempoAtualDoAudio={0} duracaoDoAudio={null} aoDesafiar={aoDesafiar} />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Desafiar @mestre_eco' }));
    expect(aoDesafiar).toHaveBeenCalledOnce();
    expect(aoDesafiar).toHaveBeenCalledWith('card');
    expect(screen.queryByRole('button', { name: 'Mais ações' })).toBeNull();
  });

  it('troca a foto que não carrega pela inicial', () => {
    render(
      <MemoryRouter>
        <CardDoPost post={postExemplo} audioTocando={false} tempoAtualDoAudio={0} duracaoDoAudio={null} />
      </MemoryRouter>,
    );
    fireEvent.error(screen.getByRole('img', { name: 'Mestre do Eco' }));
    expect(screen.queryByRole('img', { name: 'Mestre do Eco' })).toBeNull();
    expect(document.querySelector('.post-avatar-fallback')?.textContent).toBe('M');
  });

  it('mostra só a nota junto ao player, sem distinção visual pela data de avaliação', () => {
    render(
      <MemoryRouter>
        <CardDoPost post={{ ...postExemplo, nota: 73, notaRetrospectiva: true, temAudio: true }} audioTocando={false} tempoAtualDoAudio={0} duracaoDoAudio={null} />
      </MemoryRouter>,
    );
    expect(screen.queryByText('AVALIADO DEPOIS')).toBeNull();
    expect(screen.getByRole('img', { name: 'Nota: 73 de 100' }).closest('.post-audio-wrapper')?.querySelector('[aria-label="Player do arroto"]')).toBeTruthy();
  });

  it('omite somente o fallback de mídia em post pessoal sem texto e preserva título autoral', () => {
    const postDeMidia: ItemDoFeed = {
      ...postExemplo,
      id: 'causo-midia',
      origem: 'pessoal',
      titulo: 'Mídia no perfil',
      corpo: '',
      anexo: { tipo: 'imagem', url: 'https://cdn.test/midia.jpg' },
    };

    const { rerender } = render(
      <MemoryRouter>
        <CardDoPost post={postDeMidia} audioTocando={false} tempoAtualDoAudio={0} duracaoDoAudio={null} />
      </MemoryRouter>,
    );

    expect(screen.queryByText('Mídia no perfil')).toBeNull();
    expect(document.querySelector('.post-media-image img')).toBeTruthy();

    rerender(
      <MemoryRouter>
        <CardDoPost
          post={{ ...postDeMidia, anexo: { tipo: 'audio', url: 'https://cdn.test/midia.mp3' } }}
          audioTocando={false}
          tempoAtualDoAudio={0}
          duracaoDoAudio={null}
        />
      </MemoryRouter>,
    );

    expect(screen.queryByText('Mídia no perfil')).toBeNull();

    rerender(
      <MemoryRouter>
        <CardDoPost
          post={{ ...postDeMidia, titulo: 'Meu primeiro arroto filmado' }}
          audioTocando={false}
          tempoAtualDoAudio={0}
          duracaoDoAudio={null}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText('Meu primeiro arroto filmado')).toBeTruthy();
  });

  it('dispara ação de curtir e abrir comentários com ícones estilo Twitter', () => {
    const aoCurtir = vi.fn();
    const aoAbrirComentarios = vi.fn();

    render(
      <MemoryRouter>
        <CardDoPost
          post={postExemplo}
          salvo={false}
          audioTocando={false}
          tempoAtualDoAudio={0}
          duracaoDoAudio={null}
          aoCurtir={aoCurtir}
          aoAbrirComentarios={aoAbrirComentarios}
          aoAlternarSalvar={vi.fn()}
          aoTocarAudio={vi.fn()}
        />
      </MemoryRouter>,
    );

    const btnComentarios = screen.getByRole('button', { name: /7 comentários/i });
    fireEvent.click(btnComentarios);
    expect(aoAbrirComentarios).toHaveBeenCalledOnce();

    const btnCurtir = screen.getByRole('button', { name: /Curtir/i });
    fireEvent.click(btnCurtir);
    expect(aoCurtir).toHaveBeenCalledOnce();
  });

  it('deixa salvar indisponível sem uma porta de persistência', () => {
    render(
      <MemoryRouter>
        <CardDoPost
          post={postExemplo}
          salvo={false}
          audioTocando={false}
          tempoAtualDoAudio={0}
          duracaoDoAudio={null}
          aoTocarAudio={vi.fn()}
        />
      </MemoryRouter>,
    );

    expect(screen.getByRole('button', { name: 'Salvar' }).hasAttribute('disabled')).toBe(true);
  });

  const mostrar = (extra: Partial<React.ComponentProps<typeof CardDoPost>> = {}, post: ItemDoFeed = postExemplo) =>
    render(
      <MemoryRouter>
        <CardDoPost
          post={post}
          audioTocando={false}
          tempoAtualDoAudio={0}
          duracaoDoAudio={null}
          aoTocarAudio={vi.fn()}
          {...extra}
        />
      </MemoryRouter>,
    );

  const abrirECopiar = () => {
    fireEvent.click(screen.getByRole('button', { name: /^Compartilhar$/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Copiar link' }));
  };

  it('compartilhar abre WhatsApp, Telegram e copiar link', async () => {
    const writeText = vi.fn(async () => undefined);
    Object.assign(navigator, { clipboard: { writeText }, share: undefined });
    mostrar();
    abrirECopiar();
    const url = `${window.location.origin}/u/mestre_eco#post-topico-1`;
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(url));
    expect(await screen.findByRole('button', { name: 'Copiado!' })).toBeTruthy();
    const whatsapp = screen.getByRole('link', { name: 'WhatsApp' }).getAttribute('href')!;
    expect(whatsapp.startsWith('https://wa.me/?text=')).toBe(true);
    expect(decodeURIComponent(whatsapp)).toContain(url);
    expect(screen.getByRole('link', { name: 'Telegram' }).getAttribute('href')).toContain(`url=${encodeURIComponent(url)}`);
    expect(screen.queryByRole('button', { name: 'Mais opções' })).toBeNull();
  });

  it('só o clique no WhatsApp é medido, uma vez por clique', async () => {
    const medir = vi.spyOn(analytics, 'registrarEventoGA4').mockImplementation(() => {});
    const writeText = vi.fn(async () => undefined);
    Object.assign(navigator, { clipboard: { writeText }, share: undefined });
    mostrar();
    abrirECopiar();
    await waitFor(() => expect(writeText).toHaveBeenCalled());
    expect(medir).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('link', { name: 'WhatsApp' }));
    expect(medir).toHaveBeenCalledExactlyOnceWith('compartilhou_whatsapp', { origem: 'post', idioma: 'pt' });
    medir.mockRestore();
  });

  it('publicação com id próprio compartilha /post/:id/ no endereço oficial', async () => {
    const writeText = vi.fn(async () => undefined);
    Object.assign(navigator, { clipboard: { writeText }, share: undefined });
    const id = '11111111-2222-3333-4444-555555555555';
    mostrar({}, { ...postExemplo, id: `topico-${id}` });
    abrirECopiar();
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(`https://arrotaaue.com.br/post/${id}/`));
  });

  it('causo compartilha /historia/:id', async () => {
    const writeText = vi.fn(async () => undefined);
    Object.assign(navigator, { clipboard: { writeText }, share: undefined });
    mostrar({}, { ...postExemplo, id: 'causo-abc', tipo: 'causo' });
    abrirECopiar();
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/historia/abc`));
  });

  it('sem permissão de área de transferência não diz "Copiado!": entrega o link para copiar', async () => {
    Object.assign(navigator, { clipboard: { writeText: vi.fn(async () => { throw new Error('negado'); }) }, share: undefined });
    const prompt = vi.spyOn(window, 'prompt').mockReturnValue(null);
    mostrar();
    abrirECopiar();
    await waitFor(() => expect(prompt).toHaveBeenCalledWith('Copie o link:', `${window.location.origin}/u/mestre_eco#post-topico-1`));
    expect(screen.queryByText('Copiado!')).toBeNull();
    prompt.mockRestore();
  });

  it('usa o compartilhamento nativo em "Mais opções" quando existe', async () => {
    const share = vi.fn(async () => undefined);
    Object.assign(navigator, { share });
    mostrar();
    fireEvent.click(screen.getByRole('button', { name: /^Compartilhar$/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Mais opções' }));
    await waitFor(() => expect(share).toHaveBeenCalledWith({
      title: `Olha essa de ${postExemplo.autorNome} no Auê:`,
      url: `${window.location.origin}/u/mestre_eco#post-topico-1`,
    }));
    Object.assign(navigator, { share: undefined });
  });

  it('botão sem ação fica desabilitado e explica, em vez de não fazer nada', () => {
    mostrar({ aoCurtir: undefined, aoAlternarSalvar: undefined, salvo: false });
    for (const nome of ['Curtir', 'Salvar']) {
      const botao = screen.getByRole('button', { name: nome });
      expect(botao.hasAttribute('disabled'), nome).toBe(true);
      expect(botao.getAttribute('title'), nome).toMatch(/não está disponível|indisponível/i);
    }
  });

  it('organiza curtida simples, comentários, tag e autor no rodapé limpo do card', () => {
    mostrar({ salvo: false, aoCurtir: vi.fn(), aoAlternarSalvar: vi.fn() });
    const toolbar = screen.getByRole('toolbar', { name: 'Ações do post' });

    for (const nome of ['Curtir', /7 comentários/i, 'Salvar', 'Compartilhar']) {
      expect(screen.getByRole('button', { name: nome })).toBeTruthy();
    }

    expect(screen.getByText('Zoeira').classList.contains('post-category')).toBe(true);
    expect(toolbar.querySelector('.post-footer-author')).toBeNull();
    expect(screen.queryByRole('group', { name: 'Reações competitivas' })).toBeNull();
  });

  it('oferece Desafiar no menu sem competir com Comentar', () => {
    const aoDesafiar = vi.fn();
    mostrar({ aoDesafiar });
    fireEvent.click(screen.getByRole('button', { name: 'Mais ações' }));
    const botao = screen.getByRole('menuitem', { name: 'Desafiar @mestre_eco' });
    expect(screen.queryByRole('button', { name: 'Puxar X1' })).toBeNull();
    fireEvent.click(botao);
    expect(aoDesafiar).toHaveBeenCalledOnce();
    expect(aoDesafiar).toHaveBeenCalledWith('menu');
  });

  it('mostra contagens e marca o que a conta já fez; os cliques chegam aos handlers', () => {
    const aoCurtir = vi.fn();
    const aoAlternarSalvar = vi.fn();
    mostrar({
      reacoes: { like: 3, fogo: 0, nojo: 0, trofeu: 0 },
      minhas: ['like'],
      salvo: true,
      aoCurtir,
      aoAlternarSalvar,
    });
    expect(screen.getByRole('button', { name: 'Curtir' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: 'Curtir' }).textContent).toContain('3');
    expect(screen.getByRole('button', { name: 'Salvo' }).getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: 'Curtir' }));
    fireEvent.click(screen.getByRole('button', { name: 'Salvo' }));
    expect(aoCurtir).toHaveBeenCalledOnce();
    expect(aoAlternarSalvar).toHaveBeenCalledOnce();
  });

  it('mostra "Mais ações" só quando há o que fazer (apagar o próprio ou denunciar o dos outros)', () => {
    mostrar({});
    expect(screen.queryByRole('button', { name: 'Mais ações' })).toBeNull();
    cleanup();
    const aoDenunciar = vi.fn();
    mostrar({ aoDenunciar });
    fireEvent.click(screen.getByRole('button', { name: 'Mais ações' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Denunciar' }));
    expect(aoDenunciar).toHaveBeenCalledOnce();
  });

  describe('vídeo do YouTube/TikTok', () => {
    const renderizar = (post: ItemDoFeed) =>
      render(
        <MemoryRouter>
          <CardDoPost
            post={post}
            salvo={false}
            audioTocando={false}
            tempoAtualDoAudio={0}
            duracaoDoAudio={null}
            aoAlternarSalvar={vi.fn()}
            aoTocarAudio={vi.fn()}
          />
        </MemoryRouter>,
      );
    const iframe = () => document.querySelector('iframe.post-video');

    it('tópico espelhado do acervo (link no texto, sem anexo) ganha o player clicável', () => {
      renderizar({ ...postExemplo, corpo: 'Concurso de Rap em Arrotos.\nhttps://youtu.be/nXazacLACYw' });
      expect(iframe()).toBeNull();
      fireEvent.click(screen.getByRole('button', { name: /Reproduzir/i }));
      expect(iframe()?.getAttribute('src')).toContain('youtube-nocookie.com/embed/nXazacLACYw');
    });

    it('anexo de vídeo continua mandando no que é embutido', () => {
      renderizar({
        ...postExemplo,
        corpo: 'veja https://youtu.be/aaaaaaaaaaa',
        anexo: { tipo: 'videoExterno', url: 'https://www.youtube.com/watch?v=bbbbbbbbbbb' },
      });
      fireEvent.click(screen.getByRole('button', { name: /Reproduzir/i }));
      expect(iframe()?.getAttribute('src')).toContain('/embed/bbbbbbbbbbb');
    });

    it('post com imagem ou áudio não vira player só porque o texto cita um link', () => {
      renderizar({ ...postExemplo, corpo: 'https://youtu.be/nXazacLACYw', anexo: { tipo: 'imagem', url: 'https://cdn.test/a.jpg' } });
      expect(iframe()).toBeNull();
    });

    it('sem link de vídeo, não há player', () => {
      renderizar(postExemplo);
      expect(iframe()).toBeNull();
    });
  });

  it('não duplica título com prefixo de tag em post pessoal nem exibe texto repetido', () => {
    const { rerender } = render(
      <MemoryRouter>
        <CardDoPost
          post={{
            ...postExemplo,
            origem: 'pessoal',
            comunidadeSlug: '',
            titulo: '[Zoeira] Agr sim essa porra voltou!',
            corpo: '[Zoeira] Agr sim essa porra voltou!',
          }}
          audioTocando={false}
          tempoAtualDoAudio={0}
          duracaoDoAudio={null}
        />
      </MemoryRouter>,
    );

    expect(document.querySelector('.post-category')?.textContent).toBe('Zoeira');
    expect(document.querySelector('.post-topic-tag')).toBeNull();
    expect(screen.getAllByText('Agr sim essa porra voltou!')).toHaveLength(1);

    const textoLongo = 'a'.repeat(140);
    rerender(
      <MemoryRouter>
        <CardDoPost
          post={{
            ...postExemplo,
            origem: 'pessoal',
            comunidadeSlug: '',
            titulo: `[Zoeira] ${textoLongo.slice(0, 110)}`,
            corpo: `[Zoeira] ${textoLongo}`,
          }}
          audioTocando={false}
          tempoAtualDoAudio={0}
          duracaoDoAudio={null}
        />
      </MemoryRouter>,
    );

    expect(document.querySelector('.post-topic-tag')).toBeNull();
    expect(screen.getAllByText(textoLongo)).toHaveLength(1);
  });
});
