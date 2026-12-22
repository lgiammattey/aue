import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * A topbar é única para visitante e para quem está logado: "Criar post", tema e
 * conta ficam sempre à direita. Uma regra antiga em `casca.css` escondia
 * `.top-actions--authenticated` a partir de 1060px (quando o logado tinha as
 * ações na barra lateral) e fazia a barra inteira sumir para quem entrava.
 */
describe('a barra de ações da topbar não some para quem está logado', () => {
  const pasta = fileURLToPath(new URL('../features/novo-aue/', import.meta.url));
  const folhas = readdirSync(pasta).filter((nome) => nome.endsWith('.css'));

  it.each(folhas)('%s não esconde .top-actions--authenticated', (nome) => {
    const css = readFileSync(join(pasta, nome), 'utf8');
    const regras = css.match(/[^{}]*\.top-actions--authenticated[^{}]*\{[^}]*\}/g) ?? [];
    for (const regra of regras) {
      expect(regra).not.toMatch(/display\s*:\s*none/);
    }
  });
});
