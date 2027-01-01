import type { EventoArenaV2, TelemetriaArenaV2 } from '../../portas/telemetriaArenaV2';
import type { PaginaMonitorada } from '../../nucleo/telemetria/paginas';
import type { EventoDeTelemetria } from '../../portas/telemetria';
import { supabase } from '../../db/supabase';
import { telemetriaBloqueada } from './exclusaoTelemetria';
import { URL_CANONICA_DA_HOME } from '../../shared/enderecoPublico';

const ID_MEDICAO = 'G-43GWYNCCMD';
const LOCAL_CANONICO = URL_CANONICA_DA_HOME;
const CHAVE_VISITAS = 'aue.ga4.visitas.v1';

/** O domínio novo e o antigo servem o mesmo site. A medição vale nos dois. */
const HOSTS_COM_MEDICAO: ReadonlySet<string> = new Set(['arrotaaue.com.br', 'aue.web.app']);

const EVENTOS: readonly EventoArenaV2[] = [
  'abriu_arena_v2',
  'iniciou_gravacao',
  'concluiu_gravacao',
  'falhou_gravacao',
  'laudo_disponivel',
  'laudo_indisponivel',
  'abriu_compartilhamento_audio',
  'solicitou_download_audio',
  'confirmou_maioridade',
  'ouviu_arroto',
  'clicou_anuncio',
];

const CATEGORIAS: readonly PaginaMonitorada[] = [
  'feed', 'comunidades', 'comunidade', 'topico', 'explorar', 'arena', 'perfil', 'entrada', 'publica',
];

const PARAMETROS_PERMITIDOS_NA_URL = new Set([
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term',
  'src', 'campaign', 'content', 'ref', 'modo', 'lang',
]);

export type EventoFunilGA4 =
  | 'inicio_sessao'
  | 'abriu_login'
  | 'concluiu_login'
  | 'concluiu_cadastro'
  | 'saiu_conta'
  | 'rolou_feed'
  | 'abriu_post'
  | 'abriu_perfil'
  | 'abriu_compositor'
  | 'publicou_post'
  | 'respondeu_post'
  | 'reagiu_post'
  | 'compartilhou_post'
  | 'compartilhou_whatsapp'
  | 'clicou_desafiar'
  | 'seguiu_perfil'
  | 'encerrou_sessao';

type PerfilDeSessao = 'so_olhou' | 'interagiu' | 'jogou' | 'postou';
type JanelaAnalytics = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  [key: `ga-disable-${string}`]: boolean | undefined;
};

let configurada = false;
let sessaoIniciada = false;
let inicioDaSessaoMs = 0;
let paginasVistasNaSessao = 0;
let perfilAtualDaSessao: PerfilDeSessao = 'so_olhou';
let usuarioAtualRegistrado = false;
let sessaoAuthObservada = false;

function segura(): boolean {
  return (
    typeof window !== 'undefined'
    && HOSTS_COM_MEDICAO.has(window.location.hostname)
    && !telemetriaBloqueada()
  );
}

/** Mascara códigos de convite/duelo e remove tokens de hash antes de enviar ao GA4. */
export function sanitizarCaminhoParaGA4(pathname: string): string {
  return pathname
    .replace(/^\/(x1|d|b)\/[^/]+/i, '/$1/[codigo]')
    .replace(/^\/(resenha|historia|conto|post)\/[^/]+/i, '/$1/[id]');
}

function construirUrlParaGA4(): string {
  if (typeof window === 'undefined') return LOCAL_CANONICO;
  const base = window.location.origin || LOCAL_CANONICO.replace(/\/$/, '');
  const caminho = sanitizarCaminhoParaGA4(window.location.pathname || '/');
  const entrada = new URLSearchParams(window.location.search);
  const saida = new URLSearchParams();

  // Mapeia ?src= e ?campaign= internos para utm_* se não vierem explícitos, mantendo atribuição no GA4.
  const srcInterno = entrada.get('src');
  const campInterna = entrada.get('campaign');
  if (srcInterno && !entrada.has('utm_source')) saida.set('utm_source', srcInterno);
  if (campInterna && !entrada.has('utm_campaign')) saida.set('utm_campaign', campInterna);

  for (const [chave, valor] of entrada.entries()) {
    if (PARAMETROS_PERMITIDOS_NA_URL.has(chave) && valor.trim()) {
      saida.set(chave, valor.trim().slice(0, 120));
    }
  }
  const qs = saida.toString();
  return `${base}${caminho}${qs ? `?${qs}` : ''}`;
}

