import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

/**
 * Anúncio é script de terceiro dentro de `srcDoc`. Com `allow-same-origin` o
 * frame herda a origem do Auê e lê a página e a sessão de quem está logado.
 */
describe('os frames de anúncio não recebem a origem do Auê', () => {
  it.each(['AdsterraBanner300x250', 'AdsterraNativeBanner'])('%s', (nome) => {
    const fonte = readFileSync(
      fileURLToPath(new URL(`../shared/components/${nome}.tsx`, import.meta.url)),
      'utf8',
    );
    expect(fonte).toMatch(/sandbox="allow-scripts[^"]*"/);
    expect(fonte).not.toContain('allow-same-origin');
  });
});
