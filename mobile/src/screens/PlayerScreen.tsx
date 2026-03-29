import React, { useState, useEffect } from 'react';
import {
  View, Text, Image, StyleSheet, TouchableOpacity,
  SafeAreaView, Alert, Linking,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import colors from '../theme/colors';
import api, { VideoResult } from '../services/api';
import { donatePlayShortcut, donateDownloadShortcut } from '../services/siriService';

export default function PlayerScreen() {
  const navigation = useNavigation();
  const route      = useRoute<any>();
  const video: VideoResult = route.params?.video;

  const [format, setFormat]           = useState<'mp3' | 'mp4'>('mp3');
  const [downloading, setDownloading] = useState(false);
  const [isFavorite, setIsFavorite]   = useState(false);
  const [favId, setFavId]             = useState<string | null>(null);

  useEffect(() => {
    if (!video) return;
    checkFavorite();
    donatePlayShortcut(video.title, video.channel);
  }, [video?.id]);

  const checkFavorite = async () => {
    try {
      const favs  = await api.getFavorites();
      const found = favs.find(f => f.video_id === video.id);
      setIsFavorite(!!found);
      setFavId(found?.id ?? null);
    } catch (_) {}
  };

  const toggleFavorite = async () => {
    if (isFavorite && favId) {
      await api.removeFavorite(favId);
      setIsFavorite(false); setFavId(null);
    } else {
      const { id } = await api.addFavorite({
        videoId: video.id, title: video.title,
        channel: video.channel, thumbnail: video.thumbnail,
        duration: video.duration, url: video.url,
      });
      setIsFavorite(true); setFavId(id);
    }
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await api.startDownload({
        videoId: video.id, title: video.title,
        channel: video.channel, thumbnail: video.thumbnail,
        duration: video.duration, format,
      });
      donateDownloadShortcut(video.title);
      Alert.alert('Download avviato', `"${video.title}" è in coda.\nControlla la scheda Download.`);
    } catch {
      Alert.alert('Errore', 'Impossibile avviare il download.');
    } finally {
      setDownloading(false);
    }
  };

  if (!video) return null;

  return (
    <SafeAreaView style={styles.root}>

      {/* Top bar */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.iconBtnText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.topTitle} numberOfLines={1}>{video.title}</Text>
        <TouchableOpacity style={styles.iconBtn} onPress={toggleFavorite}>
          <Text style={[styles.iconBtnText, isFavorite && styles.favActive]}>
            {isFavorite ? '♥' : '♡'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Artwork */}
      <View style={styles.artworkWrap}>
        <Image source={{ uri: video.thumbnail }} style={styles.artwork} resizeMode="cover" />
      </View>

      {/* Info */}
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>{video.title}</Text>
        <Text style={styles.channel}>{video.channel}</Text>
        {video.duration ? <Text style={styles.duration}>{video.duration}</Text> : null}
      </View>

      {/* Open on YouTube */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.ytBtn}
          onPress={() => Linking.openURL(`https://www.youtube.com/watch?v=${video.id}`)}
        >
          <Text style={styles.ytBtnText}>▶  Apri su YouTube</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.divider} />

      {/* Download */}
      <View style={styles.downloadSection}>
        <Text style={styles.sectionLabel}>Scarica offline</Text>
        <View style={styles.downloadRow}>
          <TouchableOpacity
            style={[styles.fmtBtn, format === 'mp3' && styles.fmtBtnActive]}
            onPress={() => setFormat('mp3')}
          >
            <Text style={[styles.fmtText, format === 'mp3' && styles.fmtTextActive]}>MP3</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.fmtBtn, format === 'mp4' && styles.fmtBtnActive]}
            onPress={() => setFormat('mp4')}
          >
            <Text style={[styles.fmtText, format === 'mp4' && styles.fmtTextActive]}>MP4</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.dlBtn, downloading && { opacity: 0.55 }]}
            onPress={handleDownload}
            disabled={downloading}
          >
            <Text style={styles.dlText}>{downloading ? 'Avvio…' : '↓  Scarica'}</Text>
          </TouchableOpacity>
        </View>
      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgBase },

  topBar: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 12, paddingVertical: 10, gap: 8,
  },
  iconBtn: {
    width: 36, height: 36, alignItems: 'center', justifyContent: 'center',
    borderRadius: 10, backgroundColor: colors.bgCard,
  },
  iconBtnText: { fontSize: 18, color: colors.text2 },
  topTitle:    { flex: 1, fontSize: 14, fontWeight: '700', color: colors.text1 },
  favActive:   { color: colors.red },

  artworkWrap: {
    marginHorizontal: 20, borderRadius: 16, overflow: 'hidden',
    aspectRatio: 16 / 9,
    shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 16, elevation: 8,
  },
  artwork: { width: '100%', height: '100%' },

  info: { paddingHorizontal: 20, paddingTop: 18, gap: 4 },
  title:    { fontSize: 18, fontWeight: '800', color: colors.text1, lineHeight: 24 },
  channel:  { fontSize: 13, color: colors.text3 },
  duration: { fontSize: 12, color: colors.text4, marginTop: 2 },

  actions: { paddingHorizontal: 20, paddingTop: 16 },
  ytBtn: {
    backgroundColor: 'rgba(255,0,0,0.12)', borderWidth: 1,
    borderColor: 'rgba(255,0,0,0.35)', borderRadius: 20,
    paddingVertical: 12, alignItems: 'center',
  },
  ytBtnText: { color: '#ff4444', fontWeight: '700', fontSize: 14 },

  divider: { height: 1, backgroundColor: colors.border, marginHorizontal: 20, marginTop: 20 },

  downloadSection: { paddingHorizontal: 20, paddingTop: 18, gap: 10 },
  sectionLabel: {
    fontSize: 11, fontWeight: '700', textTransform: 'uppercase',
    letterSpacing: 1, color: colors.text3,
  },
  downloadRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  fmtBtn: {
    paddingHorizontal: 18, paddingVertical: 10,
    borderRadius: 20, borderWidth: 1,
    borderColor: colors.border, backgroundColor: colors.bgCard,
  },
  fmtBtnActive: { backgroundColor: colors.accentDim, borderColor: colors.accent },
  fmtText:      { color: colors.text3, fontSize: 13, fontWeight: '700' },
  fmtTextActive:{ color: colors.accent },
  dlBtn: {
    flex: 1, backgroundColor: colors.accent,
    borderRadius: 20, paddingVertical: 11, alignItems: 'center',
  },
  dlText: { color: '#000', fontWeight: '800', fontSize: 14 },
});
