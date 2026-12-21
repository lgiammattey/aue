import React from 'react';
import { Link } from 'react-router-dom';
import { LayoutPublico } from './LayoutPublico';
import './ComoArrotar.css';

interface Tecnica {
  readonly titulo: string;
  readonly intro: string;
  readonly passos: readonly string[];
  readonly erro?: string;
  readonly sinal: string;
  readonly arte?: { readonly src: string; readonly alt: string };
}

/* Técnicas em blocos limpos na casca clara. O texto também vive no <noscript> de paginas/como-arrotar.html. */
const TECNICAS: readonly Tecnica[] = [
  {
    titulo: 'Como arrotar de propósito: engolir ar no seco',
    intro: 'O método mais direto pra mandar o ar pro alto do estômago sem depender de refri.',
    passos: [
      'Senta com a coluna reta.',
      'Solta o ar dos pulmões, puxa pela boca e engole como se fosse um gole de água.',
      'Relaxa a garganta e deixa subir de boca aberta.',
    ],
    erro: 'Inflar o peito em vez de engolir o ar.',
    sinal: 'O ar sobe leve sem estufar a barriga.',
  },
  {
    titulo: 'Bebida com gás: o combustível certo',
    intro: 'Água com gás, refri ou cerveja gelada dão pressão na hora.',
    passos: [
      'Toma dois ou três goles rápidos da bebida gelada.',
      'Fica cinco segundos de coluna reta e solta com a garganta aberta.',
    ],
    erro: 'Virar a garrafa inteira de uma vez.',
    sinal: 'Arroto limpo em segundos, sem barriga pesada.',
    arte: {
      src: '/ilustracoes/como-arrotar-gas-codex.png',
      alt: 'Ilustração estilizada de amigo em postura reta com garrafa de bebida com gás soltando bolhas laranja',
    },
  },
  {
    titulo: 'Chiclete e bala: o ar que entra sem você ver',
    intro: 'Mascar chiclete faz você engolir mais vezes e acumular ar aos poucos. Bom como aquecimento.',
    passos: [
      'Masca por alguns minutos, engole devagar e deixa subir quando sentir o ar.',
    ],
    sinal: 'Um arroto curto que veio quase sozinho.',
  },
  {
    titulo: 'Arroto alto: postura e garganta solta',
    intro: 'Pra fazer a sala inteira escutar.',
    passos: [
      'Coluna reta, peito aberto e pescoço leve pra frente.',
      'Relaxa a garganta, empurra com a barriga e abre bem a boca.',
    ],
    erro: 'Fechar a garganta e forçar na voz.',
    sinal: 'Alguém pergunta “quem foi?”.',
    arte: {
      src: '/ilustracoes/como-arrotar-postura-codex.png',
      alt: 'Ilustração estilizada de turma de amigos rindo enquanto um solta ondas sonoras laranja',
    },
  },
  {
    titulo: 'Arroto longo: segurar e dosar o ar',
    intro: 'Em vez de soltar tudo num estouro só, controla a saída aos poucos.',
    passos: [
      'Junta bastante ar, mantém a garganta aberta e dosa a saída com a barriga.',
    ],
    erro: 'Soltar tudo no primeiro segundo.',
    sinal: 'A galera começa a rir antes de você terminar.',
  },
  {
    titulo: 'Arroto explosivo: curto e grosso',
    intro: 'Sem enrolação: um RÁ seco e acabou.',
    passos: [
      'Junta o ar na garganta, segura meio segundo e solta de uma vez.',
    ],
    sinal: 'Você assusta a mesa inteira.',
  },
  {
    titulo: 'Arroto grave: o trovão de dentro',
    intro: 'O fundo da garganta vira caixa de som.',
    passos: [
      'Abaixa um pouco o queixo, deixa a boca menos aberta e solta usando o fundo da garganta, sem forçar a voz.',
    ],
    erro: 'Forçar a voz pra fingir grave.',
    sinal: 'Todo mundo procura de onde veio o trovão.',
  },
  {
    titulo: 'Como arrotar o alfabeto',
    intro: 'O clássico que exige fôlego e controle.',
    passos: [
      'Solta um arroto contínuo e mexe lábios e língua pra formar as letras.',
    ],
    erro: 'Tentar o alfabeto inteiro de primeira. Passar do G já é vitória.',
    sinal: 'Passou do G sem perder o fôlego.',
  },
];

const LENDAS: readonly { readonly titulo: string; readonly texto: string }[] = [
  {
    titulo: 'Apertar um ponto na perna e arrotar na hora',
    texto: 'Lenda. Vídeo viral sem teste ou comprovação.',
  },
  {
    titulo: 'Sacudir o corpo e arrotar toda vez',
    texto: 'Lenda. Corpo não é botão.',
  },
  {
    titulo: 'Respirar fundo, engolir o ar e soltar',
    texto: 'Verdade. É o método do ar engolido lá em cima e funciona com treino.',
  },
  {
    titulo: 'Beber uma garrafa inteira de refri de uma vez',
    texto: 'Meia verdade. Entra gás, mas também dá estufamento e cólica.',
  },
  {
    titulo: 'O desafio do refrigerante: beber a garrafa sem arrotar',
    texto: 'É desafio, não técnica. Quem nunca consegue arrotar pode ter uma condição médica e vale falar com um médico.',
  },
];

