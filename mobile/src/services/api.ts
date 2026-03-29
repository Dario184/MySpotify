import { API_BASE } from '../config';

export interface VideoResult {
  id: string;
  title: string;
  channel: string;
  thumbnail: string;
  duration: string;
  views: number;
  url: string;
  publishedAt: string;
}

export interface Download {
  id: string;
  video_id: string;
  title: string;
  channel: string;
  thumbnail: string;
  duration: string;
  format: 'mp3' | 'mp4';
  status: 'pending' | 'downloading' | 'completed' | 'error';
  progress: number;
  file_path: string | null;
  error: string | null;
  created_at: string;
}

export interface Favorite {
  id: string;
  video_id: string;
  title: string;
  channel: string;
  thumbnail: string;
  duration: string;
  url: string;
  created_at: string;
}

const api = {
  async search(q: string): Promise<VideoResult[]> {
    const res = await fetch(`${API_BASE}/api/search?q=${encodeURIComponent(q)}`);
    const data = await res.json();
    return data.videos ?? [];
  },

  async getDownloads(): Promise<Download[]> {
    const res = await fetch(`${API_BASE}/api/download`);
    return res.json();
  },

  async startDownload(params: {
    videoId: string; title: string; channel: string;
    thumbnail: string; duration: string; format: 'mp3' | 'mp4';
  }): Promise<{ id: string; status: string }> {
    const res = await fetch(`${API_BASE}/api/download`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    return res.json();
  },

  async deleteDownload(id: string): Promise<void> {
    await fetch(`${API_BASE}/api/download/${id}?deleteFile=true`, { method: 'DELETE' });
  },

  fileUrl(id: string): string {
    return `${API_BASE}/api/download/${id}/file`;
  },

  async getFavorites(): Promise<Favorite[]> {
    const res = await fetch(`${API_BASE}/api/favorites`);
    return res.json();
  },

  async addFavorite(params: {
    videoId: string; title: string; channel: string;
    thumbnail: string; duration: string; url: string;
  }): Promise<{ id: string }> {
    const res = await fetch(`${API_BASE}/api/favorites`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    return res.json();
  },

  async removeFavorite(id: string): Promise<void> {
    await fetch(`${API_BASE}/api/favorites/${id}`, { method: 'DELETE' });
  },
};

export default api;
