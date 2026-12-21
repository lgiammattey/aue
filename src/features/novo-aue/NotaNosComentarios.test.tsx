// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ModalComentarios } from './ModalComentarios';
import { PreviaDaConversa } from './PreviaDaConversa';
import { ThreadDeComentarios } from './ThreadDeComentarios';
import type { ItemComentario, ItemDoFeed } from './tipos';

const post: ItemDoFeed = { id: 'topico-1', tipo: 'topico', comunidadeSlug: 'arena', titulo: 'Post', corpo: 'Causo', autorNome: 'Lia', criadoEm: '2026-10-22T12:00:00Z', respostasTotal: 1 };
const resposta: ItemComentario = { id: 'resposta', autorNome: 'Bia', conteudo: 'Meu som', criadoEm: '2026-10-22T12:05:00Z', nivel: 0, notaRetrospectiva: 0, notaAvaliadaDepois: true, anexo: { tipo: 'audio', url: 'https://example.test/audio.webm' } };
const superfícies = {
  previa: (c: ItemComentario) => <PreviaDaConversa post={post} comentarios={[c]} temMais={false} aoCarregarMais={vi.fn()} aoResponder={vi.fn()} />,
  thread: (c: ItemComentario) => <ThreadDeComentarios post={post} comentarios={[c]} carregando={false} enviando={false} aoVoltar={vi.fn()} aoEnviarComentario={vi.fn(async () => true)} />,
  modal: (c: ItemComentario) => <ModalComentarios aberto post={post} comentarios={[c]} carregando={false} enviando={false} aoFechar={vi.fn()} aoEnviarComentario={vi.fn(async () => true)} />,
};
const criados: string[] = [];
beforeEach(() => {
  criados.length = 0;
  vi.stubGlobal('Audio', class extends EventTarget {
    paused = true;
    play = async () => {};
    pause() {}
    constructor(url: string) { super(); criados.push(url); }
  });
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
describe('Nota junto ao áudio de respostas', () => {
  it.each(Object.entries(superfícies))('%s mantém o player, nota zero acessível e remove texto antigo', (_nome, componente) => {
    const { container } = render(<MemoryRouter>{componente(resposta)}</MemoryRouter>);
    const botao = screen.getByRole('button', { name: 'Ouvir áudio' });
    const nota = screen.getByRole('img', { name: 'Nota: 0 de 100' });
    expect(criados).toContain('https://example.test/audio.webm');
    const bloco = container.querySelector('.audio-com-nota');
    expect(bloco?.contains(botao)).toBe(true);
    expect(bloco?.contains(nota)).toBe(true);
    expect(screen.queryByText('AVALIADO DEPOIS')).toBeNull();
  });
  it.each(Object.entries(superfícies))('%s não mostra nota quando o áudio não está disponível', (_nome, componente) => {
    const semAudio = { ...resposta, anexo: undefined };
    render(<MemoryRouter>{componente(semAudio)}</MemoryRouter>);
    expect(screen.queryByRole('img', { name: 'Nota: 0 de 100' })).toBeNull();
  });
});
