import { useState, useEffect, useRef, useCallback } from 'react';

export function useAudioPlayer() {
  const audioRef = useRef(null);
  const [queue, setQueue]               = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isPlaying, setIsPlaying]       = useState(false);
  const [progress, setProgress]         = useState(0);
  const [duration, setDuration]         = useState(0);
  const [volume, setVolumeState]        = useState(1);
  const [loading, setLoading]           = useState(false);

  // Lazy-init the Audio element only in browser
  if (!audioRef.current && typeof window !== 'undefined') {
    audioRef.current = new window.Audio();
    audioRef.current.volume = 1;
  }

  // Sync Media Session (lock-screen / browser media keys)
  const updateMediaSession = useCallback((track) => {
    if (!('mediaSession' in navigator) || !track) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title:  track.title,
      artist: track.channel || '',
      artwork: track.thumbnail ? [{ src: track.thumbnail, sizes: '512x512' }] : []
    });
    navigator.mediaSession.setActionHandler('play',         () => audioRef.current?.play());
    navigator.mediaSession.setActionHandler('pause',        () => audioRef.current?.pause());
    navigator.mediaSession.setActionHandler('nexttrack',    () => playNext());
    navigator.mediaSession.setActionHandler('previoustrack',() => playPrev());
    navigator.mediaSession.setActionHandler('seekto',       (e) => seek(e.seekTime));
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate   = () => setProgress(audio.currentTime);
    const onDuration     = () => setDuration(isNaN(audio.duration) ? 0 : audio.duration);
    const onEnded        = () => { setIsPlaying(false); playNextRef.current?.(); };
    const onPlay         = () => { setIsPlaying(true); setLoading(false); }
    const onPause        = () => setIsPlaying(false);
    const onWaiting      = () => setLoading(true);
    const onCanPlay      = () => setLoading(false);

    audio.addEventListener('timeupdate',    onTimeUpdate);
    audio.addEventListener('durationchange',onDuration);
    audio.addEventListener('ended',         onEnded);
    audio.addEventListener('play',          onPlay);
    audio.addEventListener('pause',         onPause);
    audio.addEventListener('waiting',       onWaiting);
    audio.addEventListener('canplay',       onCanPlay);

    return () => {
      audio.removeEventListener('timeupdate',    onTimeUpdate);
      audio.removeEventListener('durationchange',onDuration);
      audio.removeEventListener('ended',         onEnded);
      audio.removeEventListener('play',          onPlay);
      audio.removeEventListener('pause',         onPause);
      audio.removeEventListener('waiting',       onWaiting);
      audio.removeEventListener('canplay',       onCanPlay);
    };
  }, []);

  // Keep a ref to playNext so the 'ended' listener can call the latest version
  const playNextRef = useRef(null);

  const currentTrack = queue[currentIndex] ?? null;

  const _loadAndPlay = useCallback((idx, q) => {
    const track = q[idx];
    if (!track) return;
    const audio = audioRef.current;
    audio.src = `/api/download/${track.id}/file`;
    audio.load();
    audio.play().catch(() => {});
    updateMediaSession(track);
  }, [updateMediaSession]);

  const play = useCallback((track, allTracks) => {
    const newQueue = allTracks ?? queue;
    const idx = newQueue.findIndex(t => t.id === track.id);
    if (idx === -1) return;

    if (idx === currentIndex && queue === newQueue) {
      audioRef.current?.play();
      return;
    }
    setQueue(newQueue);
    setCurrentIndex(idx);
    _loadAndPlay(idx, newQueue);
  }, [currentIndex, queue, _loadAndPlay]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) audio.pause();
    else audio.play().catch(() => {});
  }, [isPlaying]);

  const playNext = useCallback(() => {
    setCurrentIndex(prev => {
      const next = prev + 1;
      if (next >= queue.length) return prev;
      _loadAndPlay(next, queue);
      return next;
    });
  }, [queue, _loadAndPlay]);

  const playPrev = useCallback(() => {
    const audio = audioRef.current;
    if (progress > 3) { audio.currentTime = 0; return; }
    setCurrentIndex(prev => {
      const p = prev - 1;
      if (p < 0) return prev;
      _loadAndPlay(p, queue);
      return p;
    });
  }, [queue, progress, _loadAndPlay]);

  // Keep ref updated
  playNextRef.current = playNext;

  const seek = useCallback((time) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = time;
    setProgress(time);
  }, []);

  const setVolume = useCallback((v) => {
    if (!audioRef.current) return;
    audioRef.current.volume = v;
    setVolumeState(v);
  }, []);

  return {
    currentTrack,
    queue,
    currentIndex,
    isPlaying,
    progress,
    duration,
    volume,
    loading,
    play,
    togglePlay,
    playNext,
    playPrev,
    seek,
    setVolume,
  };
}
