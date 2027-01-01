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
  it('renderiza FEED e GUIAS com Arena e Grupos, sem Comunidades nem Ranking', () => {
    const aoSelecionarModoFeed = vi.fn();

    render(
      <MemoryRouter initialEntries={['/']}>
        <BarraLateral
          viewAtual="feed"
          aoSelecionarModoFeed={aoSelecionarModoFeed}
          aoMudarView={vi.fn()}
        />
        <CaminhoAtual />
      </MemoryRouter>,
    );

    expect(screen.queryByRole('navigation', { name: 'Navegação móvel inferior' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Ranking' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Grupos Zap' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Comunidades' })).toBeNull();

    // marca e conta moram no topo
    expect(screen.queryByRole('link', { name: 'Auê, página inicial' })).toBeNull();
    expect(screen.queryByRole('button', { name: /Sair|Entrar/ })).toBeNull();

    const nav = within(screen.getByRole('navigation', { name: 'Menu principal' }));
    expect(nav.getByRole('link', { name: 'Arena' }).getAttribute('href')).toBe('/arena');
    expect(nav.getByRole('link', { name: 'Grupos' }).getAttribute('href')).toBe('/grupos');
    expect(nav.getByRole('link', { name: 'Como arrotar' }).getAttribute('href')).toBe('/como-arrotar');
    expect(nav.getByRole('link', { name: 'Tipos de arroto' }).getAttribute('href')).toBe('/tipos-de-arroto');
    expect(nav.getByRole('link', { name: 'Como funciona' }).getAttribute('href')).toBe('/como-jogar');

    fireEvent.click(nav.getByRole('button', { name: 'Em alta' }));
    expect(aoSelecionarModoFeed).toHaveBeenCalledWith('alta');

    fireEvent.click(nav.getByRole('button', { name: 'Arrotos' }));
    expect(aoSelecionarModoFeed).toHaveBeenCalledWith('arrotos');
  });
});
