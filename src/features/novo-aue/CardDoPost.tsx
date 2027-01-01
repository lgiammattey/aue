/**
 * CANÔNICO ATIVO — Card de Post "Ficha de Jogada" (Carbono + Laranja Elétrico)
 * NUNCA altere o CardDeCauso legado para novos comportamentos de feed.
 */
import { memo, useState } from 'react';
import { corDoAvatar } from './corDoAvatar';
import { Link } from 'react-router-dom';
import { MenuDoPost } from './MenuDoPost';
import { extrairTagECorpo, removerPrefixoTag } from './tagsDoFeed';
import type { EngajamentoDoPost, ItemComentario, ItemDoFeed, ReacaoDeAtitude } from './tipos';
import type { AnexoRascunho } from './ModalCompositor';
import type { GravacaoLivreDoForum } from '../../portas/forum';
import { PlayerDoArroto } from './PlayerDoArroto';
import { CompartilharDireto } from '../../shared/components/CompartilharDireto';
import { ORIGEM_CANONICA } from '../../shared/enderecoPublico';
import { ID_DE_PUBLICACAO, urlDaPublicacao } from '../../nucleo/publicacoes/paginaEstatica';
import { PlayerVideoExterno } from './PlayerVideoExterno';
import { detectarLinkDeVideo } from '../../nucleo/midia/embeds';
import './CardDoPost.css';

interface Props {
  readonly post: ItemDoFeed;
  readonly variante?: 'perfil' | 'feed';
  readonly compacto?: boolean;
  readonly idioma?: 'pt' | 'en';
  /** Só é exibido quando a rota fornece persistência real. */
  readonly salvo?: boolean;
  readonly reacoes?: Partial<Omit<EngajamentoDoPost, 'minhas'>>;
  readonly minhas?: readonly string[];
  readonly audioTocando: boolean;
  readonly tempoAtualDoAudio: number;
  readonly duracaoDoAudio: number | null;
  readonly threadAberta?: boolean;
  readonly comentarios?: readonly ItemComentario[];
  readonly carregandoComentarios?: boolean;
  readonly enviandoComentario?: boolean;
  readonly criarGravacao?: () => GravacaoLivreDoForum;
  readonly aoEnviarComentario?: (dados: {
    conteudo: string;
    paiId: string | null;
    anexo: AnexoRascunho | null;
  }) => Promise<boolean>;
  readonly aoCurtir?: () => void;
  readonly aoReagir?: (tipo: ReacaoDeAtitude) => void;
  readonly aoDesafiar?: (origem: 'card' | 'menu') => void;
  readonly aoAlternarSalvar?: () => void;
  /** Só chega em post de outra pessoa. */
  readonly aoDenunciar?: () => void;
  /** Só chega em post do próprio autor. */
  readonly aoApagar?: () => void;
  readonly aoTocarAudio?: (urlOuResolver?: string | (() => Promise<string | null>)) => void;
  readonly aoAbrirComentarios?: () => void;
}

function formatarTempoRelativo(isoOuData: string, idioma: 'pt' | 'en'): string {
  try {
    const data = new Date(isoOuData);
    const segundos = Math.max(0, Math.floor((Date.now() - data.getTime()) / 1000));
    if (segundos < 60) return idioma === 'en' ? 'now' : 'agora';
    const minutos = Math.floor(segundos / 60);
    if (minutos < 60) return `${minutos}m`;
    const horas = Math.floor(minutos / 60);
    if (horas < 24) return `${horas}h`;
    const dias = Math.floor(horas / 24);
    if (dias === 1) return idioma === 'en' ? 'yesterday' : 'ontem';
    if (dias < 7) return `${dias}d`;
    return new Intl.DateTimeFormat(idioma === 'en' ? 'en' : 'pt-BR', { day: '2-digit', month: 'short' }).format(data);
  } catch {
    return idioma === 'en' ? 'now' : 'agora';
  }
}

