import React, { useState, useCallback } from 'react';
import '../styles/MiniPlayer.css';

function fmt(sec) {
  if (!sec || isNaN(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function MiniPlayer({ player }) {
  const {
    currentTrack, queue, currentIndex,
    isPlaying, progress, duration, volume, loading,
    togglePlay, playNext, playPrev, seek, setVolume,
  } = player;

  const [queueOpen, setQueueOpen] = useState(false);
  const pct = duration ? (progress / duration) * 100 : 0;

  const handleSeek = useCallback((e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    seek(Math.max(0, Math.min(ratio * duration, duration)));
  }, [duration, seek]);

  const handleVolume = useCallback((e) => {
    setVolume(parseFloat(e.target.value));
  }, [setVolume]);

  if (!currentTrack) return null;

  return (
    <div className={`mini-player glass ${queueOpen ? 'queue-open' : ''}`}>

      {/* Queue panel (slides up) */}
      {queueOpen && (
        <div className="queue-panel">
          <div className="queue-header">
            <span className="queue-title">Prossimi in coda</span>
            <button className="queue-close" onClick={() => setQueueOpen(false)}>✕</button>
          </div>
          <ul className="queue-list">
            {queue.map((t, i) => (
              <li
                key={t.id}
                className={`queue-item ${i === currentIndex ? 'active' : ''}`}
                onClick={() => player.play(t, queue)}
              >
                {t.thumbnail && (
                  <img src={t.thumbnail} alt={t.title} className="queue-thumb" />
                )}
                <div className="queue-item-info">
                  <p className="queue-item-title">{t.title}</p>
                  <p className="queue-item-meta">{t.channel} · {t.format?.toUpperCase()}</p>
                </div>
                {i === currentIndex && isPlaying && (
                  <div className="eq-bars">
                    <div className="eq-bar" />
                    <div className="eq-bar" />
                    <div className="eq-bar" />
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Progress bar — full width at top */}
      <div className="player-progress" onClick={handleSeek} title="Seek">
        <div className="player-progress-fill" style={{ width: `${pct}%` }} />
        <div className="player-progress-thumb" style={{ left: `${pct}%` }} />
      </div>

      {/* Main row */}
      <div className="player-row">

        {/* Track info */}
        <div className="player-track">
          <div className="player-artwork">
            {currentTrack.thumbnail
              ? <img src={currentTrack.thumbnail} alt={currentTrack.title} />
              : <span className="player-artwork-placeholder">🎵</span>
            }
            {loading && <div className="artwork-loading" />}
          </div>
          <div className="player-track-info">
            <p className="player-track-title">{currentTrack.title}</p>
            <p className="player-track-channel">{currentTrack.channel}</p>
          </div>
        </div>

        {/* Controls */}
        <div className="player-controls">
          <button
            className="ctrl-btn"
            onClick={playPrev}
            disabled={currentIndex === 0}
            title="Precedente"
          >⏮</button>

          <button
            className={`ctrl-btn play-pause ${loading ? 'loading' : ''}`}
            onClick={togglePlay}
            title={isPlaying ? 'Pausa' : 'Riproduci'}
          >
            {loading ? <span className="btn-spinner" /> : isPlaying ? '⏸' : '▶'}
          </button>

          <button
            className="ctrl-btn"
            onClick={playNext}
            disabled={currentIndex >= queue.length - 1}
            title="Successivo"
          >⏭</button>
        </div>

        {/* Right: time + volume + queue */}
        <div className="player-right">
          <span className="player-time">
            {fmt(progress)} <span className="time-sep">/</span> {fmt(duration)}
          </span>

          <div className="volume-wrap">
            <span className="volume-icon">{volume === 0 ? '🔇' : volume < 0.5 ? '🔉' : '🔊'}</span>
            <input
              type="range"
              min={0} max={1} step={0.01}
              value={volume}
              onChange={handleVolume}
              className="volume-slider"
              title={`Volume: ${Math.round(volume * 100)}%`}
            />
          </div>

          <button
            className={`ctrl-btn queue-btn ${queueOpen ? 'active' : ''}`}
            onClick={() => setQueueOpen(o => !o)}
            title="Coda"
          >☰</button>

          {currentTrack.id && (
            <a
              className="ctrl-btn"
              href={`/api/download/${currentTrack.id}/file`}
              download
              title="Scarica file"
            >💾</a>
          )}
        </div>
      </div>
    </div>
  );
}
