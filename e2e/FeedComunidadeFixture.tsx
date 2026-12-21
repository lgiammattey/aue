import { useState } from 'react';
import { CardDoPost } from '../src/features/novo-aue/CardDoPost';
import { PreviaDaConversa } from '../src/features/novo-aue/PreviaDaConversa';
import { BarraSuperior } from '../src/features/novo-aue/BarraSuperior';
import type { ItemComentario, ItemDoFeed } from '../src/features/novo-aue/tipos';
import '../src/features/novo-aue/comunidadeLeve.css';

// Textos públicos observados no preview. A fixture só prova composição visual.
const posts: ItemDoFeed[] = [
  { id: 'fixture-giamz-audio', tipo: 'topico', comunidadeSlug: 'feed', titulo: '', corpo: '', autorNome: 'giamz', autorHandle: 'giamzinn', criadoEm: '2026-11-28T12:00:00Z', respostasTotal: 1, temAudio: true, duracaoSegundos: 7, nota: 13 },
  { id: 'fixture-giamz-pergunta', tipo: 'topico', comunidadeSlug: 'feed', titulo: 'vcs arrotam de boa na frente de qq um ou só depois de ter uma certa intimidade?', corpo: '', autorNome: 'giamz', autorHandle: 'giamzinn', criadoEm: '2026-10-29T12:00:00Z', respostasTotal: 5 },
  { id: 'fixture-doug-video', tipo: 'topico', comunidadeSlug: 'feed', titulo: 'Alguem consegue gravar igual a esse cara? Desafio lançado', corpo: 'https://youtu.be/WZVTiKSehdQ?si=bhpShmNL_11M9x4y Alguem consegue gravar igual a esse cara? Desafio lançado', autorNome: 'doug', autorHandle: 'doug', criadoEm: '2026-11-26T12:00:00Z', respostasTotal: 0 },
  { id: 'fixture-tiago', tipo: 'topico', comunidadeSlug: 'feed', titulo: 'Cheguei do trabalho de mandei o arroto mais alto da história... quero ver alguém fazer melhor', corpo: '', autorNome: 'Tiago', autorHandle: 'arrotodeogro', criadoEm: '2026-10-22T12:00:00Z', respostasTotal: 6 },
];
const respostas: Record<string, ItemComentario[]> = {
  'fixture-giamz-audio': [{ id: 'g1', autorNome: 'giamz', autorHandle: 'giamzinn', conteudo: 'Nota 13 tá de sacanagem', criadoEm: '2026-11-29T12:00:00Z', nivel: 0 }],
  'fixture-giamz-pergunta': [
    { id: 'g2', autorNome: 'Felippe', autorHandle: 'mistelin', conteudo: 'Eu fico perto dos caras que arrotando no meu trabalho.', criadoEm: '2026-10-30T12:00:00Z', nivel: 0 },
    { id: 'g3', autorNome: 'Tiago', autorHandle: 'arrotodeogro', conteudo: 'Só perto dos caras… arrotar perto das minas é foda.', criadoEm: '2026-10-31T12:00:00Z', nivel: 0 },
  ],
  'fixture-tiago': [
    { id: 't1', autorNome: 'giamz', autorHandle: 'giamzinn', conteudo: 'arrotar no trabalho é ousado', criadoEm: '2026-10-23T12:00:00Z', nivel: 0 },
    { id: 't2', autorNome: 'giamz', autorHandle: 'giamzinn', conteudo: 'pós almoço', criadoEm: '2026-10-23T12:30:00Z', nivel: 0, notaRetrospectiva: 21, anexo: { tipo: 'audio', url: 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAESsAABErAAABAAgAZGF0YQAAAAA=', duracaoMs: 2000 } },
  ],
};

export function FeedComunidadeFixture() {
  const [categoria, setCategoria] = useState('Todas');
  return <div className="app app--mural">
    <aside className="sidebar"><a className="brand" href="/">AUÊ!</a><nav className="sidebar-section"><b>FEED</b><div>Início</div><div>Em alta</div><div>Arrotos</div><div>Arena</div></nav></aside>
    <main>
      <BarraSuperior tituloSecao="Início" estaAutenticado={false} meuPerfil={null} mostrarBusca mostrarFaixaRapida />
      <section className="feed-comunidade" aria-label="Fixture visual do feed comunitário">
        <div className="mural-controles">
          <label className="feed-filter-mobile">Categoria <select value={categoria} onChange={(e) => setCategoria(e.target.value)}><option value="Todas">Tudo</option><option>Arroto</option><option>História</option><option>Dúvida</option><option>Zoeira</option></select></label>
          <div className="feed-filters"><button className="feed-filter" aria-pressed="true">Tudo</button><button className="feed-filter">Arroto</button><button className="feed-filter">História</button><button className="feed-filter">Dúvida</button><button className="feed-filter">Zoeira</button></div>
        </div>
        <div className="feed">{posts.map(post => <div className="feed-conversation" key={post.id}><CardDoPost post={post} audioTocando={false} tempoAtualDoAudio={0} duracaoDoAudio={null} /><PreviaDaConversa post={post} comentarios={respostas[post.id] ?? []} temMais={(respostas[post.id]?.length ?? 0) < post.respostasTotal} aoCarregarMais={() => {}} aoResponder={() => {}} /></div>)}</div>
      </section>
      <details style={{ margin: '20px 0', padding: 12, background: '#fff' }}>
        <summary>Relação entre respostas, somente fixture sintética</summary>
        <section className="feed-comunidade" aria-label="Fixture sintética de níveis">
          <PreviaDaConversa
            post={{ id: 'fixture-niveis', tipo: 'topico', comunidadeSlug: 'feed', titulo: 'Teste de recuo', corpo: '', autorNome: 'Teste', criadoEm: '2026-11-01T12:00:00Z', respostasTotal: 3 }}
            comentarios={[
              { id: 'raiz', autorNome: 'Pessoa A', conteudo: 'Comentário raiz', criadoEm: '2026-11-02T12:00:00Z', nivel: 0 },
              { id: 'filho', autorNome: 'Pessoa B', conteudo: 'Resposta à pessoa A', criadoEm: '2026-11-02T12:05:00Z', paiId: 'raiz', nivel: 1 },
              { id: 'neto', autorNome: 'Pessoa C', conteudo: 'Resposta à pessoa B', criadoEm: '2026-11-02T12:10:00Z', paiId: 'filho', nivel: 2 },
            ]}
            temMais={false}
            aoCarregarMais={() => {}}
            aoResponder={() => {}}
          />
        </section>
      </details>
      <p style={{ fontSize: 12, padding: 16 }}>Fixture local de composição. Sem feed remoto ou publicação.</p>
    </main>
  </div>;
}
