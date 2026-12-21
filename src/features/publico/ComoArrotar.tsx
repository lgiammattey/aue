import React from 'react';
import { Guia, ItemDoGuia } from './Guia';

interface Tecnica {
  readonly titulo: string;
  readonly intro: string;
  readonly passos: readonly string[];
  readonly erro?: string;
  readonly sinal: string;
  readonly arte?: { readonly src: string; readonly alt: string };
}

/* O texto também vive no <noscript> de paginas/como-arrotar.html. */
const TECNICAS: readonly Tecnica[] = [
  {
    titulo: 'Engole vento, campeão',
    intro: 'Acabou o refri? Foda-se. Tem ar de graça na sala inteira.',
    passos: ['Levanta essa coluna de camarão.', 'Solta o ar, puxa pela boca e engole seco, igual quem engole desculpa.', 'Solta a garganta, abre o bocão e deixa vir.'],
    erro: 'Estufar o peito igual pombo. O ar é pra engolir, não pra se exibir.',
    sinal: 'Subiu sozinho e você fez cara de quem nem tentou.',
  },
  {
    titulo: 'Refri, o combustível do porco',
    intro: 'Refri estupidamente gelado. Água com gás também serve, pra quem sofre.',
    passos: ['Manda três goles de uma vez, sem frescura.', 'Segura uns cinco segundos, sente a fera subindo e solta.'],
    erro: 'Virar os 2 litros. Aí não é arroto, é refri saindo pelo nariz.',
    sinal: 'O olho lacrimejou. Vem merda boa.',
    arte: { src: '/ilustracoes/como-arrotar-gas-codex.png', alt: 'Ilustração de amigo com garrafa de bebida com gás soltando bolhas laranja' },
  },
  {
    titulo: 'Chiclete, a arma do sonso',
    intro: 'Fica ali mascando com cara de anjo enquanto enche o tanque.',
    passos: ['Masca uns minutos, vai engolindo e espera o silêncio certo pra soltar.'],
    sinal: 'Escapou um no meio da conversa e ninguém sabe se foi você.',
  },
  {
    titulo: 'O acorda vizinho (arroto alto)',
    intro: 'Esse é pra mãe gritar da cozinha.',
    passos: ['Coluna reta, peito aberto, pescoço pra frente igual galo.', 'Empurra com o bucho e escancara a boca. Vergonha fica em casa.'],
    erro: 'Gritar “BUÁ” fingindo que é arroto. Todo mundo percebe, caô.',
    sinal: 'O cachorro saiu da sala.',
    arte: { src: '/ilustracoes/como-arrotar-postura-codex.png', alt: 'Ilustração de turma rindo enquanto um solta ondas sonoras laranja' },
  },
  {
    titulo: 'A sirene (arroto longo)',
    intro: 'Arroto que começa, continua, e a galera já tá olhando no relógio.',
    passos: ['Enche o tanque e vai soltando na miséria, sem fechar a garganta.'],
    erro: 'Gastar tudo de cara. Afobado do caralho.',
    sinal: 'Deu tempo do amigo puxar o celular e gravar.',
  },
  {
    titulo: 'O tiro de escopeta (arroto explosivo)',
    intro: 'Um RÁ. Seco. Na orelha. Acabou a amizade.',
    passos: ['Prende o bicho na garganta meio segundo e dispara.'],
    sinal: 'Alguém derramou o copo.',
  },
  {
    titulo: 'Demônio do porão (arroto grave)',
    intro: 'Aquele que parece que tem um bicho morando no seu bucho.',
    passos: ['Queixo pra baixo, boca meio fechada e solta lá do fundo. Sem forçar a voz, poser.'],
    erro: 'Fazer voz de locutor. Ridículo.',
    sinal: 'Perguntaram se era obra na rua.',
  },
  {
    titulo: 'Alfabeto, o chefão final',
    intro: 'Tem gente formada que não consegue. Você vai tentar.',
    passos: ['Solta um arrotão contínuo e vai mexendo a boca. A, B, C, até morrer o gás.'],
    erro: 'Prometer o alfabeto inteiro e morrer no B. Humilhante.',
    sinal: 'Passou do G. Pode exigir respeito.',
  },
];

