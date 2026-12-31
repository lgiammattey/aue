import { Marca } from '../../shared/components/Marca';
import { memo, useState, useSyncExternalStore } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import type { NotificacaoDeMencao } from '../../portas/forum';
import type { PerfilPublico } from '../../portas/perfil';
import type { ModoDoFeed } from './BarraLateral';
import { alternarTemaDaComunidade, aoMudarTemaDaComunidade, temaDaComunidade } from '../../plataforma/web/temaDaComunidade';
import './BarraSuperior.css';

interface Props {
  readonly busca?: string;
  readonly tituloSecao?: string;
  readonly modoFeed?: ModoDoFeed;
  readonly estaAutenticado: boolean;
  readonly meuPerfil: PerfilPublico | null;
  readonly aoBuscar?: (termo: string) => void;
  /** Enter na busca, para páginas sem lista própria. */
  readonly aoEnviarBusca?: (termo: string) => void;
  readonly aoSelecionarModoFeed?: (modo: ModoDoFeed) => void;
  readonly aoAbrirCompositor?: () => void;
  readonly aoEntrar?: () => void;
  readonly aoSair?: () => void;
  readonly aoVerPerfil?: () => void;
  readonly notificacoesDeMencao?: readonly NotificacaoDeMencao[];
  readonly aoAbrirNotificacoes?: () => void;
  readonly mostrarBusca?: boolean;
  readonly mostrarFaixaRapida?: boolean;
}

