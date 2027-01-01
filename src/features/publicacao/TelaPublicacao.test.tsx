// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { PortaDeForum } from '../../portas/forum';
import { TelaPublicacao } from './TelaPublicacao';

const ID = 'abcdefab-cdef-abcd-efab-cdefabcdefab';
const pessoal = {
  id: ID,
  autor: { id: 'a', apelido: 'Marcelo', handle: 'marcelo', avatarUrl: null },
  titulo: 'Um arroto',
  corpo: 'texto',
  criadoEm: '2026-12-30T12:00:00Z',
  respostasTotal: 0,
};

const forum = {
  obterTopico: vi.fn(async () => ({ ok: true as const, valor: null })),
  listarPublicacoesPessoais: vi.fn(async () => ({ ok: true as const, valor: { itens: [pessoal], proximo: null } })),
  contarReacoesDosTopicos: vi.fn(async () => ({ ok: true as const, valor: { [ID]: { total: { like: 3 }, minhas: [] } } })),
} as unknown as PortaDeForum;

afterEach(cleanup);

describe('tela de /post/:id', () => {
  it('mostra a contagem de curtidas do servidor, não zero', async () => {
    render(
      <MemoryRouter initialEntries={[`/post/${ID}/`]}>
        <Routes><Route path="/post/:id" element={<TelaPublicacao portaForum={forum} />} /></Routes>
      </MemoryRouter>,
    );
    await waitFor(() => expect(screen.getByRole('button', { name: 'Curtir' }).textContent).toContain('3'));
  });
});
