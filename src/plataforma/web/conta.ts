import { configuracaoAusente, supabase, updateProfile } from '../../db/supabase';
import { registrarEventoGA4 } from './analyticsArenaV2';
import { limparDadosLocaisDaConta } from './perfil';
import {
  emailParece,
  handleValido,
  SENHA_MINIMA,
  type EstadoDaConta,
  type PedidoDeCadastro,
  type PortaDeConta,
  type ResultadoDaConta,
} from '../../portas/conta';

function traduzirErro(mensagem: string): ResultadoDaConta {
  const m = mensagem.toLowerCase();
  if (m.includes('already registered') || m.includes('already been registered') || m.includes('email_exists')) {
    return { ok: false, motivo: 'emailEmUso' };
  }
  if (m.includes('invalid login credentials')) return { ok: false, motivo: 'credenciaisInvalidas' };
  if (m.includes('password') && (m.includes('weak') || m.includes('at least') || m.includes('short'))) {
    return { ok: false, motivo: 'senhaFraca' };
  }
  return { ok: false, motivo: 'falhou', detalhe: mensagem };
}

function retornoDoX(): string {
  return `${window.location.origin}/perfil?via=x`;
}

function traduzirErroDoX(mensagem: string): ResultadoDaConta {
  const normalizada = mensagem.toLowerCase();
  if (
    normalizada.includes('already linked')
    || normalizada.includes('identity is already')
    || normalizada.includes('already associated')
  ) {
    return { ok: false, motivo: 'identidadeXEmUso' };
  }
  return { ok: false, motivo: 'falhou', detalhe: mensagem };
}

