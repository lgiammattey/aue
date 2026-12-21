import { CAIXA_DA_MARCA, CAMINHO_DO_NOME, DESENHO_DO_SIMBOLO } from '../../nucleo/marca/marcaCaminhos';
import './Marca.css';

/**
 * A marca do Auê: o Bocão arrotando, com ou sem o nome.
 * O nome herda a cor do texto; a altura segue o `font-size` de quem envolve.
 * Quem usa dá o rótulo acessível quando o link em volta não tem um.
 */
export function Marca({ soSimbolo = false, rotulo }: { soSimbolo?: boolean; rotulo?: string }) {
  const { x, y, largura, altura } = CAIXA_DA_MARCA;
  return (
    <svg
      className="marca-aue"
      viewBox={`${x} ${y} ${soSimbolo ? 120 : largura} ${altura}`}
      role={rotulo ? 'img' : undefined}
      aria-label={rotulo}
      aria-hidden={rotulo ? undefined : true}
      focusable="false"
    >
      <g dangerouslySetInnerHTML={{ __html: DESENHO_DO_SIMBOLO }} />
      {!soSimbolo && <path fill="currentColor" d={CAMINHO_DO_NOME} />}
    </svg>
  );
}
