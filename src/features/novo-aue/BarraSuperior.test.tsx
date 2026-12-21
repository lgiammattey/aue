// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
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
  it('renderiza título da seção, busca em pílula e botão Criar post', () => {
    const aoAbrirCompositor = vi.fn();
    const aoBuscar = vi.fn();
    montar({ tituloSecao: 'Início', aoAbrirCompositor, aoBuscar });

    expect(screen.getAllByText('Início').length).toBeGreaterThan(0);
    expect(screen.getByRole('search')).toBeTruthy();

    const campoBusca = screen.getByLabelText('Buscar no Auê');
    fireEvent.change(campoBusca, { target: { value: 'trovão' } });
    expect(aoBuscar).toHaveBeenCalledWith('trovão');

    fireEvent.click(screen.getByRole('button', { name: 'Criar post' }));
    expect(aoAbrirCompositor).toHaveBeenCalledOnce();
  });

  it('abre a gaveta mobile com FEED, GUIAS e CONTA', () => {
    const aoEntrar = vi.fn();
    montar({ estaAutenticado: false, aoEntrar });

    fireEvent.click(screen.getByRole('button', { name: 'Abrir menu' }));
    expect(screen.getByRole('navigation', { name: 'Menu mobile' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Como arrotar' }).getAttribute('href')).toBe('/como-arrotar');

    const gaveta = within(screen.getByRole('navigation', { name: 'Menu mobile' }));
    fireEvent.click(gaveta.getByRole('button', { name: 'Entrar' }));
    expect(aoEntrar).toHaveBeenCalledOnce();
  });

  it('quem entrou abre a conta no topo, vai ao perfil e sai', () => {
    const aoSair = vi.fn();
    const aoVerPerfil = vi.fn();
    montar({ aoSair, aoVerPerfil });

    fireEvent.click(screen.getByRole('button', { name: 'Sua conta' }));
    const perfil = screen.getByRole('link', { name: /Meu perfil/ });
    expect(perfil.getAttribute('href')).toBe('/perfil');
    fireEvent.click(perfil);
    expect(aoVerPerfil).toHaveBeenCalledOnce();

    fireEvent.click(screen.getByRole('button', { name: 'Sua conta' }));
    fireEvent.click(screen.getByRole('button', { name: 'Sair' }));
    expect(aoSair).toHaveBeenCalledOnce();
  });

  it('troca o tema da comunidade e guarda a escolha', () => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-tema-comunidade');
    montar();

    fireEvent.click(screen.getByRole('button', { name: 'Usar tema escuro' }));
    expect(document.documentElement.getAttribute('data-tema-comunidade')).toBe('escuro');
    expect(localStorage.getItem('bda-theme')).toBe('dark');
    fireEvent.click(screen.getByRole('button', { name: 'Usar tema claro' }));
    expect(localStorage.getItem('bda-theme')).toBe('light');
  });
});