const FONTES: readonly { readonly nome: string; readonly url: string }[] = [
  { nome: 'Medical News Today: como fazer a si mesmo arrotar', url: 'https://www.medicalnewstoday.com/articles/320276.php' },
  { nome: 'Medical News Today: arroto supragástrico e aerofagia', url: 'https://www.medicalnewstoday.com/articles/325121.php' },
  { nome: 'Healthdirect: arroto', url: 'https://www.healthdirect.gov.au/amp/article/burping' },
  { nome: 'Guts UK: distúrbios do arroto', url: 'https://gutscharity.org.uk/advice-and-information/conditions/belching-disorders/' },
  { nome: 'Cleveland Clinic: arroto', url: 'https://my.clevelandclinic.org/health/symptoms/belching' },
];

export const ComoArrotar: React.FC = () => (
  <LayoutPublico
    eyebrow=""
    titulo=""
    resumo=""
    mostrarCta={false}
    ocultarHeroPadrao
  >
    <section className="guia-arena__hero como-arrotar-hero">
      <div className="como-arrotar-hero__texto">
        <span>Manual prático</span>
        <h1>Como arrotar</h1>
        <p>
          <strong>Todo mundo arrota. Alguns fazem no comando e com técnica.</strong>{' '}
          Oito técnicas diretas, o que é lenda de internet e a hora de parar. Depois manda o seu no feed.
        </p>
        <div className="publico-links">
          <Link className="como-arrotar-hero__cta" to="/?postar=1">
            Postar / Gravar arroto
          </Link>
          <Link className="publico-pilula publico-pilula-clara" to="/">
            Ir pro feed
          </Link>
        </div>
      </div>
      <div className="como-arrotar-hero__arte">
        <img
          src="/ilustracoes/como-arrotar-comando-codex.png"
          alt="Ilustração estilizada de amigo de boné pra trás soltando ondas sonoras laranja"
        />
      </div>
    </section>

    <div className="guia-arena__secoes">
      <section className="como-arrotar-bloco" aria-label="Antes de começar">
        <span className="como-arrotar-rotulo">Antes de começar</span>
        <div className="como-arrotar-tecnica">
          <h2>Arrotar é pra dar risada, não pra se machucar</h2>
          <p>Se doer, estufar ou der enjoo, para. Isso aqui é brincadeira entre amigos, não orientação médica.</p>
        </div>
      </section>

      <section className="como-arrotar-bloco" aria-label="Técnicas passo a passo">
        <span className="como-arrotar-rotulo">Técnicas passo a passo</span>
        {TECNICAS.map((tecnica, indice) => (
          <article className="como-arrotar-tecnica" key={tecnica.titulo}>
            <div className="como-arrotar-tecnica__texto">
              <span className="como-arrotar-tecnica__num">Técnica {String(indice + 1).padStart(2, '0')}</span>
              <h2>{tecnica.titulo}</h2>
              <p>{tecnica.intro}</p>
              <ol className="como-arrotar-tecnica__passos">
                {tecnica.passos.map((passo) => <li key={passo}>{passo}</li>)}
              </ol>
              {tecnica.erro && <p><strong>Erro comum:</strong> {tecnica.erro}</p>}
              <p><strong>Bom sinal:</strong> {tecnica.sinal}</p>
            </div>
            {tecnica.arte && (
              <div className="como-arrotar-tecnica__arte">
                <img src={tecnica.arte.src} alt={tecnica.arte.alt} loading="lazy" />
              </div>
            )}
          </article>
        ))}
      </section>

      <section className="como-arrotar-bloco" aria-label="Clickbait">
        <span className="como-arrotar-rotulo">Clickbait</span>
        <div className="como-arrotar-tecnica">
          <h2>Os truques de clickbait: o que é verdade e o que é lenda</h2>
          <p>Separamos o que circula em vídeo viral do que realmente funciona.</p>
          {LENDAS.map((lenda) => (
            <div className="como-arrotar-lenda" key={lenda.titulo}>
              <h3>{lenda.titulo}</h3>
              <p>{lenda.texto}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="como-arrotar-bloco" aria-label="Saúde">
        <span className="como-arrotar-rotulo">Saúde</span>
        <div className="como-arrotar-tecnica">
          <h2>Quando parar e falar com um médico</h2>
          <p>Procura atendimento se arrotar vier com dor forte, febre, desconforto no peito, diarreia ou perda de peso sem querer. Isso também não é orientação médica.</p>
        </div>
      </section>

      <section className="como-arrotar-bloco" aria-label="Etiqueta">
        <span className="como-arrotar-rotulo">Regras de convivência</span>
        <div className="como-arrotar-tecnica">
          <h2>Como perder a vergonha de arrotar em público</h2>
          <p>Entre amigos que entram na zoeira, assume na hora. Em jantar formal ou reunião, segura a onda.</p>
        </div>
      </section>

      <section className="como-arrotar-bloco" aria-label="Fontes">
        <span className="como-arrotar-rotulo">Fontes</span>
        <div className="como-arrotar-tecnica">
          <h2>De onde veio esse conteúdo</h2>
          <p>Guias de saúde usados como referência:</p>
          <ul className="como-arrotar-fontes">
            {FONTES.map((fonte) => (
              <li key={fonte.url}><a href={fonte.url} target="_blank" rel="noopener noreferrer">{fonte.nome}</a></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="publico-cta">
        <h2>Treinou? Manda no feed.</h2>
        <p>Grava direto no navegador e joga na resenha com a galera.</p>
        <div className="publico-links">
          <Link className="publico-pilula publico-pilula-accent publico-pilula-grande" to="/?postar=1">
            Gravar meu arroto
          </Link>
          <Link className="publico-pilula publico-pilula-clara publico-pilula-grande" to="/como-jogar">
            Como funciona
          </Link>
        </div>
      </section>
    </div>
  </LayoutPublico>
);
