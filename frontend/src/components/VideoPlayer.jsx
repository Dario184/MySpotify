import React, { useState, useEffect } from 'react';
import '../styles/VideoPlayer.css';

export default function VideoPlayer({ video, onClose, onDownload, onFavoriteChange }) {
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteId, setFavoriteId] = useState(null);
  const [downloading, setDownloading] = useState(false);
  const [format, setFormat] = useState('mp3');

  useEffect(() => {
    checkFavorite();
  }, [video.id]);

  const checkFavorite = async () => {
    try {
      const res = await fetch('/api/favorites');
      const favs = await res.json();
      const found = favs.find(f => f.video_id === video.id);
      setIsFavorite(!!found);
      setFavoriteId(found?.id || null);
    } catch (_) {}
  };

  const toggleFavorite = async () => {
    if (isFavorite && favoriteId) {
      await fetch(`/api/favorites/${favoriteId}`, { method: 'DELETE' });
      setIsFavorite(false);
      setFavoriteId(null);
    } else {
      const res = await fetch('/api/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoId: video.id,
          title: video.title,
          channel: video.channel,
          thumbnail: video.thumbnail,
          duration: video.duration,
          url: video.url
        })
      });
      const data = await res.json();
      setIsFavorite(true);
      setFavoriteId(data.id);
    }
    onFavoriteChange?.();
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const res = await fetch('/api/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoId: video.id,
          title: video.title,
          channel: video.channel,
          thumbnail: video.thumbnail,
          duration: video.duration,
          format
        })
      });
      const data = await res.json();
      if (data.id) onDownload?.({ ...data, title: video.title, format });
    } catch (err) {
      console.error('Download error:', err);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="player-wrap">
      <div className="player-header">
        <div className="player-info">
          <h2 className="player-title">{video.title}</h2>
          <p className="player-channel">{video.channel}</p>
        </div>
        <div className="player-actions">
          <button
            className={`action-btn favorite-btn ${isFavorite ? 'active' : ''}`}
            onClick={toggleFavorite}
            title={isFavorite ? 'Rimuovi dai preferiti' : 'Aggiungi ai preferiti'}
          >
            {isFavorite ? '♥' : '♡'}
          </button>

          <a
            className="action-btn yt-btn"
            href={`https://www.youtube.com/watch?v=${video.id}`}
            target="_blank"
            rel="noreferrer"
            title="Apri su YouTube"
          >
            ▶ YouTube
          </a>

          <div className="download-controls">
            <select
              className="format-select"
              value={format}
              onChange={e => setFormat(e.target.value)}
              disabled={downloading}
            >
              <option value="mp3">MP3 (audio)</option>
              <option value="mp4">MP4 (video)</option>
            </select>
            <button
              className={`action-btn download-btn ${downloading ? 'loading' : ''}`}
              onClick={handleDownload}
              disabled={downloading}
            >
              {downloading ? <span className="btn-spinner" /> : '⬇ Scarica'}
            </button>
          </div>

          <button className="close-btn" onClick={onClose} title="Chiudi">✕</button>
        </div>
      </div>

      <div className="player-embed">
        <iframe
          src={`https://www.youtube.com/embed/${video.id}?autoplay=1&rel=0`}
          title={video.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    </div>
  );
}
