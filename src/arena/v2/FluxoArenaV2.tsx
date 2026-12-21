import { Marca } from '../../shared/components/Marca';
import { useState, type ReactNode } from 'react';
import type { CapturaDeAudio } from '../../portas/captura';
import type { CapturaPcmV2 } from '../../portas/capturaPcmV2';
import type { Compartilhamento } from '../../portas/compartilhamento';
import type { DueloV2 } from '../../portas/dueloV2';
import type { TelemetriaArenaV2 } from '../../portas/telemetriaArenaV2';
import { ArenaV2 } from './ArenaV2';
import { CriarDueloV2, type TentativaDoDuelo } from './duelo/DueloV2';
import { EntradaDueloV2 } from './duelo/EntradaDueloV2';
import { MeusDuelosV2 } from './duelo/MeusDuelosV2';

export interface FluxoArenaV2Props {
  readonly modo: 'criar' | 'responder';
  readonly duelo?: DueloV2;
  readonly compartilhar?: Compartilhamento;
  readonly origem?: string;
  readonly lerToken?: () => string | null;
  readonly captura?: CapturaPcmV2;
  readonly capturaSemLaudo?: CapturaDeAudio;
  readonly aoVoltar?: () => void;
  readonly telemetria?: TelemetriaArenaV2;
  readonly conteudoDoRepouso?: ReactNode;
  readonly rankingDoHero?: ReactNode;
  readonly conteudoAposResultado?: ReactNode;
  readonly adversarioHandle?: string | null;
  /** Abre a lista privada de desafios sem passar pelo gravador. */
  readonly telaInicial?: 'arena' | 'meus';
  readonly modoEmbutido?: boolean;
  readonly experienciaM05?: boolean;
  readonly aoPublicarAudio?: (audio: Blob, nota: number | null, duracaoMs: number) => void;
}

/** Composição local: dependências explícitas evitam conexão acidental com produção. */
export function FluxoArenaV2({
  modo,
  duelo,
  compartilhar,
  origem,
  lerToken,
  captura,
  capturaSemLaudo,
  aoVoltar,
  telemetria,
  conteudoDoRepouso,
  rankingDoHero,
  conteudoAposResultado,
  adversarioHandle,
  telaInicial = 'arena',
  modoEmbutido = false,
  experienciaM05 = false,
  aoPublicarAudio,
}: FluxoArenaV2Props) {
  const [tela, setTela] = useState<'arena' | 'duelo' | 'meus' | 'encerrado'>(telaInicial === 'meus' && modo === 'criar' ? 'meus' : modo === 'criar' ? 'arena' : 'duelo');
  const [modoAtual, setModoAtual] = useState(modo);
  const [novaArena, setNovaArena] = useState(0);
  const [tentativa, setTentativa] = useState<TentativaDoDuelo | null>(null);
  const habilitado = Boolean(duelo && (modoAtual === 'responder' || (compartilhar && origem)));
  const sair = () => { setTentativa(null); setTela('encerrado'); aoVoltar?.(); };
  const usar = (nova: TentativaDoDuelo) => { setTentativa(nova); setTela('duelo'); };
  const novoDesafio = compartilhar && origem ? () => { setTentativa(null); setModoAtual('criar'); setNovaArena((valor) => valor + 1); setTela('arena'); } : undefined;

  return (
    <div className={`fluxo-arena-v2${modoEmbutido ? ' fluxo-arena-v2--embutida' : ''}`}>
      {tela !== 'encerrado' && tela !== 'meus' && (
        <div hidden={tela !== 'arena'}>
          <ArenaV2
            key={novaArena}
            conteudoDoRepouso={tela === 'arena' ? conteudoDoRepouso : undefined}
            rankingDoHero={tela === 'arena' ? rankingDoHero : undefined}
            conteudoAposResultado={conteudoAposResultado}
            adversarioHandle={adversarioHandle}
            modoEmbutido={modoEmbutido}
            experienciaM05={experienciaM05}
            aoPublicarAudio={aoPublicarAudio}
            telemetria={telemetria}
            captura={captura}
            capturaSemLaudo={capturaSemLaudo}
            aoUsarTentativa={habilitado ? usar : undefined}
            rotuloUsarTentativa={modoAtual === 'criar' ? 'Criar desafio' : 'Usar esta gravação'}
            aoAbrirMeusDesafios={habilitado && modoAtual === 'criar' ? () => setTela('meus') : undefined}
            aoVoltar={modoAtual === 'responder' ? () => setTela('duelo') : aoVoltar ? sair : undefined}
          />
          {!habilitado && !modoEmbutido && (
            <p role="status">O duelo não está disponível neste ambiente. Sua gravação continua local.</p>
          )}
        </div>
      )}
      <div className={`duelo-v2__pagina${experienciaM05 ? ' duelo-v2__pagina--m05' : ''}`} hidden={tela !== 'duelo'}>
        <header className="duelo-v2__cabecalho">
          <a href="/" aria-label="Auê, página inicial"><Marca /></a>
          <span>ARENA · DESAFIO</span>
        </header>
        {tela !== 'encerrado' && habilitado && duelo && modoAtual === 'responder' && (
          <EntradaDueloV2
            duelo={duelo}
            lerToken={lerToken}
            tentativa={tentativa}
            compartilhar={compartilhar}
            origem={origem}
            aoNovoDesafio={novoDesafio}
            aoGravar={() => { setTentativa(null); setTela('arena'); }}
            aoVoltar={sair}
          />
        )}
        {habilitado && duelo && modoAtual === 'criar' && tentativa && compartilhar && origem && tela === 'duelo' && (
          <CriarDueloV2
            duelo={duelo}
            compartilhar={compartilhar}
            origem={origem}
            tentativa={tentativa}
            aoVoltar={() => setTela('arena')}
          />
        )}
        {!habilitado && (
          <section>
            <p role="status">O duelo não está disponível neste ambiente.</p>
            <button type="button" onClick={sair}>Voltar</button>
          </section>
        )}
      </div>
      {tela === 'meus' && duelo && compartilhar && origem && (
        <div className={`duelo-v2__pagina${experienciaM05 ? ' duelo-v2__pagina--m05' : ''}`}>
          <header className="duelo-v2__cabecalho">
            <a href="/" aria-label="Auê, página inicial"><Marca /></a>
            <span>ARENA · DESAFIOS</span>
          </header>
          <MeusDuelosV2
            duelo={duelo}
            compartilhar={compartilhar}
            origem={origem}
            aoNovoDesafio={novoDesafio}
            aoVoltar={telaInicial === 'meus' ? () => aoVoltar?.() : () => setTela('arena')}
          />
        </div>
      )}
      {tela === 'encerrado' && <p>Fluxo encerrado.</p>}
    </div>
  );
}
