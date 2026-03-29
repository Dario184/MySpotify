import React from 'react';
import VideoCard from './VideoCard.jsx';
import '../styles/VideoGrid.css';

export default function VideoGrid({ videos, query, selectedId, onSelect }) {
  return (
    <div className="video-grid-wrap">
      <div className="results-header">
        <h2 className="results-title">
          Risultati per <span className="query-highlight">"{query}"</span>
        </h2>
        <span className="results-count">{videos.length} video</span>
      </div>
      <div className="video-grid">
        {videos.map(video => (
          <VideoCard
            key={video.id}
            video={video}
            selected={video.id === selectedId}
            onClick={() => onSelect(video)}
          />
        ))}
      </div>
    </div>
  );
}
