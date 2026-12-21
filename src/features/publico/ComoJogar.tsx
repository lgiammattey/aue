import React from 'react';
import { Link } from 'react-router-dom';
import { Guia, ItemDoGuia } from './Guia';

/**
 * `/como-jogar`: explica o Auê por escrito. A URL fica (está no sitemap e no
 * canonical). O que está escrito aqui é só o que o produto faz hoje.
 */
export const ComoJogar: React.FC = () => (
  <Guia
    rota="/como-jogar"
    titulo="Como funciona o Auê"
    resumo="Um site sério sobre arroto. Mentira. Entra, escuta a porcaria dos outros e solta a sua."
    secoes={[
      {
        id: 'passos',
        titulo: 'Até você entende',
        conteudo: (
          <>
            <ItemDoGuia numero={1} titulo="Fuça o feed">
              <p>Lê e ouve as publicações públicas dos porcos à vontade. Pra postar ou xingar o arroto alheio, precisa de conta. Os grupos de WhatsApp ficam fora do Auê.</p>
              <div className="guia__links"><Link to="/feed">Abrir o feed</Link><Link to="/grupos">Ver grupos externos</Link></div>
            </ItemDoGuia>
            <ItemDoGuia numero={2} titulo="Arrota no microfone">
              <p>Toque pra gravar, arrota e dá o play. O microfone só é pedido quando você manda gravar. Por enquanto, a medição de duração e potência relativa é experimental.</p>
              <div className="guia__links"><Link to="/arena">Ir pra Arena</Link></div>
            </ItemDoGuia>
            <ItemDoGuia numero={3} titulo="Passar vergonha é opcional">
              <p>Gravou, não postou. Nada vai sozinho pro feed. Saiu aquele lixo, morre com você. Saiu um monstro, baixa ou manda no grupo (se o aparelho deixar).</p>
            </ItemDoGuia>
          </>
        ),
      },
      {
        id: 'instalar',
        titulo: 'Sem instalar nada',
        conteudo: (
          <>
            <p>Roda no navegador, de graça, sem baixar um aplicativo. Pra gravar na Arena nem precisa de cadastro. Zero desculpa.</p>
            <div className="guia__links"><Link to="/privacidade">O que fazemos com o seu arroto</Link></div>
          </>
        ),
      },
    ]}
    fim={{ titulo: 'Vai ficar só lendo, cagão?', texto: 'Abre o refri e manda o primeiro.', botao: 'Soltar o monstro', para: '/?postar=1' }}
  />
);
