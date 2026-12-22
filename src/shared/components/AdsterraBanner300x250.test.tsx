// @vitest-environment jsdom
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AdsterraBanner300x250 } from './AdsterraBanner300x250';

describe('AdsterraBanner300x250 — banner padrão da Adsterra', () => {
  beforeEach(() => {
    document.querySelectorAll('script[data-aue-adsterra]').forEach((el) => el.remove());
  });

  afterEach(() => {
    cleanup();
    window.localStorage.removeItem('aue.maioridade.v1');
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('não injeta placement externo sem a flag explícita de publicação', () => {
    render(<AdsterraBanner300x250 />);

    expect(screen.queryByText('Patrocinado')).toBeNull();
    expect(document.querySelector('[data-testid="adsterra-banner-300x250"]')).toBeNull();
  });

  it('não monta o banner em teste mesmo que a capacidade esteja ligada', async () => {
    vi.stubEnv('VITE_FEATURE_ADSTERRA', '1');
    const { AdsterraBanner300x250: BannerComAdsterra } = await import('./AdsterraBanner300x250');

    render(<BannerComAdsterra />);

    expect(screen.queryByText('Patrocinado')).toBeNull();
    expect(document.querySelector('[data-testid="adsterra-banner-300x250"]')).toBeNull();
  });

  it('não oferece Social Bar nem formato nativo no contrato de publicidade', async () => {
    const contrato = await import('../../plataforma/web/adsterra');
    expect('carregarSocialBar' in contrato).toBe(false);
    expect('socialBarScript' in contrato.ADSTERRA_CONFIG).toBe(false);
    expect('srcDocNativeBanner' in contrato).toBe(false);
    expect('nativeBannerScript' in contrato.ADSTERRA_CONFIG).toBe(false);
  });

  it('monta somente no iframe no formato banner padrão e desmonta quando a configuração fica indisponível', async () => {
    vi.stubEnv('PROD', true);
    vi.stubEnv('VITE_FEATURE_ADSTERRA', '1');
    vi.stubEnv('VITE_ADSTERRA_ATIVAR_REDE', '1');
    vi.stubEnv('VITE_ADSTERRA_CONFIG_URL', 'https://config.example.invalid/publicidade.json');
    const consulta = vi.fn()
      .mockResolvedValueOnce(Response.json({ adsterra: true }))
      .mockResolvedValueOnce(new Response(null, { status: 503 }));
    vi.stubGlobal('fetch', consulta);
    const { AdsterraBanner300x250: Banner } = await import('./AdsterraBanner300x250');
    const { atualizarPublicidadeRuntime } = await import('../../plataforma/web/adsterra');

    // Ninguém confirmou idade: o anúncio depende só da flag e da chave remota.
    expect(window.localStorage.getItem('aue.maioridade.v1')).toBeNull();
    await act(async () => { render(<Banner />); });
    const frame = screen.getByTitle<HTMLIFrameElement>('Publicidade patrocinada');
    expect(frame.sandbox?.value ?? frame.getAttribute('sandbox')).toBe(
      'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox',
    );
    expect(frame.srcdoc).toContain("'format':'iframe'");
    expect(frame.srcdoc).toContain("'width':300");
    expect(frame.srcdoc).toContain("'height':250");
    expect(frame.srcdoc).toContain('bicea.org');
    expect(document.querySelector('script[src*="bicea.org"]')).toBeNull();
    expect(consulta).toHaveBeenCalledTimes(1);
    expect(consulta).toHaveBeenCalledWith(expect.any(URL), expect.objectContaining({
      cache: 'no-store', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer',
    }));

    await act(async () => { await atualizarPublicidadeRuntime(); });
    expect(screen.queryByTitle('Publicidade patrocinada')).toBeNull();
  });
});
