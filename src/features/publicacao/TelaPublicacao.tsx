import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { textosDaPublicacao } from '../../nucleo/publicacoes/paginaEstatica';
import { criarComunidadeWeb } from '../../plataforma/web/comunidade';
import { criarContaWeb } from '../../plataforma/web/conta';
import { criarForumWeb } from '../../plataforma/web/forum';
import { marcarPaginaNaoIndexavel } from '../../plataforma/web/documento';
import type { PortaDeForum } from '../../portas/forum';
import { CardDoPost } from '../novo-aue/CardDoPost';
import { CascaInformativaOpenDesign } from '../novo-aue/CascaInformativaOpenDesign';
import type { ItemDoFeed } from '../novo-aue/tipos';
import { useAudioDaResenha } from '../novo-aue/useAudioDaResenha';
import { useEngajamento } from '../novo-aue/useEngajamento';
import { buscarPublicacao } from './buscarPublicacao';
// O card precisa ter aqui a mesma cara do mural.
import '../novo-aue/InicioOpenDesign.css';
import '../novo-aue/muralArena.css';
import '../novo-aue/feedV4.css';
import '../novo-aue/tipografiaComunidade.css';

type Estado =
  | { readonly id: string; readonly fase: 'ausente' | 'erro' }
  | { readonly id: string; readonly fase: 'pronta'; readonly post: ItemDoFeed };

export function TelaPublicacao({ portaForum }: { readonly portaForum?: PortaDeForum }) {
  const { id = '' } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [forum] = useState(() => portaForum ?? criarForumWeb());
  const [resultado, setResultado] = useState<Estado | null>(null);
  const [tentativa, setTentativa] = useState(0);
  const { alternarAudio, audioSelecionadoId, audioTocandoId, tempoAtualDoAudio, duracaoDoAudio, falhaNoAudio } = useAudioDaResenha();
  // Resultado de outro id é carregamento deste.
  const estado = resultado?.id === id ? resultado : null;
  const [comunidadePort] = useState(() => criarComunidadeWeb());
  const [autenticado, setAutenticado] = useState(false);
  const [aviso, setAviso] = useState('');
  const itens = useMemo(() => (estado?.fase === 'pronta' ? [estado.post] : []), [estado]);
  const { propsDeEngajamento } = useEngajamento({
    forum,
    comunidadePort,
    estaAutenticado: autenticado,
    aoPedirEntrada: () => navigate('/login?modo=entrar'),
    exibirToast: setAviso,
    itens,
  });

  useEffect(() => {
    let ativo = true;
    void criarContaWeb().estado()
      .then((conta) => { if (ativo) setAutenticado(conta.temSessao && !conta.anonima && !conta.perfilSocialPendente); })
      .catch(() => undefined);
    return () => { ativo = false; };
  }, []);

  useEffect(() => {
    let ativo = true;
    buscarPublicacao(forum, id)
      .then((post) => { if (ativo) setResultado(post ? { id, fase: 'pronta', post } : { id, fase: 'ausente' }); })
      .catch(() => { if (ativo) setResultado({ id, fase: 'erro' }); });
    return () => { ativo = false; };
  }, [forum, id, tentativa]);

  useEffect(() => {
    if (estado?.fase === 'ausente') return marcarPaginaNaoIndexavel('Publicação não encontrada | Auê');
    if (estado?.fase !== 'pronta') return undefined;
    const anterior = document.title;
    const { post } = estado;
    document.title = textosDaPublicacao({
      id, titulo: post.titulo, corpo: post.corpo, apelido: post.autorNome,
      handle: post.autorHandle ?? null, criadoEm: post.criadoEm,
    }).titulo;
    return () => { document.title = anterior; };
  }, [estado, id]);

  return (
    <CascaInformativaOpenDesign titulo="Publicação" classe="app--mural">
      <h1 className="sr-only">Publicação no Auê</h1>
      {!estado && <p role="status">Carregando publicação…</p>}
      {estado?.fase === 'ausente' && (
        <p role="status">Essa publicação saiu do ar ou não está mais entre as recentes.</p>
      )}
      {estado?.fase === 'erro' && (
        <p role="alert">
          Não deu para abrir essa publicação agora.{' '}
          <button type="button" className="tab" onClick={() => { setResultado(null); setTentativa((n) => n + 1); }}>Tentar de novo</button>
        </p>
      )}
      {estado?.fase === 'pronta' && (
        <section className="feed-comunidade" aria-label="Publicação"><div className="feed"><CardDoPost
          compacto
          post={estado.post}
          {...propsDeEngajamento(estado.post)}
          audioTocando={audioTocandoId === estado.post.id}
          tempoAtualDoAudio={audioSelecionadoId === estado.post.id ? tempoAtualDoAudio : 0}
          duracaoDoAudio={audioSelecionadoId === estado.post.id ? duracaoDoAudio : null}
          aoTocarAudio={(fonte) => void alternarAudio(fonte, estado.post.id)}
          aoAbrirComentarios={() => navigate(estado.post.origem === 'pessoal'
            ? `/?conversa=${encodeURIComponent(estado.post.id)}`
            : `/historia/${encodeURIComponent(id)}`)}
        /></div></section>
      )}
      {falhaNoAudio && <p role="alert">Não deu para ouvir esse áudio. Tenta de novo.</p>}
      {aviso && <p role="alert">{aviso}</p>}
      <p><Link to="/">Ver o mural inteiro</Link></p>
    </CascaInformativaOpenDesign>
  );
}
