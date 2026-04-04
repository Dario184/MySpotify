import { Platform } from 'react-native';

// On Android emulator, use 10.0.2.2 instead of localhost.
// On iOS simulator or physical device on same WiFi, use your machine's local IP.
// Change this to your computer's IP when testing on a real device.
const LOCAL_IP = '192.168.1.x'; // <-- set your IP here

function getBaseUrl(): string {
  // Web build (Docker / browser): use relative URLs, nginx proxies to backend
  if (Platform.OS === 'web') return '';
  if (__DEV__) {
    if (Platform.OS === 'android') return `http://10.0.2.2:3001`;
    return `http://localhost:3001`;
  }
  return `http://${LOCAL_IP}:3001`;
}

export const API_BASE = getBaseUrl();
export const SOCKET_URL = getBaseUrl();
