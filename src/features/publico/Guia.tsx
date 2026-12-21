import React from 'react';
import { Link } from 'react-router-dom';
import { LayoutPublico } from './LayoutPublico';
import './guias.css';

const GUIAS = [
  { para: '/como-arrotar', rotulo: 'Como arrotar' },
  { para: '/tipos-de-arroto', rotulo: 'Tipos de arroto' },
  { para: '/como-jogar', rotulo: 'Como funciona' },
];

export interface SecaoDoGuia { readonly id: string; readonly titulo: string; readonly conteudo: React.ReactNode }

/** Moldura dos três guias: capa, seções em linha contínua e índice na lateral. */
export function Guia({ rota, titulo, resumo, arte, aviso, secoes, fim }: {
  readonly rota: string;
  readonly titulo: string;
  readonly resumo: string;
  readonly arte?: { readonly src: string; readonly alt: string };
  readonly aviso?: string;
  readonly secoes: readonly SecaoDoGuia[];
  readonly fim: { readonly titulo: string; readonly texto: string; readonly botao: string; readonly para: string };
}) {
  const indice = secoes.map(({ id, titulo: nome }) => <a key={id} href={`#${id}`}>{nome}</a>);
  return (
    <LayoutPublico eyebrow="" titulo="" resumo="" mostrarCta={false} ocultarHeroPadrao lateral={(
      <nav className="guia__lateral" aria-label="Índice e outros guias">          <h4>Nesta página</h4>
        {indice}
        <h4>Outros guias</h4>
        {GUIAS.filter(({ para }) => para !== rota).map(({ para, rotulo }) => <Link key={para} to={para}>{rotulo}</Link>)}
      </nav>
    )}>
      <div className="guia">
        <div className="guia__corpo">
          <header className="guia-arena__hero">
            <div>
              <h1>{titulo}</h1>
              <p>{resumo}</p>
              <div className="guia__acoes">
                <Link className="guia__botao" to="/?postar=1">Soltar o monstro</Link>
                <Link className="guia__botao guia__botao--claro" to="/">Ver os porcos</Link>
              </div>
            </div>
            {arte && <img src={arte.src} alt={arte.alt} />}
          </header>
          <div className="guia-arena__secoes">
            {aviso && <p className="guia__aviso">{aviso}</p>}
            <nav className="guia__pilulas" aria-label="Nesta página">{indice}</nav>
            {secoes.map((secao) => (
              <section id={secao.id} key={secao.id}>
                <h2>{secao.titulo}</h2>
                {secao.conteudo}
              </section>
            ))}
            <section className="guia__fim">
              <h2>{fim.titulo}</h2>
              <p>{fim.texto}</p>
              <div><Link className="guia__botao" to={fim.para}>{fim.botao}</Link></div>
            </section>
          </div>
        </div>
      </div>
    </LayoutPublico>
  );
}

export function ItemDoGuia({ numero, titulo, arte, children }: {
  readonly numero: number;
  readonly titulo: string;
  readonly arte?: { readonly src: string; readonly alt: string };
  readonly children: React.ReactNode;
}) {
  return (
    <article className="guia__item">
      <span className="guia__numero" aria-hidden="true">{numero}</span>
      <div className={arte ? 'guia__texto guia__texto--com-arte' : 'guia__texto'}>
        <div>
          <h3>{titulo}</h3>
          {children}
        </div>
        {arte && <img src={arte.src} alt={arte.alt} loading="lazy" />}
      </div>
    </article>
  );
}
