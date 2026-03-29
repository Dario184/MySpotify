import React, { useState, useEffect, useCallback } from 'react';
import { useSocket } from '../hooks/useSocket.js';
import '../styles/Sidebar.css';

export default function Sidebar({ activeTab, refreshTrigger, onVideoSelect, onFavoriteChange, player }) {
  const [downloads, setDownloads] = useState([]);
  const [favorites, setFavorites] = useState([]);

  const fetchDownloads = useCallback(async () => {
    try {
      const res = await fetch('/api/download');
      setDownloads(await res.json());
    } catch (_) {}
  }, []);

  const fetchFavorites = useCallback(async () => {
    try {
      const res = await fetch('/api/favorites');
      setFavorites(await res.json());
    } catch (_) {}
  }, []);

  useEffect(() => {
    fetchDownloads();
    fetchFavorites();
  }, [refreshTrigger]);

  useSocket({
    'download:start':    () => fetchDownloads(),
    'download:progress': ({ id, progress }) =>
      setDownloads(prev => prev.map(d => d.id === id ? { ...d, progress, status: 'downloading' } : d)),
    'download:complete': ({ id }) => {
      setDownloads(prev => prev.map(d => d.id === id ? { ...d, progress: 100, status: 'completed' } : d));
    },
    'download:error':    ({ id, error }) =>
      setDownloads(prev => prev.map(d => d.id === id ? { ...d, status: 'error', error } : d)),
  });

  const removeFavorite = async (id) => {
    await fetch(`/api/favorites/${id}`, { method: 'DELETE' });
    setFavorites(prev => prev.filter(f => f.id !== id));
    onFavoriteChange?.();
  };

  const removeDownload = async (id) => {
    await fetch(`/api/download/${id}?deleteFile=true`, { method: 'DELETE' });
    setDownloads(prev => prev.filter(d => d.id !== id));
  };

  // Build playable queue from completed mp3/mp4 downloads
  const playableDownloads = downloads.filter(d => d.status === 'completed');

  const handlePlay = useCallback((d) => {
    player.play(
      { id: d.id, title: d.title, channel: d.channel, thumbnail: d.thumbnail, format: d.format },
      playableDownloads.map(p => ({ id: p.id, title: p.title, channel: p.channel, thumbnail: p.thumbnail, format: p.format }))
    );
  }, [playableDownloads, player]);

  return (
    <aside className="sidebar">
      {activeTab === 'downloads' && (
        <div className="sidebar-section">
          <div className="sidebar-section-header">
            <h3>Download</h3>
            <span className="count-badge">{downloads.length}</span>
          </div>
          {downloads.length === 0
            ? <p className="sidebar-empty">Nessun download ancora</p>
            : (
              <ul className="sidebar-list">
                {downloads.map(d => (
                  <DownloadItem
                    key={d.id}
                    item={d}
                    isPlaying={player.currentTrack?.id === d.id && player.isPlaying}
                    isCurrent={player.currentTrack?.id === d.id}
                    onPlay={() => handlePlay(d)}
                    onRemove={removeDownload}
                  />
                ))}
              </ul>
            )
          }
        </div>
      )}

      {activeTab === 'favorites' && (
        <div className="sidebar-section">
          <div className="sidebar-section-header">
            <h3>Preferiti</h3>
            <span className="count-badge">{favorites.length}</span>
          </div>
          {favorites.length === 0
            ? <p className="sidebar-empty">Nessun preferito ancora</p>
            : (
              <ul className="sidebar-list">
                {favorites.map(f => (
                  <FavoriteItem
                    key={f.id}
                    item={f}
                    onSelect={() => onVideoSelect({
                      id: f.video_id, title: f.title, channel: f.channel,
                      thumbnail: f.thumbnail, duration: f.duration, url: f.url
                    })}
                    onRemove={() => removeFavorite(f.id)}
                  />
                ))}
              </ul>
            )
          }
        </div>
      )}
    </aside>
  );
}

function DownloadItem({ item, isPlaying, isCurrent, onPlay, onRemove }) {
  const statusIcon = { pending: '⏳', downloading: '⬇', completed: '✅', error: '❌' }[item.status] || '?';
  const canPlay = item.status === 'completed';

  return (
    <li className={`sidebar-item download-item ${isCurrent ? 'playing' : ''}`}>
      <div className="item-main">
        <span className="item-status-icon">{statusIcon}</span>
        <div className="item-details">
          <p className="item-title" title={item.title}>{item.title}</p>
          <p className="item-meta">{item.format?.toUpperCase()} · {item.status}</p>
          {item.status === 'downloading' && (
            <div>
              <div className="progress-bar-wrap">
                <div className="progress-bar" style={{ width: `${item.progress || 0}%` }} />
              </div>
              <span className="progress-label">{item.progress || 0}%</span>
            </div>
          )}
          {item.status === 'error' && (
            <p className="item-error">Errore nel download</p>
          )}
        </div>
      </div>

      <div className="item-actions">
        {canPlay && (
          <button
            className={`icon-btn play`}
            onClick={onPlay}
            title={isPlaying ? 'In riproduzione' : 'Riproduci'}
          >
            {isPlaying ? (
              <div className="eq-bars">
                <div className="eq-bar" /><div className="eq-bar" /><div className="eq-bar" />
              </div>
            ) : '▶'}
          </button>
        )}
        {canPlay && (
          <a className="icon-btn" href={`/api/download/${item.id}/file`} download title="Scarica">💾</a>
        )}
        <button className="icon-btn danger" onClick={() => onRemove(item.id)} title="Rimuovi">🗑</button>
      </div>
    </li>
  );
}

function FavoriteItem({ item, onSelect, onRemove }) {
  return (
    <li className="sidebar-item favorite-item">
      <img
        className="item-thumb"
        src={item.thumbnail}
        alt={item.title}
        onError={e => { e.target.style.display = 'none'; }}
      />
      <div className="item-details" onClick={onSelect}>
        <p className="item-title" title={item.title}>{item.title}</p>
        <p className="item-meta">{item.channel}</p>
      </div>
      <button className="icon-btn danger" onClick={onRemove} title="Rimuovi">♥</button>
    </li>
  );
}
