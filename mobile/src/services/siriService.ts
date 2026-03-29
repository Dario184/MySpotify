/**
 * Siri Shortcuts — integrazione nativa senza dipendenze npm.
 *
 * Come funziona:
 *  - Su iOS, il nativo (AppDelegate.swift + Info.plist) gestisce già
 *    INPlayMediaIntent e le NSUserActivity.
 *  - Qui usiamo NativeModules per "donare" shortcut Siri
 *    tramite NSUserActivity, che Siri impara a suggerire automaticamente.
 *  - Se il modulo nativo non è disponibile (Android / simulatore senza Siri)
 *    le funzioni sono no-op silenziose.
 *
 * La vera integrazione "Hey Siri, riproduci X su MySpotify" si attiva
 * automaticamente tramite:
 *   - Info.plist → NSUserActivityTypes: INPlayMediaIntent
 *   - entitlements → com.apple.developer.siri: true
 *   - AppDelegate.swift → application(_:continue:restorationHandler:)
 */

import { Platform, NativeModules } from 'react-native';

// react-native-track-player espone le informazioni al sistema tramite
// MPNowPlayingInfoCenter, che Siri usa per "Hey Siri, riproduci" senza
// necessità di shortcut espliciti.

type SiriShortcutInfo = {
  activityType: string;
  title: string;
  userInfo: Record<string, string>;
  keywords?: string[];
};

function donateShortcut(info: SiriShortcutInfo): void {
  if (Platform.OS !== 'ios') return;

  // Se l'app espone un modulo nativo per NSUserActivity usalo,
  // altrimenti il sistema impara dai pattern di utilizzo automaticamente
  const SiriModule = NativeModules.RNSiriShortcuts ?? NativeModules.ExpoSiriShortcut;
  if (!SiriModule?.donateShortcut) {
    // Fallback silenzioso: Siri imparerà dall'uso di INPlayMediaIntent
    // tramite react-native-track-player e MPNowPlayingInfoCenter
    return;
  }

  try {
    SiriModule.donateShortcut(info);
  } catch (e) {
    // Non fatale
  }
}

export function donatePlayShortcut(title: string, artist: string): void {
  donateShortcut({
    activityType: 'com.myspotify.play',
    title:        `Riproduci ${title}`,
    userInfo:     { action: 'play', title, artist },
    keywords:     ['musica', 'riproduci', title, artist],
  });
}

export function donateSearchShortcut(query: string): void {
  donateShortcut({
    activityType: 'com.myspotify.search',
    title:        `Cerca "${query}" su MySpotify`,
    userInfo:     { action: 'search', query },
    keywords:     ['cerca', 'musica', query],
  });
}

export function donateDownloadShortcut(title: string): void {
  donateShortcut({
    activityType: 'com.myspotify.download',
    title:        `Scarica ${title}`,
    userInfo:     { action: 'download', title },
    keywords:     ['scarica', 'download', title],
  });
}
