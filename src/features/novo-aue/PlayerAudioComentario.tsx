import { useEffect, useRef, useState } from 'react';
import { PlayerDoArroto } from './PlayerDoArroto';

interface Props {
  readonly url: string;
  readonly duracaoMs?: number | null;
}

export function PlayerAudioComentario({ url, duracaoMs }: Props) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [tocando, setTocando] = useState(false);
  const [tempoAtual, setTempoAtual] = useState(0);
  const [duracao, setDuracao] = useState<number | null>(
    duracaoMs && Number.isFinite(duracaoMs) && duracaoMs > 0 ? duracaoMs / 1000 : null,
  );

  useEffect(() => {
    const el = new Audio(url);
    el.preload = 'metadata';
    audioRef.current = el;

    const onLoaded = () => {
      if (Number.isFinite(el.duration) && el.duration > 0) setDuracao(el.duration);
    };
    const onTime = () => setTempoAtual(el.currentTime);
    const onEnded = () => {
      setTocando(false);
      setTempoAtual(0);
    };
    const onPause = () => setTocando(false);

    el.addEventListener('loadedmetadata', onLoaded);
    el.addEventListener('timeupdate', onTime);
    el.addEventListener('ended', onEnded);
    el.addEventListener('pause', onPause);

    return () => {
      el.pause();
      el.removeEventListener('loadedmetadata', onLoaded);
      el.removeEventListener('timeupdate', onTime);
      el.removeEventListener('ended', onEnded);
      el.removeEventListener('pause', onPause);
      audioRef.current = null;
    };
  }, [url]);

  const alternar = () => {
    const el = audioRef.current;
    if (!el) return;
    if (!el.paused) {
      el.pause();
      setTocando(false);
      return;
    }
    void el.play().then(() => setTocando(true)).catch(() => setTocando(false));
  };

  return (
    <PlayerDoArroto
      tocando={tocando}
      tempoAtualSegundos={tempoAtual}
      duracaoSegundos={duracao}
      aoAlternar={alternar}
    />
  );
}
