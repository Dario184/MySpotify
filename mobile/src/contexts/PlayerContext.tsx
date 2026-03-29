import React, {
  createContext, useContext, useState, useRef, useCallback, useEffect,
} from 'react';
import { Audio, AVPlaybackStatus } from 'expo-av';
import api, { Download } from '../services/api';
import { donatePlayShortcut } from '../services/siriService';

export interface Track {
  id: string;
  url: string;
  title: string;
  artist: string;
  artwork: string;
}

interface Progress {
  position: number;
  duration: number;
  buffered: number;
}

interface PlayerContextValue {
  activeTrack: Track | null;
  isPlaying: boolean;
  isLoading: boolean;
  progress: Progress;
  playDownloads: (downloads: Download[], startId?: string) => Promise<void>;
  playSingle: (download: Download) => Promise<void>;
  togglePlay: () => Promise<void>;
  seekTo: (pos: number) => Promise<void>;
  skipNext: () => Promise<void>;
  skipPrev: () => Promise<void>;
}

const PlayerContext = createContext<PlayerContextValue>({
  activeTrack: null,
  isPlaying: false,
  isLoading: false,
  progress: { position: 0, duration: 0, buffered: 0 },
  playDownloads: async () => {},
  playSingle: async () => {},
  togglePlay: async () => {},
  seekTo: async () => {},
  skipNext: async () => {},
  skipPrev: async () => {},
});

function downloadToTrack(d: Download): Track {
  return {
    id: d.id,
    url: api.fileUrl(d.id),
    title: d.title,
    artist: d.channel,
    artwork: d.thumbnail,
  };
}

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const soundRef        = useRef<Audio.Sound | null>(null);
  const queueRef        = useRef<Track[]>([]);
  const indexRef        = useRef<number>(0);
  const loadAndPlayRef  = useRef<(track: Track) => Promise<void>>();

  const [activeTrack, setActiveTrack] = useState<Track | null>(null);
  const [isPlaying,   setIsPlaying]   = useState(false);
  const [isLoading,   setIsLoading]   = useState(false);
  const [progress,    setProgress]    = useState<Progress>({ position: 0, duration: 0, buffered: 0 });

  useEffect(() => {
    Audio.setAudioModeAsync({
      staysActiveInBackground: true,
      playsInSilentModeIOS: true,
    }).catch(() => {});
  }, []);

  const onStatus = useCallback((status: AVPlaybackStatus) => {
    if (!status.isLoaded) return;
    setIsPlaying(status.isPlaying);
    setIsLoading((status as any).isBuffering ?? false);
    setProgress({
      position: (status.positionMillis ?? 0) / 1000,
      duration: (status.durationMillis ?? 0) / 1000,
      buffered: 0,
    });
    if (status.didJustFinish) {
      const next = indexRef.current + 1;
      if (next < queueRef.current.length) {
        indexRef.current = next;
        loadAndPlayRef.current?.(queueRef.current[next]);
      }
    }
  }, []);

  const loadAndPlay = useCallback(async (track: Track) => {
    if (soundRef.current) {
      await soundRef.current.unloadAsync().catch(() => {});
      soundRef.current = null;
    }
    setIsLoading(true);
    setActiveTrack(track);
    setProgress({ position: 0, duration: 0, buffered: 0 });
    try {
      const { sound } = await Audio.Sound.createAsync(
        { uri: track.url },
        { shouldPlay: true },
        onStatus,
      );
      soundRef.current = sound;
    } catch (_) {
      setIsLoading(false);
    }
  }, [onStatus]);

  useEffect(() => { loadAndPlayRef.current = loadAndPlay; }, [loadAndPlay]);

  const playDownloads = useCallback(async (downloads: Download[], startId?: string) => {
    const tracks = downloads.filter(d => d.status === 'completed').map(downloadToTrack);
    if (!tracks.length) return;
    queueRef.current = tracks;
    const idx = startId ? Math.max(0, tracks.findIndex(t => t.id === startId)) : 0;
    indexRef.current = idx;
    await loadAndPlay(tracks[idx]);
    donatePlayShortcut(tracks[idx].title, tracks[idx].artist);
  }, [loadAndPlay]);

  const playSingle = useCallback(async (download: Download) => {
    const track = downloadToTrack(download);
    const existing = queueRef.current.findIndex(t => t.id === track.id);
    if (existing >= 0) {
      indexRef.current = existing;
    } else {
      queueRef.current = [...queueRef.current, track];
      indexRef.current = queueRef.current.length - 1;
    }
    await loadAndPlay(track);
    donatePlayShortcut(track.title, track.artist);
  }, [loadAndPlay]);

  const togglePlay = useCallback(async () => {
    if (!soundRef.current) return;
    if (isPlaying) {
      await soundRef.current.pauseAsync().catch(() => {});
    } else {
      await soundRef.current.playAsync().catch(() => {});
    }
  }, [isPlaying]);

  const seekTo = useCallback(async (pos: number) => {
    await soundRef.current?.setPositionAsync(pos * 1000).catch(() => {});
  }, []);

  const skipNext = useCallback(async () => {
    const next = indexRef.current + 1;
    if (next < queueRef.current.length) {
      indexRef.current = next;
      await loadAndPlay(queueRef.current[next]);
    }
  }, [loadAndPlay]);

  const skipPrev = useCallback(async () => {
    if (progress.position > 3) {
      await soundRef.current?.setPositionAsync(0).catch(() => {});
      return;
    }
    const prev = indexRef.current - 1;
    if (prev >= 0) {
      indexRef.current = prev;
      await loadAndPlay(queueRef.current[prev]);
    } else {
      await soundRef.current?.setPositionAsync(0).catch(() => {});
    }
  }, [loadAndPlay, progress.position]);

  return (
    <PlayerContext.Provider value={{
      activeTrack, isPlaying, isLoading, progress,
      playDownloads, playSingle, togglePlay, seekTo, skipNext, skipPrev,
    }}>
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  return useContext(PlayerContext);
}