const LENDAS = [
  { veredito: 'Lenda', titulo: 'Apertar um ponto na perna e arrotar na hora', texto: 'Caô. Você só vai ficar com a perna doendo e cara de trouxa.' },
  { veredito: 'Lenda', titulo: 'Sacudir o corpo e arrotar toda vez', texto: 'Caô. Você não é garrafa de ketchup.' },
  { veredito: 'Funciona', titulo: 'Respirar fundo, engolir o ar e soltar', texto: 'Funciona. É o vento de graça lá de cima, treina que vai.' },
  { veredito: 'Meio termo', titulo: 'Beber uma garrafa inteira de refri de uma vez', texto: 'Sobe, mas pode vir junto o almoço e uma cólica.' },
  { veredito: 'É desafio', titulo: 'Beber a garrafa sem arrotar', texto: 'Desafio de sofrimento. E se você NUNCA consegue arrotar, sério, fala com um médico.' },
];

const FONTES: readonly { readonly nome: string; readonly url: string }[] = [
  { nome: 'Medical News Today: como fazer a si mesmo arrotar', url: 'https://www.medicalnewstoday.com/articles/320276.php' },
  { nome: 'Medical News Today: arroto supragástrico e aerofagia', url: 'https://www.medicalnewstoday.com/articles/325121.php' },
  { nome: 'Healthdirect: arroto', url: 'https://www.healthdirect.gov.au/amp/article/burping' },
  { nome: 'Guts UK: distúrbios do arroto', url: 'https://gutscharity.org.uk/advice-and-information/conditions/belching-disorders/' },
  { nome: 'Cleveland Clinic: arroto', url: 'https://my.clevelandclinic.org/health/symptoms/belching' },
];

export const ComoArrotar: React.FC = () => (
  <Guia
    rota="/como-arrotar"
    titulo="Como arrotar"
    resumo="Arrotar qualquer otário arrota. Arrotar no comando, olhando no olho do amigo, é outra porra. Bora aprender."
    arte={{ src: '/ilustracoes/como-arrotar-comando-codex.png', alt: 'Ilustração de amigo de boné pra trás soltando ondas sonoras laranja' }}
    aviso="Doeu ou embrulhou? Para, animal. Aqui é resenha, não é médico."
    secoes={[
      {
        id: 'tecnicas',
        titulo: '8 jeitos de ser um porco',
        conteudo: TECNICAS.map((t, i) => (
          <ItemDoGuia key={t.titulo} numero={i + 1} titulo={t.titulo} arte={t.arte}>
            <p>{t.intro}</p>
            <ol>{t.passos.map((passo) => <li key={passo}>{passo}</li>)}</ol>
            {t.erro && <p><strong>Erro comum:</strong> {t.erro}</p>}
            <p><strong>Bom sinal:</strong> {t.sinal}</p>
          </ItemDoGuia>
        )),
      },
      {
        id: 'lendas',
        titulo: 'Migué da internet',
        conteudo: LENDAS.map((l) => (
          <div className="guia__linha" key={l.titulo}>
            <span className="guia__selo">{l.veredito}</span>
            <h3>{l.titulo}</h3>
            <p>{l.texto}</p>
          </div>
        )),
      },
      {
        id: 'saude',
        titulo: 'Quando parar de graça',
        conteudo: <p>Zoeira à parte: arroto com dor forte, febre, aperto no peito, caganeira ou emagrecendo do nada é coisa de médico. Vai logo.</p>,
      },
      {
        id: 'publico',
        titulo: 'Manual do mal educado: arrotar em público',
        conteudo: (
          <>
            <p>Com a tropa, assume e pede nota. No almoço da sogra, segura essa merda.</p>
            <details>
              <summary>Fontes ({FONTES.length})</summary>
              <ul>{FONTES.map((f) => <li key={f.url}><a href={f.url} target="_blank" rel="noopener noreferrer">{f.nome}</a></li>)}</ul>
            </details>
          </>
        ),
      },
    ]}
    fim={{ titulo: 'Treinou? Então prova.', texto: 'Falar que arrota pra caralho até o seu primo fala. Grava e posta. (Pra postar, precisa de conta.)', botao: 'Soltar o monstro', para: '/?postar=1' }}
  />
);
