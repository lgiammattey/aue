import { useState } from 'react';
import { CardDoPost } from '../src/features/novo-aue/CardDoPost';
import { AnuncioDoFeed, ColunaDePublicidade, useColunaDePublicidade } from '../src/features/novo-aue/AnunciosDoFeed';
import { BarraSuperior } from '../src/features/novo-aue/BarraSuperior';
import type { ItemDoFeed } from '../src/features/novo-aue/tipos';
import '../src/features/novo-aue/comunidadeLeve.css';
import '../src/features/novo-aue/feedV4.css';

// Textos públicos observados no preview. A fixture só prova composição visual.
const posts: ItemDoFeed[] = [
  { id: 'fixture-giamz-audio', tipo: 'topico', comunidadeSlug: 'feed', titulo: '', corpo: '', autorNome: 'giamz', autorHandle: 'giamzinn', criadoEm: '2026-11-28T12:00:00Z', respostasTotal: 1, temAudio: true, duracaoSegundos: 7, nota: 13 },
  { id: 'fixture-giamz-pergunta', tipo: 'topico', comunidadeSlug: 'feed', titulo: 'vcs arrotam de boa na frente de qq um ou só depois de ter uma certa intimidade?', corpo: '', autorNome: 'giamz', autorHandle: 'giamzinn', criadoEm: '2026-10-29T12:00:00Z', respostasTotal: 5 },
  { id: 'fixture-doug-video', tipo: 'topico', comunidadeSlug: 'feed', titulo: 'Alguem consegue gravar igual a esse cara? Desafio lançado', corpo: 'https://youtu.be/WZVTiKSehdQ?si=bhpShmNL_11M9x4y Alguem consegue gravar igual a esse cara? Desafio lançado', autorNome: 'doug', autorHandle: 'doug', criadoEm: '2026-11-26T12:00:00Z', respostasTotal: 0 },
  { id: 'fixture-tiago', tipo: 'topico', comunidadeSlug: 'feed', titulo: 'Cheguei do trabalho de mandei o arroto mais alto da história... quero ver alguém fazer melhor', corpo: '', autorNome: 'Tiago', autorHandle: 'arrotodeogro', criadoEm: '2026-10-22T12:00:00Z', respostasTotal: 6 },
];
export function FeedComunidadeFixture() {
  const [categoria, setCategoria] = useState('Todas');
  const coluna = useColunaDePublicidade();
  return <div className={`app app--mural${coluna ? ' app--com-coluna' : ''}`}>
    <aside className="sidebar"><a className="brand" href="/">AUÊ!</a><nav className="sidebar-section"><b>FEED</b><div>Início</div><div>Em alta</div><div>Arrotos</div><div>Arena</div></nav></aside>
    <main>
      <BarraSuperior tituloSecao="Início" estaAutenticado={false} meuPerfil={null} mostrarBusca mostrarFaixaRapida />
      <section className="feed-comunidade" aria-label="Fixture visual do feed comunitário">
        <div className="mural-controles">
          <div className="feed-ordem"><button className="feed-filter" aria-pressed="true">Recentes</button><button className="feed-filter" aria-pressed="false">Em alta</button></div>
          <label className="feed-filter-mobile">Categoria <select value={categoria} onChange={(e) => setCategoria(e.target.value)}><option value="Todas">Tudo</option><option>Arroto</option><option>História</option><option>Dúvida</option><option>Zoeira</option></select></label>
          <div className="feed-filters"><button className="feed-filter" aria-pressed="true">Tudo</button><button className="feed-filter">Arroto</button><button className="feed-filter">História</button><button className="feed-filter">Dúvida</button><button className="feed-filter">Zoeira</button></div>
        </div>
        <div className="feed">{posts.map((post, indice) => <div className="feed-conversation" key={post.id}><CardDoPost post={post} audioTocando={false} tempoAtualDoAudio={0} duracaoDoAudio={null} /><AnuncioDoFeed formato={indice % 2 === 0 ? 'nativo' : 'quadrado'} /></div>)}</div>
      </section>
      <p style={{ fontSize: 12, padding: 16 }}>Fixture local de composição. Sem feed remoto ou publicação.</p>
    </main>
    {coluna && <ColunaDePublicidade />}
  </div>;
}
