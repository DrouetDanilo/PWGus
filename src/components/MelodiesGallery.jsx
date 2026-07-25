import React, { useState } from 'react';

function VideoCard({ video }) {
  const [playing, setPlaying] = useState(false);
  const videoId = video.id_video || video.id; // Soporta ambos esquemas
  
  const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
  const fallbackUrl = `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;

  return (
    <div className="video-card">
      {!playing ? (
        <div className="video-thumb" onClick={() => setPlaying(true)}>
          <img
            src={thumbnailUrl}
            alt={video.title}
            onError={(e) => { e.target.src = fallbackUrl; }}
          />
          <div className="video-play-overlay">
            <div className="video-play-btn">
              <svg viewBox="0 0 24 24" fill="white" width="36" height="36">
                <path d="M8 5v14l11-7z"/>
              </svg>
            </div>
          </div>
        </div>
      ) : (
        <div className="video-iframe-wrap">
          <iframe
            src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`}
            title={video.title}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}
      <div className="video-info">
        <div className="video-title">{video.title}</div>
        <div className="video-desc">{video.description}</div>
        {!playing && (
          <button className="video-watch-btn" onClick={() => setPlaying(true)}>
            ▶ Reproducir
          </button>
        )}
      </div>
    </div>
  );
}

export default function MelodiesGallery({ videos = [] }) {
  return (
    <div className="melodies-view visible" id="melodiesView">
      <h1 className="page-title" style={{ marginBottom: '10px' }}>
        Galería de Melodías
      </h1>
      <p className="melodies-subtitle">
        Escuchá las canciones disponibles en nuestras cajitas musicales 🎵
      </p>

      {videos.length === 0 ? (
        <div className="empty-msg">No hay melodías disponibles en este momento.</div>
      ) : (
        <div className="videos-grid">
          {videos.map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
        </div>
      )}

      <div className="channel-link-wrap">
        <a
          href="https://www.youtube.com/@bernardisdrouet6072/videos"
          target="_blank"
          rel="noopener noreferrer"
          className="channel-link"
        >
          Ver todos los videos en YouTube →
        </a>
      </div>
    </div>
  );
}
