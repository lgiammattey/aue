import { Marca } from '../../shared/components/Marca';
import { memo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import type { PerfilPublico } from '../../portas/perfil';

export type ModoDoFeed = 'inicio' | 'alta' | 'arrotos';

interface Props {
  readonly experienciaM05?: boolean;
  readonly viewAtual: 'feed' | 'seguindo' | 'auth' | 'perfil' | 'comunidade' | 'comunidades' | 'explorar' | 'arena';
  readonly estaAutenticado: boolean;
  readonly meuPerfil?: PerfilPublico | null;
  readonly modoFeed?: ModoDoFeed;
  readonly aoSelecionarModoFeed?: (modo: ModoDoFeed) => void;
  readonly aoMudarView: (view: 'feed' | 'seguindo' | 'auth' | 'perfil' | 'comunidade' | 'comunidades' | 'explorar' | 'arena', slug?: string) => void;
  readonly aoAbrirGravadorRapido?: () => void;
  readonly aoSair: () => void;
  readonly aoEntrar?: () => void;
}

type IconeDaNavegacao = 'inicio' | 'alta' | 'arrotos' | 'guia' | 'tipos' | 'como';

function IconeDaNavegacao({ tipo }: { readonly tipo: IconeDaNavegacao }) {
  return (
    <span className="ico" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {tipo === 'inicio' && (
          <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />
        )}
        {tipo === 'alta' && (
          <path d="M12 2c.5 4.2-2.2 6.4-2.2 9.2 0 1.4 1 2.5 2.2 2.5s2.2-1.1 2.2-2.5c0-.9-.3-1.8-.8-2.6 2.7 1.3 4.6 4 4.6 7a6 6 0 1 1-12 0c0-3.8 2.4-7.2 6-13.6Z" />
        )}
        {tipo === 'arrotos' && (
          <>
            <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            <line x1="12" y1="19" x2="12" y2="22" />
          </>
        )}
        {tipo === 'guia' && (
          <>
            <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
          </>
        )}
        {tipo === 'tipos' && (
          <>
            <line x1="8" y1="6" x2="21" y2="6" />
            <line x1="8" y1="12" x2="21" y2="12" />
            <line x1="8" y1="18" x2="21" y2="18" />
            <line x1="3" y1="6" x2="3.01" y2="6" />
            <line x1="3" y1="12" x2="3.01" y2="12" />
            <line x1="3" y1="18" x2="3.01" y2="18" />
          </>
        )}
        {tipo === 'como' && (
          <>
            <circle cx="12" cy="12" r="10" />
            <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </>
        )}
      </svg>
    </span>
  );
}

/** Sidebar fixa do App Shell desktop/tablet (modo claro, 2 colunas). */
export const BarraLateral = memo(function BarraLateral({
  viewAtual,
  estaAutenticado,
  meuPerfil = null,
  modoFeed = 'inicio',
  aoSelecionarModoFeed,
  aoMudarView,
  aoSair,
  aoEntrar,
}: Props) {
  const navigate = useNavigate();
  const location = useLocation();
  const caminho = location.pathname.replace(/\/+$/, '') || '/';

  const noFeed = viewAtual === 'feed' && (caminho === '/' || caminho === '/feed');
  const nomeExibicao = meuPerfil?.apelido ?? meuPerfil?.handle ?? 'Você';
  const handleExibicao = meuPerfil?.handle ? `@${meuPerfil.handle}` : nomeExibicao;
  const iniciais = nomeExibicao.slice(0, 2).toUpperCase();

  const selecionarFeed = (modo: ModoDoFeed) => {
    aoMudarView('feed');
    if (aoSelecionarModoFeed) {
      aoSelecionarModoFeed(modo);
      if (caminho !== '/' && caminho !== '/feed') {
        navigate(modo === 'inicio' ? '/' : `/?modo=${modo}`);
      }
      return;
    }
    navigate(modo === 'inicio' ? '/' : `/?modo=${modo}`);
  };

  return (
    <aside className="sidebar" aria-label="Navegação do Auê">
      <Link
        to="/"
        className="brand"
        aria-label="Auê, página inicial"
        onClick={() => selecionarFeed('inicio')}
      >
        <span className="brand-full">
          <Marca />
        </span>
      </Link>

      <section className="sidebar-section" aria-label="Conta">
        <p className="sidebar-section-title">CONTA</p>
        {estaAutenticado ? (
          <div className="sidebar-account-card">
            <Link
              to="/perfil"
              className={`sidebar-account-profile${viewAtual === 'perfil' ? ' active' : ''}`}
              onClick={() => aoMudarView('perfil')}
            >
              {meuPerfil?.avatarUrl ? (
                <img src={meuPerfil.avatarUrl} alt="" className="sidebar-account-avatar" />
              ) : (
                <span className="sidebar-account-avatar sidebar-account-avatar--fallback" aria-hidden="true">
                  {iniciais}
                </span>
              )}
              <span className="sidebar-account-info">
                <strong>{handleExibicao}</strong>
                <span>Meu perfil</span>
              </span>
            </Link>
            <button
              className="sidebar-account-leave"
              type="button"
              onClick={aoSair}
            >
              Sair
            </button>
          </div>
        ) : (
          <button
            className="sidebar-account-enter"
            type="button"
            onClick={() => (aoEntrar ? aoEntrar() : navigate('/login?modo=entrar'))}
          >
            Entrar
          </button>
        )}
      </section>

      <nav className="sidebar-desktop-nav" aria-label="Menu principal">
        <p className="sidebar-section-title">FEED</p>
        <button
          className={`nav-item ${noFeed && modoFeed === 'inicio' ? 'active' : ''}`}
          type="button"
          aria-current={noFeed && modoFeed === 'inicio' ? 'page' : undefined}
          onClick={() => selecionarFeed('inicio')}
        >
          <IconeDaNavegacao tipo="inicio" />
          Início
        </button>

        <button
          className={`nav-item ${noFeed && modoFeed === 'alta' ? 'active' : ''}`}
          type="button"
          aria-current={noFeed && modoFeed === 'alta' ? 'page' : undefined}
          onClick={() => selecionarFeed('alta')}
        >
          <IconeDaNavegacao tipo="alta" />
          Em alta
        </button>

        <button
          className={`nav-item ${noFeed && modoFeed === 'arrotos' ? 'active' : ''}`}
          type="button"
          aria-current={noFeed && modoFeed === 'arrotos' ? 'page' : undefined}
          onClick={() => selecionarFeed('arrotos')}
        >
          <IconeDaNavegacao tipo="arrotos" />
          Arrotos
        </button>

        <p className="sidebar-section-title sidebar-section-title--spaced">GUIAS</p>
        <Link className={`nav-item${caminho === '/como-arrotar' ? ' active' : ''}`} to="/como-arrotar">
          <IconeDaNavegacao tipo="guia" />
          Como arrotar
        </Link>

        <Link className={`nav-item${caminho === '/tipos-de-arroto' ? ' active' : ''}`} to="/tipos-de-arroto">
          <IconeDaNavegacao tipo="tipos" />
          Tipos de arroto
        </Link>

        <Link className={`nav-item${caminho === '/como-jogar' ? ' active' : ''}`} to="/como-jogar">
          <IconeDaNavegacao tipo="como" />
          Como funciona
        </Link>
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-legal-links">
          <Link to="/privacidade">Privacidade</Link>
          <Link to="/termos">Termos</Link>
        </div>
      </div>
    </aside>
  );
});