function referenciadorExterno(): string {
  if (typeof document === 'undefined' || !document.referrer) return '';
  try {
    const refUrl = new URL(document.referrer);
    if (HOSTS_COM_MEDICAO.has(refUrl.hostname)) return '';
    return `${refUrl.origin}${refUrl.pathname}`.slice(0, 240);
  } catch {
    return '';
  }
}

function lerHistoricoDeVisitas(): { retornando: boolean; visitasTotais: number } {
  if (typeof window === 'undefined') return { retornando: false, visitasTotais: 1 };
  try {
    const bruto = window.localStorage.getItem(CHAVE_VISITAS);
    const atual = bruto ? JSON.parse(bruto) as { visitas?: number; ultima?: number } : {};
    const agora = Date.now();
    const ultima = typeof atual.ultima === 'number' ? atual.ultima : 0;
    const visitasAnteriores = typeof atual.visitas === 'number' ? atual.visitas : 0;
    const novaVisita = agora - ultima > 30 * 60 * 1000;
    const visitasTotais = novaVisita ? visitasAnteriores + 1 : Math.max(1, visitasAnteriores);
    window.localStorage.setItem(CHAVE_VISITAS, JSON.stringify({ visitas: visitasTotais, ultima: agora }));
    return { retornando: visitasTotais > 1, visitasTotais };
  } catch {
    return { retornando: false, visitasTotais: 1 };
  }
}

