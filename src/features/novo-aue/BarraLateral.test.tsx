// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BarraLateral } from './BarraLateral';

afterEach(cleanup);

function CaminhoAtual() {
  return <output data-testid="caminho-atual">{useLocation().pathname + useLocation().search}</output>;
}

describe('BarraLateral da casca clara unificada', () => {
  it('renderiza blocos CONTA, FEED e GUIAS sem Comunidades, Disputas, Ranking ou Grupos', () => {
    const aoSelecionarModoFeed = vi.fn();
    const aoSair = vi.fn();

    render(
      <MemoryRouter initialEntries={['/']}>
        <BarraLateral
          viewAtual="feed"
          estaAutenticado
          meuPerfil={{
            id: '1',
            apelido: 'Zé',
            handle: 'ze_arroto',
            fundador: false,
            daCasa: false,
            criadoEm: '2026-10-20T00:00:00Z',
            totalCausos: 0,
            totalSeguidores: 0,
            totalSeguindo: 0,
            euSigo: false,
            souEu: true,
          }}
          aoSelecionarModoFeed={aoSelecionarModoFeed}
          aoMudarView={vi.fn()}
          aoSair={aoSair}
        />
        <CaminhoAtual />
      </MemoryRouter>,
    );

    expect(screen.queryByRole('navigation', { name: 'Navegação móvel inferior' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Ranking' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Grupos Zap' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Comunidades' })).toBeNull();

    expect(screen.getByText('@ze_arroto')).toBeTruthy();
    expect(screen.getByRole('link', { name: /Meu perfil/i }).getAttribute('href')).toBe('/perfil');

    const nav = within(screen.getByRole('navigation', { name: 'Menu principal' }));
    expect(nav.getByRole('link', { name: 'Como arrotar' }).getAttribute('href')).toBe('/como-arrotar');
    expect(nav.getByRole('link', { name: 'Tipos de arroto' }).getAttribute('href')).toBe('/tipos-de-arroto');
    expect(nav.getByRole('link', { name: 'Como funciona' }).getAttribute('href')).toBe('/como-jogar');

    fireEvent.click(nav.getByRole('button', { name: 'Em alta' }));
    expect(aoSelecionarModoFeed).toHaveBeenCalledWith('alta');

    fireEvent.click(nav.getByRole('button', { name: 'Arrotos' }));
    expect(aoSelecionarModoFeed).toHaveBeenCalledWith('arrotos');

    fireEvent.click(screen.getByRole('button', { name: 'Sair' }));
    expect(aoSair).toHaveBeenCalledOnce();
  });

  it('mostra botão Entrar quando visitante', () => {
    const aoEntrar = vi.fn();
    render(
      <MemoryRouter initialEntries={['/']}>
        <BarraLateral
          viewAtual="feed"
          estaAutenticado={false}
          aoMudarView={vi.fn()}
          aoSair={vi.fn()}
          aoEntrar={aoEntrar}
        />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(aoEntrar).toHaveBeenCalledOnce();
  });
});