export const CardDoPost = memo(function CardDoPost({
  post,
  variante = 'feed',
  compacto: _compacto = false,
  idioma = 'pt',
  salvo,
  reacoes,
  minhas = [],
  audioTocando,
  tempoAtualDoAudio,
  duracaoDoAudio,
  threadAberta = false,
  aoCurtir,
  aoReagir: _aoReagir,
  aoDesafiar,
  aoAlternarSalvar,
  aoDenunciar,
  aoApagar,
  aoTocarAudio,
  aoAbrirComentarios,
}: Props) {
  const [compartilhando, setCompartilhando] = useState(false);
  const [avatarQuebrado, setAvatarQuebrado] = useState<string | null>(null);
  const mostrarAvatar = Boolean(post.autorAvatarUrl) && avatarQuebrado !== post.autorAvatarUrl;

  const emIngles = idioma === 'en';
  const positivo = emIngles ? 'Like' : 'Curtir';
  const notaDoAudio = emIngles ? 'Score' : 'Nota';
  const salvar = salvo ? (emIngles ? 'Saved' : 'Salvo') : (emIngles ? 'Save' : 'Salvar');
  const compartilhar = emIngles ? 'Share' : 'Compartilhar';
  const comentariosDoPost = emIngles
    ? `${post.respostasTotal} ${post.respostasTotal === 1 ? 'comment' : 'comments'}`
    : `${post.respostasTotal} ${post.respostasTotal === 1 ? 'comentário' : 'comentários'}`;

  const autorInicial = (post.autorNome || post.autorHandle || '?').charAt(0).toUpperCase();
  const ePessoal = post.origem === 'pessoal';
  const temAnexoOuVideo = Boolean(post.anexo) || Boolean(post.videoUrl);
  const tituloAutomaticoDeMidia = ePessoal
    && temAnexoOuVideo
    && !post.corpo.trim()
    && post.titulo.trim() === 'Mídia no perfil';
  const { tag: tagDoPost, corpoLimpo } = extrairTagECorpo(post);
  const tituloBase = tituloAutomaticoDeMidia ? '' : post.titulo;
  const tituloExibivel = ePessoal || !post.comunidadeSlug ? removerPrefixoTag(tituloBase) : tituloBase;
  const mostrarTitulo = Boolean(
    corpoLimpo
    && tituloExibivel
    && tituloExibivel.trim() !== corpoLimpo.trim()
    && !corpoLimpo.trim().startsWith(tituloExibivel.trim()),
  );
  const textoPrincipal = corpoLimpo || tituloExibivel;

  const video = post.videoUrl
    ? detectarLinkDeVideo(post.videoUrl)
    : post.anexo?.tipo === 'videoExterno' && post.anexo.url
      ? detectarLinkDeVideo(post.anexo.url)
      : post.anexo
        ? null
        : detectarLinkDeVideo(post.corpo) ?? detectarLinkDeVideo(post.titulo);
  const textoSemUrlDuplicada = video
    ? textoPrincipal.replace(/https?:\/\/(?:www\.)?(?:youtu\.be|youtube\.com|tiktok\.com)\/[^\s]+/gi, '').trim()
    : textoPrincipal;

  /** Publicação com id próprio ganha `/post/<id>/`; o resto mantém o link de antes. */
  const enderecoParaCompartilhar = () => {
    const id = post.id.replace(/^(topico|causo)-/, '');
    if (post.tipo === 'topico' && ID_DE_PUBLICACAO.test(id)) return urlDaPublicacao(ORIGEM_CANONICA, id);
    const caminho = post.tipo === 'causo' || !post.autorHandle
      ? `/historia/${encodeURIComponent(id)}`
      : `/u/${encodeURIComponent(post.autorHandle)}#post-${encodeURIComponent(post.id)}`;
    return `${window.location.origin}${caminho}`;
  };

  const aoDispararCurtir = () => {
    aoCurtir?.();
  };

  const temAudio = Boolean(
    post.temAudio || post.enderecoDoAudio || (post.anexo?.tipo === 'audio' && post.anexo.url),
  );
  const temNota = post.nota !== undefined && post.nota !== null;
  const notaOuro = temNota && Number(post.nota) >= 80;

  return (
    <article
      className={`feed-post card-do-post${_compacto ? ' card-do-post--compacto' : ''}${variante === 'perfil' ? ' card-do-post--perfil' : ''}${post.tipo === 'topico' && post.respostasTotal > 0 ? ' card-do-post--thread' : ''}${audioTocando ? ' card-do-post--tocando' : ''}`}
      id={`post-${post.id}`}
    >
      <div className="post-avatar-col">
        {post.autorHandle ? (
          <Link
            to={`/u/${post.autorHandle}`}
            className="post-avatar-link"
            tabIndex={-1}
            aria-label={`Foto de perfil de ${post.autorNome}`}
          >
            {mostrarAvatar ? (
              <img
                src={post.autorAvatarUrl ?? undefined}
                alt={post.autorNome}
                className="post-avatar-img"
                loading="lazy"
                onError={() => setAvatarQuebrado(post.autorAvatarUrl ?? null)}
              />
            ) : (
              <span className="post-avatar-fallback" style={{ background: corDoAvatar(post.autorNome) }}>{autorInicial}</span>
            )}
          </Link>
        ) : (
          <div className="post-avatar-static">
            {mostrarAvatar ? (
              <img
                src={post.autorAvatarUrl ?? undefined}
                alt={post.autorNome}
                className="post-avatar-img"
                loading="lazy"
                onError={() => setAvatarQuebrado(post.autorAvatarUrl ?? null)}
              />
            ) : (
              <span className="post-avatar-fallback" style={{ background: corDoAvatar(post.autorNome) }}>{autorInicial}</span>
            )}
          </div>
        )}
      </div>

      <div className="post-main-content">
        <header className="post-meta-header">
          <div className="post-meta-ident">
            {post.autorHandle ? (
              <Link
                to={`/u/${post.autorHandle}`}
                className="author-profile-link"
                aria-label={`Abrir perfil de ${post.autorNome}`}
              >
                {post.autorNome}
              </Link>
            ) : (
              <span className="author-name">{post.autorNome}</span>
            )}

            <div className="post-meta-details">
              {post.autorHandle && (
                <Link
                  to={`/u/${post.autorHandle}`}
                  className="post-meta-handle"
                  aria-label={`Abrir perfil de u/${post.autorHandle}`}
                >
                  @{post.autorHandle}
                </Link>
              )}

              {post.autorHandle && <span className="post-meta-dot" aria-hidden="true">·</span>}

              <time dateTime={post.criadoEm} className="post-meta-time">
                {formatarTempoRelativo(post.criadoEm, idioma)}
              </time>
              <span className="post-meta-dot" aria-hidden="true">·</span>
              <span className="post-category" data-categoria={tagDoPost}>{tagDoPost}</span>
            </div>
          </div>

          <MenuDoPost aoDenunciar={aoDenunciar} aoApagar={aoApagar} aoDesafiar={temAudio || !aoDesafiar ? undefined : () => aoDesafiar('menu')} alvoDesafio={post.autorHandle} />
        </header>

        {mostrarTitulo && !(video && textoSemUrlDuplicada.includes(tituloExibivel.trim())) && (
          <div className="post-topic-tag">
            <span className="post-topic-tag__label">{tituloExibivel}</span>
          </div>
        )}

        {textoSemUrlDuplicada && (
          <p className="post-body">{textoSemUrlDuplicada}</p>
        )}

        {temAudio && (
          <div className={`post-audio-wrapper audio-com-nota${temNota ? ' audio-com-nota--com-placar' : ''}`}>
            <div className="audio-com-nota__player">
              <PlayerDoArroto
                idioma={idioma}
                tocando={audioTocando}
                tempoAtualSegundos={tempoAtualDoAudio}
                duracaoSegundos={duracaoDoAudio ?? post.duracaoSegundos ?? (post.anexo?.duracaoMs ? post.anexo.duracaoMs / 1000 : null)}
                aoAlternar={() =>
                  aoTocarAudio?.(post.anexo?.tipo === 'audio' ? post.enderecoDoAudio ?? post.anexo.url : post.enderecoDoAudio)
                }
              />
            </div>
            {temNota && (
              <div className={`audio-com-nota__placar${notaOuro ? ' is-ouro' : ''}`}>
                <span className="audio-com-nota__rotulo">{notaDoAudio.toUpperCase()}</span>
                <span className="audio-com-nota__nota" role="img" aria-label={`${notaDoAudio}: ${post.nota} ${emIngles ? 'out of' : 'de'} 100`}>
                  {post.nota}
                </span>
              </div>
            )}
          </div>
        )}

        {!temAudio && temNota && (
          <div className={`post-nota-isolada${notaOuro ? ' is-ouro' : ''}`}>
            <span className="audio-com-nota__rotulo">{notaDoAudio.toUpperCase()}</span>
            <span className="audio-com-nota__nota" role="img" aria-label={`${notaDoAudio}: ${post.nota} ${emIngles ? 'out of' : 'de'} 100`}>
              {post.nota}
            </span>
          </div>
        )}

        {post.anexo?.tipo === 'imagem' && post.anexo.url && (
          <div className="post-media-image">
            <img
              src={post.anexo.url}
              alt="Anexo do post"
              className="post-attachment-img"
              loading="lazy"
            />
          </div>
        )}

        {video && (
          <PlayerVideoExterno video={video} titulo={`Vídeo do post ${post.titulo}`} />
        )}

        <footer className="post-footer-ficha" aria-label="Interações da jogada">
          <div className="post-actions-bar post-actions--twitter" role="toolbar" aria-label="Ações do post">
            <button
              type="button"
              className={`action-btn action-btn--reply${threadAberta ? ' is-active' : ''}`}
              onClick={aoAbrirComentarios}
              aria-label={emIngles ? `Comment, ${comentariosDoPost}` : `Comentar, ${comentariosDoPost}`}
              title={emIngles ? 'View replies' : (threadAberta ? 'Recolher comentários' : 'Ver comentários')}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 4.5H4a2 2 0 00-2 2v9a2 2 0 002 2h9l5 3.5v-3.5h2a2 2 0 002-2v-9a2 2 0 00-2-2z" />
                <path d="M8 11h.01M12 11h.01M16 11h.01" strokeWidth="2.4" />
              </svg>
              <span className="action-btn__count">{emIngles ? 'Comment' : 'Comentar'} {post.respostasTotal}</span>
            </button>

            <button
              type="button"
              className={`action-btn action-btn--like${minhas.includes('like') ? ' is-active' : ''}`}
              onClick={aoDispararCurtir}
              disabled={!aoCurtir}
              aria-pressed={minhas.includes('like')}
              aria-label={positivo}
              title={aoCurtir ? (minhas.includes('like') ? 'Tirar curtida' : 'Curtir') : 'Curtida indisponível aqui'}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill={minhas.includes('like') ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              <span className="action-btn__count" aria-live="polite">{reacoes?.like ?? 0}</span>
              <span className="sr-only">Curtir</span>
            </button>

            {salvo !== undefined && (
              <button
                type="button"
                className={`action-btn action-btn--save${salvo ? ' is-saved' : ''}`}
                onClick={aoAlternarSalvar}
                disabled={!aoAlternarSalvar}
                aria-pressed={Boolean(salvo)}
                aria-label={salvar}
                title={aoAlternarSalvar ? (salvo ? 'Remover dos salvos' : 'Salvar') : 'Salvar não está disponível aqui'}
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill={salvo ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" />
                </svg>
                <span className="sr-only">{salvo ? 'Salvo' : 'Salvar'}</span>
              </button>
            )}

            {temAudio && aoDesafiar && (
              <button
                type="button"
                className="action-btn action-btn--challenge"
                onClick={() => aoDesafiar('card')}
                aria-label={post.autorHandle ? `${emIngles ? 'Challenge' : 'Desafiar'} @${post.autorHandle}` : (emIngles ? 'Challenge the author' : 'Desafiar autor')}
                title={emIngles ? 'Challenge' : 'Desafiar'}
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M13 2 4 14h7l-1 8 9-12h-7z" />
                </svg>
                <span className="action-btn__count">{emIngles ? 'Challenge' : 'Desafiar'}</span>
              </button>
            )}

            <button
              type="button"
              className="action-btn action-btn--share"
              onClick={() => setCompartilhando((aberto) => !aberto)}
              aria-expanded={compartilhando}
              aria-label={compartilhar}
              title={compartilhar}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 3v13M7 8l5-5 5 5M5 14v6h14v-6" />
              </svg>
              <span className="sr-only">Compartilhar</span>
            </button>

          </div>
          {compartilhando && (
            <CompartilharDireto
              origem="post"
              idioma={idioma}
              url={enderecoParaCompartilhar()}
              texto={emIngles
                ? `Check out ${post.autorNome} on Auê:`
                : temAudio ? `Ouve essa de ${post.autorNome} no Auê:` : `Olha essa de ${post.autorNome} no Auê:`}
            />
          )}
        </footer>
      </div>
    </article>
  );
});
