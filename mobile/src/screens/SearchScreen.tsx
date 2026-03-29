import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  Image, ActivityIndicator, SafeAreaView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import SearchBar from '../components/SearchBar';
import colors from '../theme/colors';
import api, { VideoResult } from '../services/api';
import { donateSearchShortcut } from '../services/siriService';

export default function SearchScreen() {
  const [results, setResults]   = useState<VideoResult[]>([]);
  const [loading, setLoading]   = useState(false);
  const [query, setQuery]       = useState('');
  const [selected, setSelected] = useState<VideoResult | null>(null);
  const navigation = useNavigation<any>();

  const handleSearch = useCallback(async (q: string) => {
    if (!q.trim()) return;
    setQuery(q);
    setLoading(true);
    setSelected(null);
    try {
      const videos = await api.search(q);
      setResults(videos);
      donateSearchShortcut(q);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.logo}>🎵 MySpotify</Text>
        <SearchBar onSearch={handleSearch} loading={loading} />
      </View>

      {loading && (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.accent} />
          <Text style={styles.loadingText}>Ricerca in corso…</Text>
        </View>
      )}

      {!loading && results.length === 0 && !query && (
        <View style={styles.center}>
          <Text style={styles.emptyIcon}>🎶</Text>
          <Text style={styles.emptyTitle}>Cerca la tua musica</Text>
          <Text style={styles.emptyBody}>Inserisci un artista, canzone o album</Text>
        </View>
      )}

      <FlatList
        data={results}
        keyExtractor={i => i.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.grid}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <VideoCard
            video={item}
            selected={selected?.id === item.id}
            onPress={() => setSelected(item)}
            onPlay={() => navigation.navigate('Player', { video: item })}
          />
        )}
      />
    </SafeAreaView>
  );
}

function VideoCard({
  video, selected, onPress, onPlay,
}: {
  video: VideoResult; selected: boolean;
  onPress: () => void; onPlay: () => void;
}) {
  return (
    <TouchableOpacity
      style={[styles.card, selected && styles.cardSelected]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.thumbWrap}>
        <Image source={{ uri: video.thumbnail }} style={styles.thumb} resizeMode="cover" />
        {video.duration ? (
          <View style={styles.durationBadge}>
            <Text style={styles.durationText}>{video.duration}</Text>
          </View>
        ) : null}
        <TouchableOpacity style={styles.playOverlay} onPress={onPlay} activeOpacity={0.9}>
          <View style={styles.playBtn}><Text style={styles.playIcon}>▶</Text></View>
        </TouchableOpacity>
      </View>
      <View style={styles.cardInfo}>
        <Text style={styles.cardTitle} numberOfLines={2}>{video.title}</Text>
        <Text style={styles.cardChannel} numberOfLines={1}>{video.channel}</Text>
      </View>
    </TouchableOpacity>
  );
}

const CARD_GAP = 10;
const PADDING  = 16;

const styles = StyleSheet.create({
  root:         { flex: 1, backgroundColor: colors.bgBase },
  header:       { padding: 16, paddingBottom: 8, gap: 12 },
  logo:         { fontSize: 20, fontWeight: '800', color: colors.accent },
  center:       { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText:  { color: colors.text3, fontSize: 14 },
  emptyIcon:    { fontSize: 64 },
  emptyTitle:   { fontSize: 20, fontWeight: '700', color: colors.text1 },
  emptyBody:    { fontSize: 14, color: colors.text3, textAlign: 'center' },

  grid:  { padding: PADDING, paddingBottom: 160 },
  row:   { gap: CARD_GAP, marginBottom: CARD_GAP },

  card: {
    flex: 1,
    backgroundColor: colors.bgCard,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardSelected: {
    borderColor: colors.accent,
    shadowColor: colors.accent,
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },

  thumbWrap:    { aspectRatio: 16 / 9, position: 'relative' },
  thumb:        { width: '100%', height: '100%' },
  durationBadge:{
    position: 'absolute', bottom: 6, right: 6,
    backgroundColor: 'rgba(0,0,0,0.85)',
    paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4,
  },
  durationText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  playOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  playBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: colors.accent,
    alignItems: 'center', justifyContent: 'center',
  },
  playIcon: { color: '#000', fontSize: 16, marginLeft: 2 },

  cardInfo:    { padding: 10 },
  cardTitle:   { color: colors.text1, fontSize: 12, fontWeight: '600', lineHeight: 16, marginBottom: 4 },
  cardChannel: { color: colors.text3, fontSize: 11 },
});
