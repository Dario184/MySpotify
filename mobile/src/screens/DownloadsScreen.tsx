import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  Image, SafeAreaView, Alert, Platform,
} from 'react-native';
import io from 'socket.io-client';
import colors from '../theme/colors';
import api, { Download } from '../services/api';
import { SOCKET_URL } from '../config';
import { usePlayer } from '../hooks/usePlayer';

export default function DownloadsScreen() {
  const [downloads, setDownloads] = useState<Download[]>([]);
  const player = usePlayer();

  const fetchDownloads = useCallback(async () => {
    try {
      setDownloads(await api.getDownloads());
    } catch (_) {}
  }, []);

  useEffect(() => {
    fetchDownloads();

    const socket = io(SOCKET_URL, { transports: ['websocket'] });

    socket.on('download:start',    () => fetchDownloads());
    socket.on('download:progress', ({ id, progress }: { id: string; progress: number }) => {
      setDownloads(prev => prev.map(d => d.id === id ? { ...d, progress, status: 'downloading' } : d));
    });
    socket.on('download:complete', ({ id }: { id: string }) => {
      setDownloads(prev => prev.map(d => d.id === id ? { ...d, progress: 100, status: 'completed' } : d));
    });
    socket.on('download:error', ({ id }: { id: string }) => {
      setDownloads(prev => prev.map(d => d.id === id ? { ...d, status: 'error' } : d));
    });

    return () => { socket.disconnect(); };
  }, []);

  const handleDelete = async (id: string) => {
    const doDelete = async () => {
      await api.deleteDownload(id);
      setDownloads(prev => prev.filter(d => d.id !== id));
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Vuoi eliminare il file e il record?')) await doDelete();
      return;
    }

    Alert.alert('Elimina', 'Vuoi eliminare il file e il record?', [
      { text: 'Annulla', style: 'cancel' },
      { text: 'Elimina', style: 'destructive', onPress: doDelete },
    ]);
  };

  const handlePlay = (download: Download) => {
    const completed = downloads.filter(d => d.status === 'completed');
    player.playDownloads(completed, download.id);
  };

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Download</Text>
        <View style={styles.badge}><Text style={styles.badgeText}>{downloads.length}</Text></View>
      </View>

      {downloads.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>⬇</Text>
          <Text style={styles.emptyTitle}>Nessun download</Text>
          <Text style={styles.emptyBody}>Cerca una canzone e scaricala</Text>
        </View>
      ) : (
        <FlatList
          data={downloads}
          keyExtractor={d => d.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <DownloadItem
              item={item}
              isActive={player.activeTrack?.id === item.id}
              isPlaying={player.activeTrack?.id === item.id && player.isPlaying}
              onPlay={() => handlePlay(item)}
              onDelete={() => handleDelete(item.id)}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}

function DownloadItem({
  item, isActive, isPlaying, onPlay, onDelete,
}: {
  item: Download; isActive: boolean; isPlaying: boolean;
  onPlay: () => void; onDelete: () => void;
}) {
  const statusColor = {
    completed: colors.accent,
    downloading: colors.blue,
    error: colors.red,
    pending: colors.text3,
  }[item.status];

  const statusLabel = {
    completed: 'Completato',
    downloading: `${item.progress ?? 0}%`,
    error: 'Errore',
    pending: 'In attesa…',
  }[item.status];

  return (
    <View style={[styles.item, isActive && styles.itemActive]}>
      {item.thumbnail ? (
        <Image source={{ uri: item.thumbnail }} style={styles.thumb} resizeMode="cover" />
      ) : (
        <View style={[styles.thumb, styles.thumbPlaceholder]}>
          <Text style={{ fontSize: 20 }}>🎵</Text>
        </View>
      )}

      <View style={styles.itemInfo}>
        <Text style={styles.itemTitle} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.itemChannel} numberOfLines={1}>{item.channel}</Text>
        <View style={styles.itemMeta}>
          <Text style={[styles.itemStatus, { color: statusColor }]}>{statusLabel}</Text>
          <Text style={styles.itemFormat}> · {item.format?.toUpperCase()}</Text>
        </View>

        {item.status === 'downloading' && (
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${item.progress ?? 0}%` }]} />
          </View>
        )}
      </View>

      <View style={styles.itemActions}>
        {item.status === 'completed' && (
          <TouchableOpacity style={styles.actionBtn} onPress={onPlay}>
            {isPlaying ? (
              <View style={styles.eqWrap}>
                {[0, 1, 2].map(i => (
                  <View key={i} style={[styles.eqBar, { height: [8, 14, 10][i] }]} />
                ))}
              </View>
            ) : (
              <Text style={styles.playBtnText}>▶</Text>
            )}
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.deleteBtn} onPress={onDelete}>
          <Text style={styles.deleteBtnText}>🗑</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root:   { flex: 1, backgroundColor: colors.bgBase },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 20, paddingVertical: 16,
  },
  headerTitle: { fontSize: 24, fontWeight: '800', color: colors.text1 },
  badge: {
    backgroundColor: colors.bgCard, borderRadius: 12,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  badgeText: { color: colors.text3, fontSize: 12, fontWeight: '700' },

  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  emptyIcon:  { fontSize: 56 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: colors.text1 },
  emptyBody:  { fontSize: 13, color: colors.text3 },

  list: { paddingHorizontal: 16, paddingBottom: 160, gap: 8 },

  item: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 12, backgroundColor: colors.bgCard,
    borderRadius: 12, borderWidth: 1, borderColor: colors.border,
  },
  itemActive: { borderColor: colors.accent, backgroundColor: colors.bgCardHover },

  thumb:            { width: 52, height: 52, borderRadius: 8 },
  thumbPlaceholder: { backgroundColor: colors.bgElevated, alignItems: 'center', justifyContent: 'center' },

  itemInfo:   { flex: 1, gap: 2, minWidth: 0 },
  itemTitle:  { fontSize: 13, fontWeight: '600', color: colors.text1 },
  itemChannel:{ fontSize: 11, color: colors.text3 },
  itemMeta:   { flexDirection: 'row', alignItems: 'center' },
  itemStatus: { fontSize: 11, fontWeight: '600' },
  itemFormat: { fontSize: 11, color: colors.text4 },

  progressTrack: {
    height: 3, backgroundColor: colors.bgBase,
    borderRadius: 2, marginTop: 6, overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: colors.accent, borderRadius: 2 },

  itemActions: { flexDirection: 'row', gap: 4, alignItems: 'center' },
  actionBtn:   {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: colors.accentDim, alignItems: 'center', justifyContent: 'center',
  },
  playBtnText: { color: colors.accent, fontSize: 14, marginLeft: 2 },

  eqWrap:  { flexDirection: 'row', alignItems: 'flex-end', gap: 2, height: 16 },
  eqBar:   { width: 3, backgroundColor: colors.accent, borderRadius: 1 },

  deleteBtn: {
    width: 36, height: 36, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
  },
  deleteBtnText: { fontSize: 16 },
});
