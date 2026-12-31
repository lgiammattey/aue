// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../shared/components/usePublicidadeAdsterra', () => ({
  usePublicidadeAdsterra: () => true,
  useFrameDePublicidade: () => ({ ativo: true, observarFrame: () => {} }),
}));

afterEach(cleanup);

describe('anúncios no feed desligados (SOL-0051)', () => {
  it('não monta nenhum espaço sem VITE_FEATURE_ADSTERRA_FEED, mesmo com a rede liberada', async () => {
    const { AnuncioDoFeed } = await import('./AnunciosDoFeed');
    const { container } = render(<AnuncioDoFeed />);
    expect(container.innerHTML).toBe('');
  });
});
