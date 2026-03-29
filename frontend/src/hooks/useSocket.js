import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

let socket = null;

export function getSocket() {
  if (!socket) {
    socket = io('http://localhost:3001', { transports: ['websocket', 'polling'] });
  }
  return socket;
}

export function useSocket(events) {
  const socketRef = useRef(getSocket());

  useEffect(() => {
    const s = socketRef.current;
    const entries = Object.entries(events);
    entries.forEach(([event, handler]) => s.on(event, handler));
    return () => entries.forEach(([event, handler]) => s.off(event, handler));
  }, []);
}
