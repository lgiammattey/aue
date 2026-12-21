import { useSyncExternalStore } from 'react';
import { larguraParaColunaDePublicidade, observarLarguraDaColuna } from '../../plataforma/web/adsterra';
import { AdsterraBanner300x250 } from '../../shared/components/AdsterraBanner300x250';
import { AdsterraNativeBanner } from '../../shared/components/AdsterraNativeBanner';
import { usePublicidadeAdsterra } from '../../shared/components/usePublicidadeAdsterra';

/** Prova local: mostra o espaço sem chamar a rede. */
const simulando = () => import.meta.env.DEV && import.meta.env.VITE_M05_ANUNCIOS === 'simular';

type Formato = 'nativo' | 'quadrado';

export function AnuncioDoFeed({ formato }: { readonly formato: Formato }) {
  const permitida = usePublicidadeAdsterra();
  if (permitida) {
    return (
      <div className="anuncio-feed" data-formato={formato}>
        {formato === 'nativo' ? <AdsterraNativeBanner /> : <AdsterraBanner300x250 />}
      </div>
    );
  }
  if (!simulando()) return null;
  return (
    <aside className="anuncio-feed anuncio-feed--simulado" data-formato={formato} aria-label="Publicidade simulada">
      Publicidade simulada · {formato === 'nativo' ? 'nativo' : '300x250'}
    </aside>
  );
}

/** A coluna só monta quando cabe e há anúncio: iframe escondido também contaria exibição. */
export function useColunaDePublicidade(): boolean {
  const permitida = usePublicidadeAdsterra();
  const larga = useSyncExternalStore(observarLarguraDaColuna, larguraParaColunaDePublicidade, () => false);
  return larga && (permitida || simulando());
}

export function ColunaDePublicidade() {
  return (
    <aside className="coluna-publicidade" aria-label="Publicidade">
      <AnuncioDoFeed formato="quadrado" />
      <AnuncioDoFeed formato="nativo" />
    </aside>
  );
}
