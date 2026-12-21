import React from 'react';
import { Link } from 'react-router-dom';
import { Guia, ItemDoGuia } from './Guia';

const TIPOS = [
  { nome: 'O Trovão', som: 'Pancada seca. O pai levanta do sofá achando que caiu alguma coisa.', tentar: 'Refri gelado, coluna reta e bocão.' },
  { nome: 'O Trator', som: 'Motor a diesel engasgado na ladeira. Não é alto, mas não acaba nunca, caralho.', tentar: 'Enche o tanque e economiza.' },
  { nome: 'A Rajada', som: 'Metralhadora de porco. Um atrás do outro, sem pedir licença.', tentar: 'Engole vento e solta aos trancos.' },
  { nome: 'O Fraseado', som: 'Falar arrotando. O ápice da sua educação.', tentar: 'Começa com o nome do amigo que você quer ofender de leve.' },
  { nome: 'O Sopro Oco', som: 'Fez pose, chamou a galera, e saiu um suspiro de vó. Deprimente.', tentar: 'Não tenta. Some. (Brincadeira, tenta de novo.)' },
];

/**
 * `/tipos-de-arroto`: os nomes são da casa. A Arena mede só duração e potência
 * relativa, então esta página não promete identificar tipo nenhum.
 */
export const TiposDeArroto: React.FC = () => (
  <Guia
    rota="/tipos-de-arroto"
    titulo="Tipos de arroto"
    resumo="Tem o que racha parede, o que parece caminhão velho e o que é só um bafo triste. Qual é o seu, hein?"
    secoes={[
      {
        id: 'tipos',
        titulo: 'Os cinco tipos',
        conteudo: TIPOS.map((t, i) => (
          <ItemDoGuia key={t.nome} numero={i + 1} titulo={t.nome}>
            <p>{t.som}</p>
            <p><strong>Pra tentar:</strong> {t.tentar}</p>
          </ItemDoGuia>
        )),
      },
      {
        id: 'som',
        titulo: 'De onde vem o som',
        conteudo: (
          <>
            <p>O gás sobe do bucho e sacode uma portinha lá na altura da garganta. Essa tremedeira é a sua obra.</p>
            <p>Vento engolido dá tiro curto. Refri dá munição pesada.</p>
          </>
        ),
      },
      {
        id: 'gravar',
        titulo: 'Na hora de gravar',
        conteudo: (
          <>
            <p>A Arena mede duas coisas: a duração e a potência relativa ao barulho do lugar. É experimental e muda de celular pra celular, então não chora.</p>
            <ul>
              <li>Celular a um palmo da boca. Não é pra engolir o microfone.</li>
              <li>Tira a mão da frente, seu educado.</li>
              <li>Acha um canto quieto e solta sem frear.</li>
            </ul>
            <div className="guia__links">
              <Link to="/como-arrotar">Como arrotar</Link>
              <Link to="/ranking-de-arrotos">Como sai a nota</Link>
            </div>
          </>
        ),
      },
    ]}
    fim={{ titulo: 'E o seu, é o quê?', texto: 'Grava e descobre se você é trovão ou suspiro de vó.', botao: 'Arrotar na Arena', para: '/arena' }}
  />
);
