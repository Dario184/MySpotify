import React, { useState, useCallback } from 'react';
import SearchBar from './components/SearchBar.jsx';
import VideoGrid from './components/VideoGrid.jsx';
import VideoPlayer from './components/VideoPlayer.jsx';
import Sidebar from './components/Sidebar.jsx';
import MiniPlayer from './components/MiniPlayer.jsx';
import { useAudioPlayer } from './hooks/useAudioPlayer.js';
import './styles/App.css';

export default function App() {
  const [results, setResults]           = useState([]);
  const [query, setQuery]               = useState('');
  const [loading, setLoading]           = useState(false);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [activeTab, setSidebarTab]      = useState('downloads');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const player = useAudioPlayer();

  const handleSearch = useCallback(async (q) => {
    if (!q.trim()) return;
    setQuery(q);
    setLoading(true);
    setSelectedVideo(null);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      if (data.videos) setResults(data.videos);
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleVideoSelect = useCallback((video) => setSelectedVideo(video), []);

  const handleDownloadStart = useCallback(() => {
    setRefreshTrigger(t => t + 1);
    setSidebarTab('downloads');
  }, []);

  const handleFavoriteChange = useCallback(() => {
    setRefreshTrigger(t => t + 1);
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <div className="logo">
          <span className="logo-icon">🎵</span>
          <span className="logo-text">MySpotify</span>
        </div>
        <SearchBar onSearch={handleSearch} loading={loading} />
        <div className="header-actions">
          <button
            className={`tab-btn ${activeTab === 'downloads' ? 'active' : ''}`}
            onClick={() => setSidebarTab('downloads')}
          >⬇ Download</button>
          <button
            className={`tab-btn ${activeTab === 'favorites' ? 'active' : ''}`}
            onClick={() => setSidebarTab('favorites')}
          >♥ Preferiti</button>
        </div>
      </header>

      <div className="app-body">
        <main className="main-content">
          {selectedVideo && (
            <VideoPlayer
              video={selectedVideo}
              onClose={() => setSelectedVideo(null)}
              onDownload={handleDownloadStart}
              onFavoriteChange={handleFavoriteChange}
            />
          )}

          {loading && (
            <div className="loading-state">
              <div className="spinner" />
              <p>Ricerca in corso…</p>
            </div>
          )}

          {!loading && results.length > 0 && (
            <VideoGrid
              videos={results}
              query={query}
              selectedId={selectedVideo?.id}
              onSelect={handleVideoSelect}
            />
          )}

          {!loading && results.length === 0 && !selectedVideo && (
            <div className="empty-state">
              <div className="empty-icon">🎶</div>
              <h2>Cerca la tua musica</h2>
              <p>Inserisci il titolo di una canzone, un artista o un album per iniziare</p>
            </div>
          )}
        </main>

        <Sidebar
          activeTab={activeTab}
          refreshTrigger={refreshTrigger}
          onVideoSelect={handleVideoSelect}
          onFavoriteChange={handleFavoriteChange}
          player={player}
        />
      </div>

      <MiniPlayer player={player} />
    </div>
  );
}
