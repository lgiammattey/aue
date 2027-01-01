// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://aue.web.app/"}
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const estado = vi.hoisted(() => ({ bloqueada: false }));
vi.mock('./exclusaoTelemetria', () => ({ telemetriaBloqueada: () => estado.bloqueada }));

beforeEach(() => {
  vi.resetModules();
  estado.bloqueada = false;
  window.localStorage.clear();
  window.history.replaceState(null, '', '/');
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.querySelectorAll('script[src*="googletagmanager.com/gtag/js"]').forEach((s) => s.remove());
  delete (window as unknown as { dataLayer?: unknown[] }).dataLayer;
  delete (window as unknown as { gtag?: unknown }).gtag;
});

describe('Analytics completo no GA4', () => {
  it('não carrega a tag em prévias locais', async () => {
    vi.stubGlobal('window', { location: new URL('http://localhost:4173/arena') });
    const a = await import('./analyticsArenaV2');
    a.registrarPaginaAnalytics('arena');
    a.analyticsArenaV2.registrar('abriu_arena_v2');
    expect(document.querySelector('script[src*="googletagmanager.com/gtag/js"]')).toBeNull();
    expect((window as unknown as { dataLayer?: unknown[] }).dataLayer).toBeUndefined();
  });

  it('não carrega nem envia com exclusão ativada', async () => {
    estado.bloqueada = true;
    const a = await import('./analyticsArenaV2');
    a.registrarPaginaAnalytics('arena');
    a.analyticsArenaV2.registrar('iniciou_gravacao');
    a.registrarEventoGA4('publicou_post', { com_audio: 'sim' });
    expect(document.querySelector('script[src*="googletagmanager.com/gtag/js"]')).toBeNull();
    expect((window as unknown as { dataLayer?: unknown[] }).dataLayer).toBeUndefined();
  });

  it('preserva origem UTM na url e mascara códigos de convite e hash secreto', async () => {
    window.history.replaceState(null, '', '/x1/SEGREDO123?utm_source=tiktok&utm_campaign=lancamento&token=privado#t=segredo');
    const a = await import('./analyticsArenaV2');
    a.registrarPaginaAnalytics('arena');
    const filas = (window as unknown as { dataLayer: unknown[][] }).dataLayer.map((item) => Array.from(item));
    const pageView = filas.find((item) => item[0] === 'event' && item[1] === 'page_view');
    expect(pageView).toBeDefined();
    const params = pageView?.[2] as { page_location: string; rota: string };
    expect(params.rota).toBe('/x1/[codigo]');
    expect(params.page_location).toContain('/x1/[codigo]');
    expect(params.page_location).toContain('utm_source=tiktok');
    expect(params.page_location).toContain('utm_campaign=lancamento');
    expect(params.page_location).not.toContain('SEGREDO123');
    expect(params.page_location).not.toContain('privado');
    expect(params.page_location).not.toContain('segredo');
  });

  it('não manda o id da publicação de /post/<id>/', async () => {
    window.history.replaceState(null, '', '/post/abcdefab-cdef-abcd-efab-cdefabcdefab/');
    const a = await import('./analyticsArenaV2');
    a.registrarPaginaAnalytics('topico');
    a.registrarEventoGA4('compartilhou_whatsapp', { origem: 'post', idioma: 'pt' });
    const filas = (window as unknown as { dataLayer: unknown[][] }).dataLayer.map((item) => Array.from(item));
    expect(JSON.stringify(filas)).not.toContain('abcdefab');
    expect(filas.filter((item) => item[1] === 'compartilhou_whatsapp')).toEqual([
      ['event', 'compartilhou_whatsapp', expect.objectContaining({ origem: 'post', idioma: 'pt', page_location: expect.stringContaining('/post/[id]/') })],
    ]);
  });

  it('em /en a medição liga e o evento da Arena em inglês leva o idioma', async () => {
    window.history.replaceState(null, '', '/en');
    const a = await import('./analyticsArenaV2');
    a.analyticsArenaV2Em.registrar('concluiu_gravacao');
    a.analyticsArenaV2.registrar('iniciou_gravacao');
    const eventos = (window as unknown as { dataLayer: unknown[][] }).dataLayer
      .map((item) => Array.from(item))
      .filter((item) => item[0] === 'event');
    expect(eventos).toEqual([
      ['event', 'concluiu_gravacao', expect.objectContaining({ send_to: 'G-43GWYNCCMD', idioma: 'en' })],
      ['event', 'iniciou_gravacao', expect.objectContaining({ send_to: 'G-43GWYNCCMD' })],
    ]);
  });

  it('identifica usuário registrado vs visitante e marca sessão de saída', async () => {
    window.history.replaceState(null, '', '/feed?src=instagram&campaign=verao');
    const a = await import('./analyticsArenaV2');
    const parar = a.iniciarSessaoGA4();
    a.identificarUsuarioGA4({ id: 'user-uuid-123', registrado: true });
    a.registrarEventoGA4('publicou_post', { com_audio: 'sim', origem_post: 'pessoal' });
    window.dispatchEvent(new Event('pagehide'));
    parar();

    const filas = (window as unknown as { dataLayer: unknown[][] }).dataLayer.map((item) => Array.from(item));
    expect(filas).toContainEqual(['set', { user_id: 'user-uuid-123' }]);
    expect(filas).toContainEqual(['set', 'user_properties', { tipo_usuario: 'registrado' }]);
    expect(filas).toContainEqual([
      'event',
      'inicio_sessao',
      expect.objectContaining({ origem: 'instagram', campanha: 'verao', rota_entrada: '/feed' }),
    ]);
    expect(filas).toContainEqual([
      'event',
      'encerrou_sessao',
      expect.objectContaining({ perfil_sessao: 'postou', transport_type: 'beacon' }),
    ]);
  });

  it('espelha eventos de funil da Arena e social no GA4', async () => {
    window.history.replaceState(null, '', '/arena');
    const a = await import('./analyticsArenaV2');
    a.registrarEventoDeFunilNoAnalytics('recebeu_nota');
    a.registrarEventoDeFunilNoAnalytics('pediu_revanche');
    a.registrarEventoDeFunilNoAnalytics('visitou_pagina');
    a.registrarEventoGA4('respondeu_post', { com_audio: 'nao' });
    const eventos = (window as unknown as { dataLayer: unknown[][] }).dataLayer
      .map((item) => Array.from(item))
      .filter((item) => item[0] === 'event');
    expect(eventos.map((item) => item[1])).toEqual(['recebeu_nota', 'pediu_revanche', 'respondeu_post']);
  });

  it('não envia novas etapas se o bloqueio for ativado depois', async () => {
    const a = await import('./analyticsArenaV2');
    a.analyticsArenaV2.registrar('abriu_arena_v2');
    const filas = (window as unknown as { dataLayer: unknown[][] }).dataLayer;
    const antes = filas.length;
    estado.bloqueada = true;
    a.analyticsArenaV2.registrar('iniciou_gravacao');
    expect(filas).toHaveLength(antes);
    expect((window as unknown as Record<string, unknown>)['ga-disable-G-43GWYNCCMD']).toBe(true);
  });
});