/** Topo de ponta a ponta: marca, busca, criar, tema e conta. No celular o tema e a saída ficam na gaveta. */
export const BarraSuperior = memo(function BarraSuperior({
  busca = '',
  tituloSecao = 'Início',
  modoFeed = 'inicio',
  estaAutenticado,
  meuPerfil,
  aoBuscar,
  aoEnviarBusca,
  aoSelecionarModoFeed,
  aoAbrirCompositor,
  aoEntrar,
  aoSair,
  aoVerPerfil,
  mostrarBusca = true,
  mostrarFaixaRapida = true,
}: Props) {
  const navigate = useNavigate();
  const location = useLocation();
  const caminho = location.pathname.replace(/\/+$/, '') || '/';
  const [menuAberto, setMenuAberto] = useState(false);
  const [buscaMobileAberta, setBuscaMobileAberta] = useState(false);
  const [contaAberta, setContaAberta] = useState(false);
  const tema = useSyncExternalStore(aoMudarTemaDaComunidade, temaDaComunidade, () => 'claro' as const);
  const rotuloDoTema = tema === 'escuro' ? 'Usar tema claro' : 'Usar tema escuro';

  const nomeExibicao = meuPerfil?.apelido ?? meuPerfil?.handle ?? 'Você';
  const handleExibicao = meuPerfil?.handle ? `@${meuPerfil.handle}` : nomeExibicao;
  const iniciais = nomeExibicao.slice(0, 2).toUpperCase();
  const avatarUrl = meuPerfil?.avatarUrl ?? null;

  const acionarCompositor = () => {
    setMenuAberto(false);
    if (aoAbrirCompositor) {
      aoAbrirCompositor();
      return;
    }
    navigate('/?postar=1');
  };

  const selecionarModo = (modo: ModoDoFeed) => {
    setMenuAberto(false);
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
    <>
      <header className="topbar" data-sessao={estaAutenticado ? 'ativa' : 'visitante'}>
        <div className="topbar-desktop-title">
          <span className="topbar-section-title">{tituloSecao}</span>
        </div>

        <div className="topbar-left">
          <button
            type="button"
            className="topbar-menu-btn"
            aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={menuAberto}
            onClick={() => setMenuAberto((ant) => !ant)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              {menuAberto ? (
                <>
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </>
              ) : (
                <>
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </>
              )}
            </svg>
          </button>

          <Link to="/" className="topbar-brand" aria-label="Auê, página inicial" onClick={() => selecionarModo('inicio')}>
            <Marca />
          </Link>
        </div>

        {/* Desktop: busca em pílula ao centro */}
        {mostrarBusca && (
          <div className="topbar-search-wrap" role="search">
            <svg className="topbar-search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="search"
              className="topbar-search-input"
              aria-label="Buscar no Auê"
              placeholder="Buscar arrotos, histórias, @arroba…"
              value={busca}
              onChange={(e) => aoBuscar?.(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && e.currentTarget.value.trim()) aoEnviarBusca?.(e.currentTarget.value.trim()); }}
            />
          </div>
        )}

        {/* Ação principal à direita */}
        <div className={`top-actions${estaAutenticado ? ' top-actions--authenticated' : ''}`}>
          {mostrarBusca && <button type="button" className="topbar-search-mobile-button" aria-label="Buscar na comunidade" aria-expanded={buscaMobileAberta} onClick={() => setBuscaMobileAberta((aberta) => !aberta)}>⌕</button>}
          <button
            type="button"
            className="topbar-post-btn"
            onClick={acionarCompositor}
          >
            <svg className="topbar-post-btn__mais" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
            <span>Criar post</span>
          </button>
          <button type="button" className="topbar-theme-btn" aria-label={rotuloDoTema} title={rotuloDoTema} onClick={alternarTemaDaComunidade}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {tema === 'escuro'
                ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19" /></>
                : <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />}
            </svg>
          </button>
          {estaAutenticado ? (
            <div className="topbar-account">
              <button type="button" className="topbar-account-btn" aria-label="Sua conta" aria-expanded={contaAberta} onClick={() => setContaAberta((aberta) => !aberta)}>
                {avatarUrl ? <img src={avatarUrl} alt="" /> : <span aria-hidden="true">{iniciais}</span>}
              </button>
              {contaAberta && (
                <>
                  <div className="topbar-account-fundo" onClick={() => setContaAberta(false)} />
                  <div className="topbar-account-menu">
                    <Link to="/perfil" onClick={() => { setContaAberta(false); aoVerPerfil?.(); }}>
                      <strong>{handleExibicao}</strong>
                      <small>Meu perfil</small>
                    </Link>
                    {aoSair && <button type="button" onClick={() => { setContaAberta(false); aoSair(); }}>Sair</button>}
                  </div>
                </>
              )}
            </div>
          ) : (
            <button type="button" className="topbar-enter-btn" onClick={() => (aoEntrar ? aoEntrar() : navigate('/login?modo=entrar'))}>Entrar</button>
          )}
        </div>
      </header>
      {mostrarBusca && buscaMobileAberta && <div className="topbar-mobile-search" role="search"><input type="search" aria-label="Buscar no Auê" placeholder="Buscar na comunidade" value={busca} onChange={(evento) => aoBuscar?.(evento.target.value)} onKeyDown={(evento) => { if (evento.key === 'Enter' && evento.currentTarget.value.trim()) aoEnviarBusca?.(evento.currentTarget.value.trim()); }} /></div>}

      {/* Mobile: faixa rápida (Início, Em alta, Arrotos) apenas nas rotas de feed */}
      {mostrarFaixaRapida && (caminho === '/' || caminho === '/feed') && (
        <nav className="topbar-quick-strip" aria-label="Navegação rápida">
          <button
            type="button"
            className={`topbar-quick-pill${modoFeed === 'inicio' ? ' is-active' : ''}`}
            aria-current={modoFeed === 'inicio' ? 'page' : undefined}
            onClick={() => selecionarModo('inicio')}
          >
            Início
          </button>
          <button
            type="button"
            className={`topbar-quick-pill${modoFeed === 'alta' ? ' is-active' : ''}`}
            aria-current={modoFeed === 'alta' ? 'page' : undefined}
            onClick={() => selecionarModo('alta')}
          >
            Em alta
          </button>
        </nav>
      )}

      {/* Mobile: gaveta com FEED / GUIAS / CONTA */}
      {menuAberto && (
        <div className="topbar-drawer-backdrop" onClick={() => setMenuAberto(false)}>
          <nav
            className="topbar-drawer"
            aria-label="Menu mobile"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="topbar-drawer-head">
              <span className="topbar-drawer-brand"><Marca rotulo="Auê" /></span>
              <button
                type="button"
                className="topbar-drawer-close"
                aria-label="Fechar menu"
                onClick={() => setMenuAberto(false)}
              >
                ×
              </button>
            </div>
            <div className="topbar-drawer-section">
              <p className="topbar-drawer-title">CONTA</p>
              {estaAutenticado ? (
                <div className="topbar-drawer-account">
                  <Link to="/perfil" className="topbar-drawer-profile" onClick={() => { setMenuAberto(false); aoVerPerfil?.(); }}>
                    {avatarUrl ? (
                      <img src={avatarUrl} alt="" className="sidebar-account-avatar" />
                    ) : (
                      <span className="sidebar-account-avatar sidebar-account-avatar--fallback" aria-hidden="true">
                        {iniciais}
                      </span>
                    )}
                    <span>
                      <strong>{handleExibicao}</strong>
                      <small>Meu perfil</small>
                    </span>
                  </Link>
                  {aoSair && (
                    <button
                      type="button"
                      className="topbar-drawer-leave"
                      onClick={() => {
                        setMenuAberto(false);
                        aoSair();
                      }}
                    >
                      Sair
                    </button>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  className="sidebar-account-enter"
                  onClick={() => {
                    setMenuAberto(false);
                    if (aoEntrar) aoEntrar();
                    else navigate('/login?modo=entrar');
                  }}
                >
                  Entrar
                </button>
              )}
              <button type="button" className="topbar-drawer-link" onClick={alternarTemaDaComunidade}>{rotuloDoTema}</button>
            </div>

            {mostrarBusca && (
              <div className="topbar-drawer-section">
                <input
                  type="search"
                  className="topbar-search-input topbar-search-input--mobile"
                  aria-label="Buscar no Auê mobile"
                  placeholder="Buscar…"
                  value={busca}
                  onChange={(e) => aoBuscar?.(e.target.value)}
                />
              </div>
            )}

            <div className="topbar-drawer-section">
              <p className="topbar-drawer-title">FEED</p>
              <button type="button" className="topbar-drawer-link" onClick={() => selecionarModo('inicio')}>
                Início
              </button>
              <button type="button" className="topbar-drawer-link" onClick={() => selecionarModo('alta')}>
                Em alta
              </button>
              <button type="button" className="topbar-drawer-link" onClick={() => selecionarModo('arrotos')}>
                Arrotos
              </button>
            </div>

            <div className="topbar-drawer-section">
              <p className="topbar-drawer-title">GUIAS</p>
              <Link to="/arena" className="topbar-drawer-link" onClick={() => setMenuAberto(false)}>Arena</Link>
              <Link to="/grupos" className="topbar-drawer-link" onClick={() => setMenuAberto(false)}>Grupos</Link>
              <Link to="/como-arrotar" className="topbar-drawer-link" onClick={() => setMenuAberto(false)}>
                Como arrotar
              </Link>
              <Link to="/tipos-de-arroto" className="topbar-drawer-link" onClick={() => setMenuAberto(false)}>
                Tipos de arroto
              </Link>
              <Link to="/como-jogar" className="topbar-drawer-link" onClick={() => setMenuAberto(false)}>
                Como funciona
              </Link>
            </div>

            <div className="topbar-drawer-footer">
              <Link to="/privacidade" onClick={() => setMenuAberto(false)}>Privacidade</Link>
              <Link to="/termos" onClick={() => setMenuAberto(false)}>Termos</Link>
            </div>
          </nav>
        </div>
      )}
    </>
  );
});
