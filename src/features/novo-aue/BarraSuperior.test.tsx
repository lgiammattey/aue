// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BarraSuperior } from './BarraSuperior';

afterEach(cleanup);

const montar = (extra: Partial<React.ComponentProps<typeof BarraSuperior>> = {}) =>
  render(
    <MemoryRouter>
      <BarraSuperior busca="" estaAutenticado meuPerfil={null} aoBuscar={vi.fn()} {...extra} />
    </MemoryRouter>,
  );

describe('BarraSuperior unificada (Desktop + Mobile)', () => {
  it('renderiza título da seção, busca em pílula e botão + Postar arroto', () => {
    const aoAbrirCompositor = vi.fn();
    const aoBuscar = vi.fn();
    montar({ tituloSecao: 'Início', aoAbrirCompositor, aoBuscar });

    expect(screen.getAllByText('Início').length).toBeGreaterThan(0);
    expect(screen.getByRole('search')).toBeTruthy();

    const campoBusca = screen.getByLabelText('Buscar no Auê');
    fireEvent.change(campoBusca, { target: { value: 'trovão' } });
    expect(aoBuscar).toHaveBeenCalledWith('trovão');

    fireEvent.click(screen.getByRole('button', { name: '+ Postar arroto' }));
    expect(aoAbrirCompositor).toHaveBeenCalledOnce();
  });

  it('abre a gaveta mobile com FEED, GUIAS e CONTA', () => {
    const aoEntrar = vi.fn();
    montar({ estaAutenticado: false, aoEntrar });

    fireEvent.click(screen.getByRole('button', { name: 'Abrir menu' }));
    expect(screen.getByRole('navigation', { name: 'Menu mobile' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Como arrotar' }).getAttribute('href')).toBe('/como-arrotar');

    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(aoEntrar).toHaveBeenCalledOnce();
  });
});
