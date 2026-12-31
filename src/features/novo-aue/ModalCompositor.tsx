/**
 * CANÔNICO ATIVO — Compositor de Novos Causos e Posts
 * Referência visual: desenho original
 * Mapeamento: docs/design/MAPA_DE_PAGINAS_E_FLUXOS.md
 * 
 * Permite digitação com o limite do destino, gravação de áudio em 1 clique
 * e anexo de imagens/links de vídeo. Não utilize o ComposerCauso legado.
 */
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import type { ControleDeDialogo } from '../../portas/controleDeDialogo';
import type { ComunidadeDoForum, GravacaoLivreDoForum } from '../../portas/forum';
import { LIMITE_TEXTO_TOPICO } from '../../nucleo/comunidade/limites';
import { detectarLinkDeVideo } from '../../nucleo/midia/embeds';
import { criarEnderecoLocal, soltarEnderecoLocal } from '../../plataforma/web/enderecoDeAudio';
import { PreviaDeVideoNoCompositor } from './PreviaDeVideoNoCompositor';
import { useCicloDeGravacaoLivre } from './useCicloDeGravacaoLivre';
import { aplicarTagNoCorpo, TAGS_DO_FEED, type TagDoFeed } from './tagsDoFeed';

export type AnexoRascunho =
  | { readonly tipo: 'imagem'; readonly arquivo: File }
  | { readonly tipo: 'audio'; readonly arquivo: Blob; readonly duracaoMs: number }
  | { readonly tipo: 'videoExterno'; readonly url: string };

export interface DesafioAlvoDoCompositor {
  readonly handle: string;
  readonly nome: string;
  readonly notaAlvo?: number;
}

interface Props {
  readonly aberto: boolean;
  readonly anexoInicial?: Extract<AnexoRascunho, { tipo: 'audio' }>;
  readonly controleDeDialogo?: ControleDeDialogo;
  readonly destino?: 'pessoal' | 'comunidade';
  readonly comunidades: readonly ComunidadeDoForum[];
  readonly comunidadePadraoSlug?: string;
  readonly autor?: { readonly nome: string; readonly avatarUrl?: string };
  readonly desafioAlvo?: DesafioAlvoDoCompositor | null;
  readonly aoFechar: () => void;
  readonly criarGravacao?: () => GravacaoLivreDoForum;
  readonly aoPublicar: (dados: {
    titulo?: string;
    corpo: string;
    comunidadeSlug?: string;
    anexo: AnexoRascunho | null;
  }) => Promise<boolean>;
}



