import { describe, expect, it, vi } from 'vitest';

import type { PortaDeForum, PublicacaoPessoal } from '../../portas/forum';
import { buscarPublicacao } from './buscarPublicacao';

const ID = '11111111-2222-3333-4444-555555555555';
const pessoal: PublicacaoPessoal = {
  id: ID,
  autor: { id: 'a', apelido: 'Marcelo', handle: 'marcelo', avatarUrl: null },
  titulo: 'Um arroto',
  corpo: 'texto',
  criadoEm: '2026-12-30T12:00:00Z',
  respostasTotal: 0,
};

function forum(paginas: readonly PublicacaoPessoal[][]) {
  let chamada = 0;
  return {
    obterTopico: vi.fn(async () => ({ ok: true as const, valor: null })),
    listarPublicacoesPessoais: vi.fn(async () => {
      const itens = paginas[chamada] ?? [];
      chamada += 1;
      return { ok: true as const, valor: { itens, proximo: chamada < paginas.length ? { valor: 'x', id: ID } : null } };
    }),
  } as unknown as PortaDeForum;
}

describe('busca da publicação de /post/:id', () => {
  it('acha publicação pessoal numa página seguinte', async () => {
    const porta = forum([[], [pessoal]]);
    await expect(buscarPublicacao(porta, ID)).resolves.toMatchObject({ id: `topico-${ID}`, origem: 'pessoal' });
    expect(porta.listarPublicacoesPessoais).toHaveBeenCalledTimes(2);
  });

  it('id que não existe ou não é UUID não vira erro', async () => {
    await expect(buscarPublicacao(forum([[]]), ID)).resolves.toBeNull();
    await expect(buscarPublicacao(forum([[pessoal]]), 'abc')).resolves.toBeNull();
  });
});
