export function posicaoDaRolagem(): number {
  return typeof window === 'undefined' ? 0 : window.scrollY;
}

/** Espera a tela trocar antes de rolar, senão o navegador corta na altura antiga. */
export function rolarDepoisDaTroca(y: number): void {
  if (typeof window === 'undefined' || typeof window.scrollTo !== 'function') return;
  window.requestAnimationFrame(() => window.scrollTo(0, y));
}
