import { useEffect, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { criarContaWeb } from '../../plataforma/web/conta';
import { criarPerfilRemoto } from '../../plataforma/web/perfilRemoto';
import type { PerfilPublico } from '../../portas/perfil';
import { BarraLateral } from './BarraLateral';
import { BarraSuperior } from './BarraSuperior';
import './casca.css';
import '../../styles/appShell.css';
import './comunidadeLeve.css';

function tituloDaRotaPublica(pathname: string): string {
  const rota = pathname.replace(/\/+$/, '') || '/';
  if (rota === '/como-arrotar') return 'Como arrotar';
  if (rota === '/tipos-de-arroto') return 'Tipos de arroto';
  if (rota === '/como-jogar') return 'Como funciona';
  if (rota === '/privacidade') return 'Privacidade';
  if (rota === '/termos') return 'Termos de uso';
  if (rota === '/ranking-de-arrotos') return 'Ranking';
  return 'Auê';
}

/** Conteúdo informativo usa a mesma casca clara unificada de 2 colunas do Auê. */
export function CascaInformativaOpenDesign({ children, titulo }: { readonly children: ReactNode; readonly titulo?: string }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [conta] = useState(() => criarContaWeb());
  const [autenticado, setAutenticado] = useState(false);
  const [meuPerfil, setMeuPerfil] = useState<PerfilPublico | null>(null);
  const [busca, setBusca] = useState('');

  const tituloSecao = titulo ?? tituloDaRotaPublica(location.pathname);

  useEffect(() => {
    let ativo = true;
    void conta.estado().then(async (estado) => {
      if (!ativo) return;
      const entrou = estado.temSessao && !estado.anonima && !estado.perfilSocialPendente;
      setAutenticado(entrou);
      if (entrou) setMeuPerfil(await criarPerfilRemoto().obterMeuPerfil().catch(() => null));
    }).catch(() => { if (ativo) setAutenticado(false); });
    return () => { ativo = false; };
  }, [conta]);

  const sair = async () => {
    await conta.sair();
    setAutenticado(false);
    setMeuPerfil(null);
    navigate('/');
  };

  return (
    <div className="app od-informativo">
      <BarraLateral
        viewAtual="auth"
        estaAutenticado={autenticado}
        meuPerfil={meuPerfil}
        aoMudarView={() => undefined}
        aoAbrirGravadorRapido={() => navigate('/?postar=1')}
        aoSair={() => void sair()}
        aoEntrar={() => navigate('/login?modo=entrar')}
      />
      <main className="od-informativo__main">
        <BarraSuperior
          busca={busca}
          tituloSecao={tituloSecao}
          estaAutenticado={autenticado}
          meuPerfil={meuPerfil}
          aoBuscar={setBusca}
          mostrarFaixaRapida={false}
          aoAbrirCompositor={() => navigate('/?postar=1')}
          aoEntrar={() => navigate('/login?modo=entrar')}
          aoSair={() => void sair()}
        />
        <div className="publico-site od-informativo__content">{children}</div>
      </main>
    </div>
  );
}