/** Adaptador web da porta de conta. */
export function criarContaWeb(): PortaDeConta {
  return {
    async estado(): Promise<EstadoDaConta> {
      if (configuracaoAusente) return { temSessao: false, anonima: false, podeParticiparSocialmente: false };
      const { data } = await supabase.auth.getSession();
      const usuario = data.session?.user;
      if (!usuario) return { temSessao: false, anonima: false, podeParticiparSocialmente: false };
      if (usuario.is_anonymous) {
        return { temSessao: true, anonima: true, podeParticiparSocialmente: false, perfilSocialPendente: false };
      }
      const { data: estadoSocial, error } = await supabase.rpc('meu_estado_social');
      if (error) {
        console.error('Falha ao ler o estado social da conta', error);
        return { temSessao: true, anonima: false, podeParticiparSocialmente: false, perfilSocialPendente: true, email: usuario.email || undefined };
      }
      const estado = (estadoSocial as Array<{ conta_promovida: boolean; perfil_social_concluido: boolean }> | null)?.[0];
      const concluido = Boolean(estado?.conta_promovida && estado.perfil_social_concluido);
      return {
        temSessao: true,
        anonima: false,
        podeParticiparSocialmente: concluido,
        perfilSocialPendente: Boolean(estado?.conta_promovida && !estado.perfil_social_concluido),
        email: usuario.email || undefined,
        id: usuario.id,
      };
    },

    async cadastrar(pedido: PedidoDeCadastro): Promise<ResultadoDaConta> {
      if (configuracaoAusente) return { ok: false, motivo: 'semServidor' };
      const email = pedido.email.trim();
      if (!emailParece(email)) return { ok: false, motivo: 'emailInvalido' };
      if (pedido.senha.length < SENHA_MINIMA) return { ok: false, motivo: 'senhaFraca' };
      const handle = pedido.handle?.trim().replace(/^@/, '').toLowerCase();
      if (handle && !handleValido(handle)) return { ok: false, motivo: 'handleInvalido' };

      try {
        const { data: sessao } = await supabase.auth.getSession();
        const atual = sessao.session?.user;

        // Sessão anônima: PROMOVE a mesma conta. O uid não muda, então os
        // arrotes, causos e comentários já feitos continuam seus.
        if (atual?.is_anonymous) {
          // O @ e o apelido primeiro: se o @ já é de outra pessoa, nada mudou
          // na conta e a tela pede outro.
          const { error: erroDoPerfil } = await supabase.rpc('preparar_promocao_social', {
            p_apelido: pedido.apelido.trim(),
            p_handle: handle ?? null,
          });
          if (erroDoPerfil) {
            if ((erroDoPerfil as { code?: string }).code === '23505') return { ok: false, motivo: 'handleEmUso' };
            return { ok: false, motivo: 'handleInvalido' };
          }
          const { error } = await supabase.auth.updateUser({
            email,
            password: pedido.senha,
            data: { apelido: pedido.apelido.trim() },
          });
          if (error) return traduzirErro(error.message);
          return { ok: true, aviso: 'confirmeNoEmail' };
        }

        const { data, error } = await supabase.auth.signUp({
          email,
          password: pedido.senha,
          options: { data: { apelido: pedido.apelido.trim() } },
        });
        if (error) return traduzirErro(error.message);
        if (data.user && data.session) {
          try {
            await updateProfile(data.user.id, { apelido: pedido.apelido.trim() });
          } catch {
            // segue; dá para acertar no perfil
          }
          const { error: erroDaPromocao } = await supabase.rpc('preparar_promocao_social', {
            p_apelido: pedido.apelido.trim(),
            p_handle: handle ?? null,
          });
          if (erroDaPromocao) {
            if ((erroDaPromocao as { code?: string }).code === '23505') return { ok: false, motivo: 'handleEmUso' };
            return { ok: false, motivo: 'handleInvalido' };
          }
          registrarEventoGA4('concluiu_cadastro', { metodo: 'email' });
          return { ok: true };
        }
        return { ok: true, aviso: 'confirmeNoEmail' };
      } catch (erro) {
        return { ok: false, motivo: 'falhou', detalhe: erro instanceof Error ? erro.message : String(erro) };
      }
    },

    async entrar(email: string, senha: string): Promise<ResultadoDaConta> {
      if (configuracaoAusente) return { ok: false, motivo: 'semServidor' };
      if (!emailParece(email)) return { ok: false, motivo: 'emailInvalido' };
      try {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: senha });
        if (error) return traduzirErro(error.message);
        registrarEventoGA4('concluiu_login', { metodo: 'email' });
        return { ok: true };
      } catch (erro) {
        return { ok: false, motivo: 'falhou', detalhe: erro instanceof Error ? erro.message : String(erro) };
      }
    },

    async entrarComX(): Promise<ResultadoDaConta> {
      if (configuracaoAusente) return { ok: false, motivo: 'semServidor' };
      try {
        const { error } = await supabase.auth.signInWithOAuth({
          provider: 'x',
          options: { redirectTo: retornoDoX() },
        });
        return error ? traduzirErroDoX(error.message) : { ok: true };
      } catch (erro) {
        return { ok: false, motivo: 'falhou', detalhe: erro instanceof Error ? erro.message : String(erro) };
      }
    },

    async entrarComGoogle(): Promise<ResultadoDaConta> {
      if (configuracaoAusente) return { ok: false, motivo: 'semServidor' };
      try {
        const { error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: { redirectTo: `${window.location.origin}/perfil` },
        });
        return error ? { ok: false, motivo: 'falhou', detalhe: error.message } : { ok: true };
      } catch (erro) {
        return { ok: false, motivo: 'falhou', detalhe: erro instanceof Error ? erro.message : String(erro) };
      }
    },

    async criarComX(): Promise<ResultadoDaConta> {
      if (configuracaoAusente) return { ok: false, motivo: 'semServidor' };
      try {
        const { data } = await supabase.auth.getSession();
        if (!data.session?.user?.is_anonymous) {
          return { ok: false, motivo: 'falhou', detalhe: 'A criação com X precisa de uma sessão anônima ativa.' };
        }
        const { error } = await supabase.auth.linkIdentity({
          provider: 'x',
          options: { redirectTo: retornoDoX() },
        });
        return error ? traduzirErroDoX(error.message) : { ok: true };
      } catch (erro) {
        return { ok: false, motivo: 'falhou', detalhe: erro instanceof Error ? erro.message : String(erro) };
      }
    },

    async enviarLinkDeRedefinicao(email: string): Promise<ResultadoDaConta> {
      if (configuracaoAusente) return { ok: false, motivo: 'semServidor' };
      if (!emailParece(email)) return { ok: false, motivo: 'emailInvalido' };
      try {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/redefinir-senha`,
        });
        // Não distingue e-mail que existe do que não existe: não vira consulta de cadastro.
        return error && !/not found/i.test(error.message) ? traduzirErro(error.message) : { ok: true };
      } catch (erro) {
        return { ok: false, motivo: 'falhou', detalhe: erro instanceof Error ? erro.message : String(erro) };
      }
    },

    async redefinirSenha(novaSenha: string): Promise<ResultadoDaConta> {
      if (configuracaoAusente) return { ok: false, motivo: 'semServidor' };
      if (novaSenha.length < SENHA_MINIMA) return { ok: false, motivo: 'senhaFraca' };
      try {
        const { error } = await supabase.auth.updateUser({ password: novaSenha });
        if (error) return traduzirErro(error.message);
        registrarEventoGA4('concluiu_login', { metodo: 'email' });
        return { ok: true };
      } catch (erro) {
        return { ok: false, motivo: 'falhou', detalhe: erro instanceof Error ? erro.message : String(erro) };
      }
    },

    async sair(): Promise<boolean> {
      if (configuracaoAusente) return true;
      const { error } = await supabase.auth.signOut();
      if (error) return false;
      limparDadosLocaisDaConta();
      registrarEventoGA4('saiu_conta');
      return true;
    },
  };
}
