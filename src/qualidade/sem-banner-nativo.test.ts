import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * O Auê usa só o banner padrão 300x250 da Adsterra. O banner nativo foi
 * retirado: não pode voltar por um import esquecido.
 */
function arquivosDeCodigo(pasta: string): string[] {
  return readdirSync(pasta).flatMap((nome) => {
    const caminho = join(pasta, nome);
    if (statSync(caminho).isDirectory()) return arquivosDeCodigo(caminho);
    return /\.(ts|tsx)$/.test(nome) && !/\.test\.tsx?$/.test(nome) ? [caminho] : [];
  });
}

describe('anúncios: só o formato banner', () => {
  const raiz = fileURLToPath(new URL('../', import.meta.url));
  const fontes = arquivosDeCodigo(raiz).map((caminho) => [caminho, readFileSync(caminho, 'utf8')] as const);

  it.each(['AdsterraNativeBanner', 'srcDocNativeBanner', 'nativeBannerScript', 'nativeContainerId'])(
    'nenhum código de produção usa %s',
    (nome) => {
      const usos = fontes.filter(([, texto]) => texto.includes(nome)).map(([caminho]) => caminho);
      expect(usos).toEqual([]);
    },
  );
});
