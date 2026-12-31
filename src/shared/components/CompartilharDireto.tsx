import { useState } from 'react';
import './CompartilharDireto.css';

interface Props {
  readonly url: string;
  /** Frase que vai junto do link. */
  readonly texto: string;
  readonly idioma?: 'pt' | 'en';
}

/** Atalhos diretos de compartilhamento (SOL-0052): WhatsApp, Telegram e copiar. */
export function CompartilharDireto({ url, texto, idioma = 'pt' }: Props) {
  const [copiado, setCopiado] = useState(false);
  const emIngles = idioma === 'en';
  const temNativo = typeof navigator.share === 'function';

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      window.prompt(emIngles ? 'Copy the link:' : 'Copie o link:', url);
    }
  };

  const maisOpcoes = async () => {
    try {
      await navigator.share({ title: texto, url });
    } catch (erro) {
      if ((erro as { name?: string }).name !== 'AbortError') await copiar();
    }
  };

  return (
    <div className="compartilhar-direto" role="group" aria-label={emIngles ? 'Share options' : 'Opções de compartilhamento'}>
      <a href={`https://wa.me/?text=${encodeURIComponent(`${texto} ${url}`)}`} target="_blank" rel="noopener noreferrer">
        WhatsApp
      </a>
      <a
        href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(texto)}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        Telegram
      </a>
      <button type="button" onClick={() => void copiar()}>
        {copiado ? (emIngles ? 'Copied!' : 'Copiado!') : (emIngles ? 'Copy link' : 'Copiar link')}
      </button>
      {temNativo && (
        <button type="button" onClick={() => void maisOpcoes()}>
          {emIngles ? 'More' : 'Mais opções'}
        </button>
      )}
    </div>
  );
}
