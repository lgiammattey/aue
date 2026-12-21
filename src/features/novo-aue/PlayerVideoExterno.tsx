import { useState } from 'react';
import type { VideoEmbedInfo } from '../../nucleo/midia/embeds';

interface Props {
  readonly video: VideoEmbedInfo;
  readonly titulo: string;
  readonly classNameIframe?: string;
}

export function PlayerVideoExterno({ video, titulo, classNameIframe = 'post-video' }: Props) {
  const [ativo, setAtivo] = useState(false);

  if (video.tipo === 'youtube' && !ativo) {
    return (
      <div className="post-media-video post-media-video--thumb">
        <button
          type="button"
          className="post-video-thumb-btn"
          aria-label={`Reproduzir ${titulo}`}
          onClick={() => setAtivo(true)}
        >
          <img
            src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`}
            alt={titulo}
            className="post-video-thumb-img"
            loading="lazy"
          />
          <span className="post-video-play-badge" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="6 4 20 12 6 20 6 4" />
            </svg>
          </span>
        </button>
      </div>
    );
  }

  const src = video.tipo === 'youtube' && ativo
    ? `${video.embedUrl}${video.embedUrl.includes('?') ? '&' : '?'}autoplay=1`
    : video.embedUrl;

  return (
    <div className="post-media-video">
      <iframe
        className={classNameIframe}
        src={src}
        title={titulo}
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
      />
    </div>
  );
}
