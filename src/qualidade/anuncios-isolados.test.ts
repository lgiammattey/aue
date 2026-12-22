import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

/**
 * O banner 300x250 da Adsterra injeta um `about:blank` filho via `contentDocument`;
 * sem `allow-same-origin` o navegador bloqueia o frame filho e o anúncio fica
 * em branco. Mantemos `sandbox` restrito sem navegação no topo nem formulários.
 */
describe('os frames de anúncio mantêm sandbox mínimo exigido pela Adsterra', () => {
  it.each(['AdsterraBanner300x250'])('%s', (nome) => {
    const fonte = readFileSync(
      fileURLToPath(new URL(`../shared/components/${nome}.tsx`, import.meta.url)),
      'utf8',
    );
    expect(fonte).toMatch(/sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"/);
    expect(fonte).not.toContain('allow-top-navigation');
    expect(fonte).not.toContain('allow-forms');
  });
});
