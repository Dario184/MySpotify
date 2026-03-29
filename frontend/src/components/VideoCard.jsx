import React from 'react';
import '../styles/VideoCard.css';

export default function VideoCard({ video, selected, onClick }) {
  const initials = (video.channel || '?').slice(0, 2).toUpperCase();

  return (
    <div
      className={`video-card animate-in ${selected ? 'selected' : ''}`}
      onClick={onClick}
      title={video.title}
    >
      <div className="video-card-thumb">
        <img
          src={video.thumbnail}
          alt={video.title}
          loading="lazy"
          onError={e => {
            e.target.src = `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect fill="%230a0a0f" width="320" height="180"/><text x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-size="48" fill="%231a1a26">♪</text></svg>`;
          }}
        />
        {video.duration && (
          <span className="video-duration">{video.duration}</span>
        )}
        <div className="video-play-overlay">
          <div className="video-play-btn">▶</div>
        </div>
      </div>

      <div className="video-card-info">
        <div className="video-card-channel-avatar">{initials}</div>
        <div className="video-card-text">
          <p className="video-title">{video.title}</p>
          <p className="video-channel">{video.channel}</p>
          {(video.views || video.publishedAt) && (
            <div className="video-meta">
              {video.views && <span className="video-views">{formatViews(video.views)} views</span>}
              {video.views && video.publishedAt && <span className="video-meta-dot">•</span>}
              {video.publishedAt && <span className="video-date">{video.publishedAt}</span>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function formatViews(views) {
  if (typeof views !== 'number') return views;
  if (views >= 1_000_000) return `${(views / 1_000_000).toFixed(1)}M`;
  if (views >= 1_000)     return `${(views / 1_000).toFixed(0)}K`;
  return views.toString();
}