function pronta(): JanelaAnalytics | null {
  if (typeof window === 'undefined' || typeof document === 'undefined') return null;
  const w = window as unknown as JanelaAnalytics;
  if (!segura()) {
    w[`ga-disable-${ID_MEDICAO}`] = true;
    return null;
  }
  w[`ga-disable-${ID_MEDICAO}`] = false;
  if (!configurada) {
    try {
      const { retornando, visitasTotais } = lerHistoricoDeVisitas();
      w.dataLayer = w.dataLayer ?? [];
      w.gtag = function (..._args: unknown[]) { w.dataLayer?.push(arguments); };
      w.gtag('js', new Date());
      w.gtag('config', ID_MEDICAO, {
        send_page_view: false,
        page_location: construirUrlParaGA4(),
        page_referrer: referenciadorExterno(),
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      });
      w.gtag('set', 'user_properties', {
        usuario_retornando: retornando ? 'sim' : 'nao',
        visitas_totais: visitasTotais,
        tipo_usuario: usuarioAtualRegistrado ? 'registrado' : 'visitante',
      });
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${ID_MEDICAO}`;
      document.head.appendChild(script);
      configurada = true;
      inicioDaSessaoMs = Date.now();
    } catch {
      return null;
    }
  }
  return w;
}

function promoverPerfilSessao(novo: PerfilDeSessao): void {
  const ordem: Record<PerfilDeSessao, number> = { so_olhou: 0, interagiu: 1, jogou: 2, postou: 3 };
  if (ordem[novo] > ordem[perfilAtualDaSessao]) perfilAtualDaSessao = novo;
}

function enviarEvento(nome: string, params: Record<string, string | number | boolean | undefined> = {}): void {
  try {
    const w = pronta();
    if (!w?.gtag) return;
    w.gtag('event', nome, {
      send_to: ID_MEDICAO,
      page_location: construirUrlParaGA4(),
      tipo_usuario: usuarioAtualRegistrado ? 'registrado' : 'visitante',
      ...params,
    });
  } catch {
    /* Telemetria nunca interrompe o app. */
  }
}

export function identificarUsuarioGA4(usuario: { readonly id: string | null; readonly registrado: boolean }): void {
  usuarioAtualRegistrado = usuario.registrado;
  try {
    const w = pronta();
    if (!w?.gtag) return;
    w.gtag('set', { user_id: usuario.registrado && usuario.id ? usuario.id : undefined });
    w.gtag('set', 'user_properties', {
      tipo_usuario: usuario.registrado ? 'registrado' : 'visitante',
    });
  } catch {
    /* Best-effort. */
  }
}

export function iniciarSessaoGA4(): () => void {
  if (typeof window === 'undefined' || !segura()) return () => {};
  const w = pronta();
  if (!w) return () => {};

  if (!sessaoIniciada) {
    sessaoIniciada = true;
    const { retornando, visitasTotais } = lerHistoricoDeVisitas();
    const params = new URLSearchParams(window.location.search);
    enviarEvento('inicio_sessao', {
      origem: params.get('utm_source') ?? params.get('src') ?? 'direct',
      meio: params.get('utm_medium') ?? '',
      campanha: params.get('utm_campaign') ?? params.get('campaign') ?? '',
      referenciador: referenciadorExterno() || 'direto',
      usuario_retornando: retornando ? 'sim' : 'nao',
      visitas_totais: visitasTotais,
      rota_entrada: sanitizarCaminhoParaGA4(window.location.pathname || '/'),
    });
  }

  let desinscreverAuth = () => {};
  if (!sessaoAuthObservada) {
    sessaoAuthObservada = true;
    void supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user;
      if (u) identificarUsuarioGA4({ id: u.id, registrado: !u.is_anonymous });
    }).catch(() => {});
    const { data } = supabase.auth.onAuthStateChange((_evento, sessao) => {
      const u = sessao?.user;
      identificarUsuarioGA4({ id: u?.id ?? null, registrado: Boolean(u && !u.is_anonymous) });
    });
    desinscreverAuth = () => data.subscription.unsubscribe();
  }

  const aoSair = () => {
    const duracaoS = inicioDaSessaoMs > 0 ? Math.max(0, Math.round((Date.now() - inicioDaSessaoMs) / 1000)) : 0;
    enviarEvento('encerrou_sessao', {
      tempo_sessao_s: duracaoS,
      paginas_vistas: paginasVistasNaSessao,
      perfil_sessao: perfilAtualDaSessao,
      transport_type: 'beacon',
    });
  };

  window.addEventListener('pagehide', aoSair);
  return () => {
    window.removeEventListener('pagehide', aoSair);
    desinscreverAuth();
  };
}

export function registrarEventoGA4(
  evento: EventoFunilGA4,
  parametros: Record<string, string | number | boolean | undefined> = {},
): void {
  if (evento === 'publicou_post' || evento === 'respondeu_post') promoverPerfilSessao('postou');
  else if (evento === 'reagiu_post' || evento === 'compartilhou_post' || evento === 'compartilhou_whatsapp' || evento === 'clicou_desafiar' || evento === 'seguiu_perfil') promoverPerfilSessao('interagiu');
  enviarEvento(evento, parametros);
}

export function criarAnalyticsArenaV2(idioma: 'pt' | 'en'): TelemetriaArenaV2 {
  const extra = idioma === 'en' ? { idioma } : {};
  return {
    registrar(evento) {
      if (!EVENTOS.includes(evento)) return;
      if (evento === 'iniciou_gravacao' || evento === 'concluiu_gravacao' || evento === 'laudo_disponivel') {
        promoverPerfilSessao('jogou');
      } else if (evento === 'ouviu_arroto') {
        promoverPerfilSessao('interagiu');
      }
      enviarEvento(evento, extra);
    },
  };
}

export const analyticsArenaV2: TelemetriaArenaV2 = criarAnalyticsArenaV2('pt');
export const analyticsArenaV2Em: TelemetriaArenaV2 = criarAnalyticsArenaV2('en');

const EVENTOS_DE_FUNIL: readonly EventoDeTelemetria[] = [
  'abriu_arena', 'iniciou_arroto', 'recebeu_nota', 'tentou_novamente', 'compartilhou',
  'criou_x1', 'abriu_x1', 'respondeu_x1', 'pediu_revanche', 'concluiu_roda',
];

export function registrarEventoDeFunilNoAnalytics(evento: EventoDeTelemetria): void {
  if (!EVENTOS_DE_FUNIL.includes(evento)) return;
  if (evento === 'iniciou_arroto' || evento === 'recebeu_nota' || evento === 'criou_x1' || evento === 'respondeu_x1') {
    promoverPerfilSessao('jogou');
  }
  enviarEvento(evento);
}

/** Registra page_view em todas as rotas do Auê, mantendo sanitização de tokens. */
export function registrarPaginaAnalytics(pagina: PaginaMonitorada | null): void {
  try {
    if (!segura()) { pronta(); return; }
    paginasVistasNaSessao += 1;
    const categoria = pagina && CATEGORIAS.includes(pagina) ? pagina : 'publica';
    enviarEvento('page_view', {
      pagina: categoria,
      rota: sanitizarCaminhoParaGA4(window.location.pathname || '/'),
    });
  } catch {
    /* A navegação não depende da telemetria. */
  }
}
