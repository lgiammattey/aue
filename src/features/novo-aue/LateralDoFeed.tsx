import { useSyncExternalStore, type ReactNode } from 'react';
import { larguraParaColunaDePublicidade, observarLarguraDaColuna } from '../../plataforma/web/adsterra';
import type { ItemDoFeed } from './tipos';

/** Post só de mídia chega com um título genérico; numa lista ele não diz nada. */
const tituloDe = (post: ItemDoFeed) => {
  const texto = [post.titulo, post.corpo].map((t) => t.trim()).find((t) => t && t !== 'Mídia no perfil');
  return texto ?? (post.temAudio ? `Arroto de ${post.autorNome}` : `Post de ${post.autorNome}`);
};

/** Lugar dos posts enquanto o feed não chega. */
export function EsqueletoDoFeed() {
  return (
    <div className="esqueleto-feed" role="status">
      <span className="sr-only">Carregando conversas…</span>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="esqueleto-post" aria-hidden="true"><i /><i /><i /><i /></div>
      ))}
    </div>
  );
}

export function EsqueletoDasRespostas() {
  return (
    <div className="esqueleto-feed" role="status">
      <span className="sr-only">Ouvindo a roda…</span>
      {[0, 1, 2].map((i) => (
        <div key={i} className="esqueleto-post esqueleto-post--resposta" aria-hidden="true"><i /><i /></div>
      ))}
    </div>
  );
}

/** Coluna da direita. Os destaques saem só dos posts já carregados, sem número inventado. */
export function LateralDoFeed({ posts, aoAbrir, children }: {
  readonly posts: readonly ItemDoFeed[];
  readonly aoAbrir: (post: ItemDoFeed) => void;
  readonly children?: ReactNode;
}) {
  // A coluna só entra no documento quando cabe: escondida, repetiria os posts para leitor de tela.
  const cabe = useSyncExternalStore(observarLarguraDaColuna, larguraParaColunaDePublicidade, () => false);
  const conversados = posts.filter((p) => p.respostasTotal > 0)
    .sort((a, b) => b.respostasTotal - a.respostasTotal).slice(0, 5);
  const notas = posts.filter((p) => typeof p.nota === 'number')
    .sort((a, b) => (b.nota ?? 0) - (a.nota ?? 0)).slice(0, 5);

  const lista = (titulo: string, itens: readonly ItemDoFeed[], valor: (p: ItemDoFeed) => ReactNode) => itens.length > 0 && (
    <section className="lateral-lista">
      <h2>{titulo}</h2>
      <ol>
        {itens.map((post) => (
          <li key={post.id}>
            <button type="button" onClick={() => aoAbrir(post)}>
              <span className="lateral-lista__texto"><strong>{tituloDe(post)}</strong><small>{post.autorNome}</small></span>
              <span className="lateral-lista__valor">{valor(post)}</span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );

  return cabe && (
    <div className="lateral-feed">
      {lista('Maiores notas do feed', notas, (p) => p.nota)}
      {lista('Mais comentados', conversados, (p) => p.respostasTotal)}
      {children}
    </div>
  );
}