export function ModalCompositor({
  aberto,
  anexoInicial,
  controleDeDialogo,
  destino = 'pessoal',
  comunidades,
  comunidadePadraoSlug,
  autor,
  desafioAlvo = null,
  aoFechar,
  criarGravacao,
  aoPublicar,
}: Props) {
  const LIMITE = destino === 'comunidade' ? LIMITE_TEXTO_TOPICO : 180;
  const [titulo, setTitulo] = useState('');
  const [corpo, setCorpo] = useState('');
  const [tagSelecionada, setTagSelecionada] = useState<TagDoFeed>('Arroto');
  const [comunidadeSlug, setComunidadeSlug] = useState(
    comunidadePadraoSlug ?? comunidades[0]?.slug ?? '',
  );
  const [anexo, setAnexo] = useState<AnexoRascunho | null>(anexoInicial ?? null);
  const [consentiuAudioDaArena, setConsentiuAudioDaArena] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [gravando, setGravando] = useState(false);
  const [segundosGravacao, setSegundosGravacao] = useState(0);
  const [enderecoDoAudio, setEnderecoDoAudio] = useState<string | null>(null);
  const [enderecoDaImagem, setEnderecoDaImagem] = useState<string | null>(null);
  const [tocandoAudio, setTocandoAudio] = useState(false);

  const timerGravacao = useRef<number | null>(null);
  const inputTextoRef = useRef<HTMLTextAreaElement>(null);
  const playerDeAudio = useRef<HTMLAudioElement>(null);
  const limparVisibilidadeDoCampo = useRef<(() => void) | null>(null);
  const cicloDaGravacao = useCicloDeGravacaoLivre(aberto);

  useEffect(() => {
    if (aberto && anexoInicial) setEnderecoDoAudio(criarEnderecoLocal(anexoInicial.arquivo));
  }, [aberto, anexoInicial]);

  useEffect(() => {
    if (comunidadePadraoSlug) setComunidadeSlug(comunidadePadraoSlug);
  }, [comunidadePadraoSlug]);

  useEffect(() => {
    if (!aberto || !desafioAlvo) return;
    const chamada = desafioAlvo.notaAlvo !== undefined
      ? `@${desafioAlvo.handle}, bate esse ${desafioAlvo.notaAlvo}/100 aí:`
      : `@${desafioAlvo.handle}, bora no X1:`;
    setCorpo(chamada);
  }, [aberto, desafioAlvo]);

  useEffect(() => () => {
    if (timerGravacao.current) window.clearInterval(timerGravacao.current);
  }, []);

  useEffect(() => {
    return () => {
      if (enderecoDoAudio) soltarEnderecoLocal(enderecoDoAudio);
    };
  }, [enderecoDoAudio]);

  useEffect(() => {
    return () => {
      if (enderecoDaImagem) soltarEnderecoLocal(enderecoDaImagem);
    };
  }, [enderecoDaImagem]);

  useEffect(() => {
    if (!aberto || !controleDeDialogo) return;
    return controleDeDialogo.bloquearRolagemDoDocumento();
  }, [aberto, controleDeDialogo]);

  useEffect(() => {
    if (!aberto || !controleDeDialogo) return;
    limparVisibilidadeDoCampo.current?.();
    limparVisibilidadeDoCampo.current = controleDeDialogo.manterCampoVisivelAoAbrirTeclado('compositor-campo');
    return () => {
      limparVisibilidadeDoCampo.current?.();
      limparVisibilidadeDoCampo.current = null;
    };
  }, [aberto, controleDeDialogo]);

  const manterCampoVisivel = () => {
    if (!controleDeDialogo) return;
    limparVisibilidadeDoCampo.current?.();
    limparVisibilidadeDoCampo.current = controleDeDialogo.manterCampoVisivelAoAbrirTeclado('compositor-campo');
  };

  const fecharComEsc = useRef<() => void>(() => {});
  useEffect(() => {
    if (!aberto) return;
    const aoTeclar = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape' && !evento.defaultPrevented) fecharComEsc.current();
    };
    document.addEventListener('keydown', aoTeclar);
    return () => document.removeEventListener('keydown', aoTeclar);
  }, [aberto]);

  if (!aberto) return null;

  const precisaConsentimento = Boolean(anexoInicial && anexo === anexoInicial);
  const videoNoTexto = detectarLinkDeVideo(corpo);
  const imagemSelecionada = anexo?.tipo === 'imagem';
  const comunidadeAtual = comunidades.find((comunidade) => comunidade.slug === comunidadeSlug);
  const contextoDaComunidade = destino === 'comunidade' && comunidadeSlug
    ? comunidadeAtual
      ? comunidadeAtual.nome
      : 'Comunidade selecionada'
    : null;

  const escolherImagem = (evento: ChangeEvent<HTMLInputElement>) => {
    if (cicloDaGravacao.bloqueiaTrocaDeMidia()) return;
    const arquivo = evento.target.files?.[0];
    if (!arquivo) return;
    if (videoNoTexto) {
      setErro('Remova o link de vídeo antes de anexar uma imagem.');
      evento.target.value = '';
      return;
    }
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(arquivo.type)) {
      setErro('Só imagem ou GIF entra aqui.');
      return;
    }
    setEnderecoDaImagem(criarEnderecoLocal(arquivo));
    setAnexo({ tipo: 'imagem', arquivo });
    setErro(null);
  };

  const descartarImagem = () => {
    setEnderecoDaImagem(null);
    setAnexo(null);
  };

  const alternarGravacao = async () => {
    if (gravando) {
      cicloDaGravacao.parar();
      return;
    }

    if (!criarGravacao) {
      setErro('Gravação de áudio indisponível agora.');
      return;
    }

    const nova = criarGravacao();
    const geracao = cicloDaGravacao.iniciar(nova);
    if (geracao === null) return;
    const inicio = await nova.iniciar();
    if (!cicloDaGravacao.aindaAtual(geracao)) return;

    if (!inicio.ok) {
      cicloDaGravacao.falhou(geracao);
      setErro(
        inicio.motivo === 'negado'
          ? 'Libere o microfone para gravar áudio.'
          : inicio.motivo === 'inseguro'
            ? 'Para gravar áudio, abra o Auê em localhost ou HTTPS.'
          : 'Não deu para iniciar a gravação.',
      );
      return;
    }

    if (!cicloDaGravacao.marcouInicio(geracao)) return;
    setGravando(true);
    setSegundosGravacao(0);
    timerGravacao.current = window.setInterval(() => {
      setSegundosGravacao((ant) => ant + 1);
    }, 1000);

    const fim = await inicio.conclusao;
    if (!cicloDaGravacao.aindaAtual(geracao)) return;
    setGravando(false);
    if (timerGravacao.current) {
      window.clearInterval(timerGravacao.current);
      timerGravacao.current = null;
    }

    if (!fim.ok) {
      cicloDaGravacao.falhou(geracao);
      if (fim.motivo !== 'cancelado') setErro('A gravação não deu certo. Tenta de novo.');
      return;
    }

    if (!cicloDaGravacao.audioPronto(geracao)) return;
    setEnderecoDoAudio(criarEnderecoLocal(fim.audio.dados));
    setAnexo({
      tipo: 'audio',
      arquivo: fim.audio.dados,
      duracaoMs: fim.audio.duracaoMs,
    });
    setErro(null);
  };

  const descartarAudio = () => {
    cicloDaGravacao.descartar();
    setEnderecoDoAudio(null);
    setTocandoAudio(false);
    setAnexo(null);
  };

  const alternarPlayerDeAudio = async () => {
    const player = playerDeAudio.current;
    if (!player) return;

    if (!player.paused) {
      player.pause();
      return;
    }

    try {
      await player.play();
      setTocandoAudio(true);
    } catch {
      setErro('Não deu para tocar esse áudio agora.');
    }
  };

  const enviar = async (evento: FormEvent) => {
    evento.preventDefault();
    if (enviando || (precisaConsentimento && !consentiuAudioDaArena)) return;
    if (cicloDaGravacao.bloqueiaEnvio()) {
      setErro('Termine, tente de novo ou descarte a gravação antes de publicar.');
      return;
    }

    if (destino === 'comunidade' && (!comunidadeSlug || !titulo.trim() || !corpo.trim())) {
      setErro(!titulo.trim() ? 'Dê um assunto ao tópico.' : 'Escreva a mensagem do tópico.');
      return;
    }

    if (destino !== 'comunidade' && !corpo.trim() && !anexo) return;
    setEnviando(true);
    setErro(null);

    try {
      const textoLimpo = corpo.trim();
      const mencaoExata = desafioAlvo
        ? new RegExp(`(^|[^a-z0-9_])@${desafioAlvo.handle}(?![a-z0-9_])`, 'i').test(textoLimpo)
        : true;
      const corpoComMencao = desafioAlvo && !mencaoExata
        ? `@${desafioAlvo.handle}${textoLimpo ? ` ${textoLimpo}` : ''}`
        : textoLimpo;
      const corpoFinal = destino === 'pessoal'
        ? aplicarTagNoCorpo(corpoComMencao, tagSelecionada)
        : corpoComMencao;
      const publicado = await aoPublicar({
        ...(destino === 'comunidade' ? { titulo: titulo.trim() } : {}),
        corpo: corpoFinal,
        ...(destino === 'comunidade' ? { comunidadeSlug } : {}),
        anexo,
      });
      if (!publicado) return;
      setTitulo('');
      setCorpo('');
      if (anexo?.tipo === 'audio') descartarAudio();
      else if (anexo?.tipo === 'imagem') descartarImagem();
      else setAnexo(null);
      aoFechar();
    } finally {
      setEnviando(false);
    }
  };

  const inicialDoAutor = (autor?.nome || 'Você').charAt(0).toUpperCase();
  const fechar = () => {
    cicloDaGravacao.descartar();
    if (timerGravacao.current) window.clearInterval(timerGravacao.current);
    setGravando(false);
    aoFechar();
  };
  // Esc não interrompe envio nem joga fora uma gravação em andamento.
  fecharComEsc.current = () => { if (!enviando && !gravando) fechar(); };

  return (
    <div
      className="modal-comentarios-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialogComposerTitle"
      onClick={(e) => !enviando && e.target === e.currentTarget && fechar()}
    >
      <div className="modal-comentarios-sheet composer-sheet" style={{ maxWidth: 600 }}>
        <header className="comments-sheet-header">
          <div className="comments-sheet-title-wrap">
            <h2 id="dialogComposerTitle" className="comments-sheet-title">
              {desafioAlvo ? `Desafiar @${desafioAlvo.handle}` : destino === 'pessoal' ? 'Novo post' : 'Novo tópico'}
            </h2>
          </div>
          <button
            type="button"
            className="comments-sheet-close"
            onClick={fechar}
            aria-label="Fechar modal"
            disabled={enviando}
          >
            ✕
          </button>
        </header>

        <form onSubmit={enviar} className="composer-clean-form">
          {destino === 'pessoal' && (
            <div className="composer-tag-row" role="group" aria-label="Categoria do post">
              {TAGS_DO_FEED.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={`composer-tag-pill${tagSelecionada === tag ? ' is-active' : ''}`}
                  aria-pressed={tagSelecionada === tag}
                  onClick={() => setTagSelecionada(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
          )}
          {desafioAlvo && (
            <div className="composer-attachment-pill" role="note">
              <span>⚔️ X1 contra <strong>@{desafioAlvo.handle}</strong></span>
              <a
                className="action-pill-btn"
                href={`/arena?desafiar=${encodeURIComponent(desafioAlvo.handle)}`}
              >
                Arena X1 ↗
              </a>
            </div>
          )}
          {destino === 'comunidade' && (
            <label className="composer-topic-title">
              <span>Assunto</span>
              <input
                value={titulo}
                onChange={(e) => { setTitulo(e.target.value); setErro(null); }}
                maxLength={120}
                placeholder="Qual é a resenha?"
                aria-label="Título do tópico"
                disabled={enviando || gravando}
                required
              />
            </label>
          )}
          <div className="composer-message-row">
            <span className="composer-author-avatar" aria-hidden="true">
              {autor?.avatarUrl ? <img src={autor.avatarUrl} alt="" /> : inicialDoAutor}
            </span>
            <textarea
              ref={inputTextoRef}
              id="compositor-campo"
              maxLength={LIMITE}
              rows={4}
              placeholder={destino === 'pessoal' ? 'O que tá pegando?' : 'Conta a resenha…'}
              value={corpo}
              onChange={(e) => {
                const proximoCorpo = e.target.value;
                if (imagemSelecionada && detectarLinkDeVideo(proximoCorpo)) {
                  setErro('Remova a imagem antes de anexar um link de vídeo.');
                  return;
                }
                setCorpo(proximoCorpo);
                setErro(null);
              }}
              onFocus={manterCampoVisivel}
              aria-label={destino === 'pessoal' ? 'Texto da publicação' : 'Mensagem do tópico'}
              disabled={enviando || gravando}
            />
          </div>

          {!anexo && <PreviaDeVideoNoCompositor texto={corpo} />}

          {anexo?.tipo === 'imagem' && enderecoDaImagem && (
            <figure className="composer-image-preview">
              <img src={enderecoDaImagem} alt="Prévia da imagem selecionada" />
              <figcaption>
                <span>Imagem pronta para publicar</span>
                <button
                  type="button"
                  className="composer-image-discard"
                  onClick={descartarImagem}
                  disabled={enviando}
                  aria-label="Remover imagem selecionada"
                >
                  Remover
                </button>
              </figcaption>
            </figure>
          )}

          {gravando && (
            <div className="composer-audio-strip composer-audio-strip--recording" role="status">
              <span className="composer-recording-dot" aria-hidden="true" />
              <span className="composer-audio-state">Gravando</span>
              <div className="composer-audio-wave" aria-hidden="true">
                {Array.from({ length: 14 }, (_, indice) => <i key={indice} />)}
              </div>
              <time className="composer-audio-time">
                0:{String(segundosGravacao).padStart(2, '0')}
              </time>
              <button
                type="button"
                className="composer-stop-recording"
                onClick={() => void alternarGravacao()}
                aria-label="Parar e revisar gravação"
              >
                Parar
              </button>
            </div>
          )}

          {cicloDaGravacao.estado === 'iniciando' && (
            <div className="composer-audio-strip composer-audio-strip--preparando" role="status"><span className="composer-audio-state">Preparando microfone…</span></div>
          )}

          {anexo?.tipo === 'audio' && enderecoDoAudio && (
            <div className="composer-audio-strip composer-audio-strip--preview">
              <audio
                ref={playerDeAudio}
                src={enderecoDoAudio}
                onPlay={() => setTocandoAudio(true)}
                onPause={() => setTocandoAudio(false)}
                onEnded={() => setTocandoAudio(false)}
              />
              <button
                type="button"
                className="composer-audio-play"
                onClick={() => void alternarPlayerDeAudio()}
                aria-label={tocandoAudio ? 'Pausar áudio gravado' : 'Ouvir áudio gravado'}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  {tocandoAudio
                    ? <path d="M7 5h3v14H7zm7 0h3v14h-3z" />
                    : <path d="M8 5v14l11-7z" />}
                </svg>
              </button>
              <div className={`composer-audio-wave ${tocandoAudio ? 'is-playing' : ''}`} aria-hidden="true">
                {Array.from({ length: 14 }, (_, indice) => <i key={indice} />)}
              </div>
              <time className="composer-audio-time">
                {formatarDuracao(anexo.duracaoMs)}
              </time>
              <button
                type="button"
                className="composer-audio-discard"
                onClick={descartarAudio}
                disabled={enviando}
                aria-label="Descartar áudio gravado"
                title="Descartar áudio"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 6h18" />
                  <path d="M8 6V4h8v2" />
                  <path d="M19 6l-1 14H6L5 6" />
                  <path d="M10 11v5M14 11v5" />
                </svg>
              </button>
            </div>
          )}

          {cicloDaGravacao.estado === 'falhou' && (
            <div className="composer-audio-strip" role="status">
              <span className="composer-audio-state">Gravação não concluída.</span>
              <button type="button" className="composer-audio-discard" onClick={descartarAudio}>Descartar gravação</button>
            </div>
          )}

          {anexo?.tipo === 'videoExterno' && (
            <div className="composer-attachment-pill">
              <span>🎥 Vídeo externo anexado</span>
              <button
                type="button"
                className="attachment-remove-btn"
                onClick={() => setAnexo(null)}
                disabled={enviando || gravando}
                aria-label="Remover anexo"
              >
                ✕
              </button>
            </div>
          )}

          {precisaConsentimento && (
            <label className="compositor-consentimento">
              <input type="checkbox" checked={consentiuAudioDaArena} disabled={enviando} onChange={(evento) => setConsentiuAudioDaArena(evento.target.checked)} />
              <span>Autorizo publicar esta gravação na Resenha e no meu perfil. Outras pessoas poderão ouvir e compartilhar.</span>
            </label>
          )}

          {erro && (
            <p className="comments-composer-error" role="alert">
              {erro}
            </p>
          )}

          <footer className="comments-composer-footer" style={{ marginTop: '12px' }}>
            <div className="comments-tools-icons">
              {/* Microfone (1 clique) */}
              <button
                type="button"
                className={`composer-tool-btn ${gravando ? 'is-recording' : ''}`}
                onClick={() => void alternarGravacao()}
                disabled={enviando || cicloDaGravacao.estado === 'iniciando' || cicloDaGravacao.estado === 'finalizando' || (!gravando && Boolean(anexo))}
                title="Gravar áudio"
                aria-label="Gravar áudio"
              >
                <svg
                  width="19"
                  height="19"
                  viewBox="0 0 24 24"
                  fill={gravando ? '#ff3d5a' : 'none'}
                  stroke={gravando ? '#ff3d5a' : 'currentColor'}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z" />
                  <path d="M19 10v2a7 7 0 01-14 0v-2" />
                  <line x1="12" y1="19" x2="12" y2="23" />
                  <line x1="8" y1="23" x2="16" y2="23" />
                </svg>
              </button>

              {/* Imagem */}
              <label
                className={`composer-tool-btn ${videoNoTexto ? 'is-disabled' : ''}`}
                title="Adicionar imagem"
                aria-label="Adicionar imagem"
                aria-disabled={Boolean(videoNoTexto)}
              >
                <svg
                  width="19"
                  height="19"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={escolherImagem}
                  disabled={enviando || gravando || cicloDaGravacao.bloqueiaTrocaDeMidia() || Boolean(anexo) || Boolean(videoNoTexto)}
                  style={{ display: 'none' }}
                />
              </label>

              {/* Link Vídeo */}
              <button
                type="button"
                className="composer-tool-btn"
                onClick={() => inputTextoRef.current?.focus()}
                disabled={enviando || gravando || cicloDaGravacao.bloqueiaTrocaDeMidia() || imagemSelecionada}
                title="Cole um link do YouTube ou TikTok no texto"
                aria-label="Colar link de vídeo no texto"
              >
                <svg
                  width="19"
                  height="19"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polygon points="23 7 16 12 23 17 23 7" />
                  <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
                </svg>
              </button>

              <span className="comments-char-count">
                {corpo.length}/{LIMITE}
              </span>
            </div>

            {contextoDaComunidade && (
              <span className="composer-community-context" title={contextoDaComunidade}>
                {contextoDaComunidade}
              </span>
            )}

            <div className="composer-actions-group">
              <button
                type="button"
                className="action-pill-btn"
                onClick={fechar}
                disabled={enviando}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="comments-submit-btn"
                disabled={enviando || gravando || cicloDaGravacao.bloqueiaEnvio() || (precisaConsentimento && !consentiuAudioDaArena) || (!corpo.trim() && !anexo)}
              >
                {enviando ? 'Publicando…' : 'Publicar'}
              </button>
            </div>
          </footer>
        </form>
      </div>
    </div>
  );
}

function formatarDuracao(duracaoMs: number): string {
  const segundos = Math.ceil(duracaoMs / 1000);
  return `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, '0')}`;
}
