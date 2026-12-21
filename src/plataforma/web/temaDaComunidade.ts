/**
 * Tema claro e escuro da casca da comunidade.
 *
 * `localStorage`, `matchMedia` e `document` moram deste lado da fronteira
 * (ADR 0001 §2). O atributo é próprio (`data-tema-comunidade`) para não mexer
 * em Arena, landing e telas antigas, que leem `data-theme`.
 *
 * Sem escolha guardada, vale o tema do aparelho. Nada aqui lança: com o
 * armazenamento barrado, a escolha vale só nesta sessão.
 */
export type TemaDaComunidade = 'claro' | 'escuro';

const CHAVE = 'bda-theme';
const ATRIBUTO = 'data-tema-comunidade';
const ouvintes = new Set<() => void>();

function escolhaGuardada(): TemaDaComunidade | null {
  try {
    const valor = localStorage.getItem(CHAVE);
    if (valor === 'light') return 'claro';
    if (valor === 'dark') return 'escuro';
  } catch {
    // sem armazenamento
  }
  return null;
}

function temaDoAparelho(): TemaDaComunidade {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return 'claro';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro';
}

export function temaDaComunidade(): TemaDaComunidade {
  const aplicado = typeof document === 'undefined' ? null : document.documentElement.getAttribute(ATRIBUTO);
  if (aplicado === 'claro' || aplicado === 'escuro') return aplicado;
  return escolhaGuardada() ?? temaDoAparelho();
}

function pintar(tema: TemaDaComunidade) {
  document.documentElement.setAttribute(ATRIBUTO, tema);
  ouvintes.forEach((ouvinte) => ouvinte());
}

/** Chamado uma vez antes da primeira pintura. */
export function iniciarTemaDaComunidade() {
  if (typeof document === 'undefined') return;
  pintar(escolhaGuardada() ?? temaDoAparelho());
  if (typeof window.matchMedia !== 'function') return;
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => {
    if (!escolhaGuardada()) pintar(temaDoAparelho());
  });
}

export function alternarTemaDaComunidade() {
  const tema: TemaDaComunidade = temaDaComunidade() === 'escuro' ? 'claro' : 'escuro';
  try {
    localStorage.setItem(CHAVE, tema === 'escuro' ? 'dark' : 'light');
  } catch {
    // sem armazenamento: o tema vale só nesta sessão
  }
  pintar(tema);
}

export function aoMudarTemaDaComunidade(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  return () => {
    ouvintes.delete(ouvinte);
  };
}

/** A lateral do perfil só existe a partir da largura em que a moldura tem três colunas. */
const TELA_LARGA = '(min-width: 1180px)';

export function telaLarga(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia(TELA_LARGA).matches;
}

export function aoMudarLarguraDaTela(ouvinte: () => void) {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => undefined;
  const consulta = window.matchMedia(TELA_LARGA);
  consulta.addEventListener?.('change', ouvinte);
  return () => consulta.removeEventListener?.('change', ouvinte);
}
