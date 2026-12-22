import { describe, expect, it } from 'vitest';
import {
  MAXIMO_DE_ANUNCIOS_NO_FEED,
  POSTS_ENTRE_ANUNCIOS,
  anuncioDevidoAposPost,
} from './AnunciosDoFeed';

/**
 * A mesma zona da Adsterra repetida depois de cada post deixava quase todos os
 * blocos em branco. O feed agora tem frequência e teto.
 */
describe('densidade de anúncios no feed', () => {
  const posicoes = Array.from({ length: 60 }, (_, i) => i + 1);

  it('não põe anúncio depois de todo post', () => {
    expect(posicoes.filter(anuncioDevidoAposPost).length).toBeLessThan(posicoes.length / 4);
  });

  it('põe um anúncio a cada N posts, começando só depois do N-ésimo', () => {
    const comAnuncio = posicoes.filter(anuncioDevidoAposPost);
    expect(comAnuncio).toEqual(
      Array.from({ length: MAXIMO_DE_ANUNCIOS_NO_FEED }, (_, i) => (i + 1) * POSTS_ENTRE_ANUNCIOS),
    );
    for (let posicao = 1; posicao < POSTS_ENTRE_ANUNCIOS; posicao += 1) {
      expect(anuncioDevidoAposPost(posicao)).toBe(false);
    }
  });

  it('respeita o teto de anúncios por tela, por mais que o feed cresça', () => {
    const muitos = Array.from({ length: 500 }, (_, i) => i + 1);
    expect(muitos.filter(anuncioDevidoAposPost)).toHaveLength(MAXIMO_DE_ANUNCIOS_NO_FEED);
  });

  it.each([0, -3])('posição inválida (%i) não recebe anúncio', (posicao) => {
    expect(anuncioDevidoAposPost(posicao)).toBe(false);
  });
});
