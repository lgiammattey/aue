// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import { LayoutPublico } from './LayoutPublico';

function montar() {
  render(
    <MemoryRouter initialEntries={['/como-jogar']}>
      <LayoutPublico eyebrow="Guia" titulo="Título" resumo="Resumo">
        <p>Conteúdo</p>
      </LayoutPublico>
    </MemoryRouter>,
  );
  return screen.getByLabelText('Navegação do Auê');
}

describe('casca das páginas públicas', () => {
  afterEach(() => {
    cleanup();
  });

  it('usa a mesma navegação da rede', () => {
    const navegacao = montar();

    const nav = within(navegacao);
    for (const nome of ['Início', 'Em alta', 'Arrotos']) {
      expect(nav.getByRole('button', { name: nome })).toBeTruthy();
    }
    for (const [nome, destino] of [['Como arrotar', '/como-arrotar'], ['Tipos de arroto', '/tipos-de-arroto'], ['Como funciona', '/como-jogar'], ['Privacidade', '/privacidade'], ['Termos', '/termos']]) {
      expect(nav.getByRole('link', { name: nome }).getAttribute('href')).toBe(destino);
    }
    expect(within(screen.getByRole('banner')).getByRole('button', { name: 'Entrar' })).toBeTruthy();
    expect(nav.queryByRole('link', { name: 'Ranking' })).toBeNull();
    expect(nav.queryByRole('link', { name: 'Grupos Zap' })).toBeNull();
  });

  it('mantém o conteúdo no centro da casca OpenDesign', () => {
    montar();

    expect(document.querySelector('.app.od-informativo')).toBeTruthy();
    expect(screen.getByText('Título')).toBeTruthy();
    expect(screen.getByText('Conteúdo')).toBeTruthy();
  });
});
