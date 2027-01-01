import { useSyncExternalStore } from 'react';
import { larguraParaColunaDePublicidade, observarLarguraDaColuna } from '../../plataforma/web/adsterra';
import { AdsterraBanner300x250 } from '../../shared/components/AdsterraBanner300x250';
import { usePublicidadeAdsterra } from '../../shared/components/usePublicidadeAdsterra';
import { FLAGS } from '../../shared/flags';

/** Prova local: mostra o espaço sem chamar a rede. */
const simulando = () => import.meta.env.DEV && import.meta.env.VITE_M05_ANUNCIOS === 'simular';

/**
 * Densidade do feed. A mesma zona repetida em toda a tela não preenche: só o
 * primeiro bloco aparece e os demais ficam em branco. Por isso entra um banner
 * a cada `POSTS_ENTRE_ANUNCIOS` posts, no máximo `MAXIMO_DE_ANUNCIOS_NO_FEED`.
 */
export const POSTS_ENTRE_ANUNCIOS = 5;
export const MAXIMO_DE_ANUNCIOS_NO_FEED = 3;

/** `posicao` conta de 1: o anúncio vem depois do post de número `posicao`. */
export function anuncioDevidoAposPost(posicao: number): boolean {
  return posicao > 0
    && posicao % POSTS_ENTRE_ANUNCIOS === 0
    && posicao / POSTS_ENTRE_ANUNCIOS <= MAXIMO_DE_ANUNCIOS_NO_FEED;
}

/** Banner padrão 300x250 da Adsterra. Não há formato nativo. */
export function AnuncioDoFeed() {
  const permitida = usePublicidadeAdsterra() && FLAGS.anunciosNoFeed;
  if (permitida) {
    return (
      <div className="anuncio-feed" data-formato="quadrado">
        <AdsterraBanner300x250 />
      </div>
    );
  }
  if (!simulando()) return null;
  return (
    <aside className="anuncio-feed anuncio-feed--simulado" data-formato="quadrado" aria-label="Publicidade simulada">
      Publicidade simulada · 300x250
    </aside>
  );
}

/** A coluna só monta quando cabe e há anúncio: iframe escondido também contaria exibição. */
export function useColunaDePublicidade(): boolean {
  const permitida = usePublicidadeAdsterra() && FLAGS.anunciosNoFeed;
  const larga = useSyncExternalStore(observarLarguraDaColuna, larguraParaColunaDePublicidade, () => false);
  return larga && (permitida || simulando());
}

export function ColunaDePublicidade() {
  return (
    <aside className="coluna-publicidade" aria-label="Publicidade">
      <AnuncioDoFeed />
    </aside>
  );
}
