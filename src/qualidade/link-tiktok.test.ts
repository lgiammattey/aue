import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { lerAquisicaoDaURL } from '../nucleo/telemetria/aquisicao';

/**
 * Link curto para divulgar no TikTok: `arrotaaue.com.br/tiktok`. O hosting
 * redireciona para a home já com a origem marcada, sem encurtador externo.
 * Os parâmetros precisam ser os que o site de fato lê (`src` e `campaign` na
 * telemetria própria; `utm_*` no GA4).
 */
const firebase = JSON.parse(
  readFileSync(fileURLToPath(new URL('../../firebase.json', import.meta.url)), 'utf8'),
) as { hosting: { redirects: Array<{ source?: string; destination: string; type: number }> } };

describe('link rastreável do TikTok', () => {
  const regras = firebase.hosting.redirects.filter((regra) => regra.source === '/tiktok' || regra.source === '/tiktok/');

  it.each(['/tiktok', '/tiktok/'])('%s redireciona com 302 (temporário, o destino pode mudar)', (source) => {
    const regra = regras.find((r) => r.source === source);
    expect(regra, `falta o redirect de ${source}`).toBeDefined();
    expect(regra?.type).toBe(302);
  });

  it('as duas formas levam ao mesmo destino, na home', () => {
    expect(new Set(regras.map((regra) => regra.destination)).size).toBe(1);
    expect(regras[0]?.destination.startsWith('/?')).toBe(true);
  });

  it('marca a origem do jeito que a telemetria e o GA4 leem', () => {
    const consulta = new URLSearchParams(regras[0]!.destination.slice(2));

    expect(lerAquisicaoDaURL(consulta)).toEqual({ origem: 'tiktok', campanha: 'tiktok-bio', conteudo: null });
    expect(consulta.get('utm_source')).toBe('tiktok');
    expect(consulta.get('utm_medium')).toBe('social');
    expect(consulta.get('utm_campaign')).toBe('tiktok-bio');
  });
});
