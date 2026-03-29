import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet,
  TouchableOpacity, Image, SafeAreaView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import colors from '../theme/colors';
import api, { Favorite } from '../services/api';

export default function LibraryScreen() {
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const navigation = useNavigation<any>();

  const fetchFavorites = useCallback(async () => {
    try { setFavorites(await api.getFavorites()); } catch (_) {}
  }, []);

  useEffect(() => { fetchFavorites(); }, []);

  const removeFavorite = async (id: string) => {
    await api.removeFavorite(id);
    setFavorites(prev => prev.filter(f => f.id !== id));
  };

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Preferiti</Text>
        <View style={styles.badge}><Text style={styles.badgeText}>{favorites.length}</Text></View>
      </View>

      {favorites.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>♥</Text>
          <Text style={styles.emptyTitle}>Nessun preferito</Text>
          <Text style={styles.emptyBody}>Aggiungi canzoni ai preferiti dal player</Text>
        </View>
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={f => f.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <FavoriteItem
              item={item}
              onPress={() => navigation.navigate('Player', {
                video: {
                  id: item.video_id, title: item.title,
                  channel: item.channel, thumbnail: item.thumbnail,
                  duration: item.duration, url: item.url,
                  views: 0, publishedAt: '',
                }
              })}
              onRemove={() => removeFavorite(item.id)}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}

function FavoriteItem({
  item, onPress, onRemove,
}: { item: Favorite; onPress: () => void; onRemove: () => void; }) {
  return (
    <TouchableOpacity style={styles.item} onPress={onPress} activeOpacity={0.8}>
      <Image source={{ uri: item.thumbnail }} style={styles.thumb} resizeMode="cover" />
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
        <Text style={styles.channel} numberOfLines={1}>{item.channel}</Text>
        {item.duration ? <Text style={styles.duration}>{item.duration}</Text> : null}
      </View>
      <TouchableOpacity style={styles.removeBtn} onPress={onRemove} hitSlop={8}>
        <Text style={styles.removeBtnText}>♥</Text>
      </TouchableOpacity>
    </TouchableOpacity>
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

  empty:      { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  emptyIcon:  { fontSize: 56, color: colors.red },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: colors.text1 },
  emptyBody:  { fontSize: 13, color: colors.text3 },

  list: { paddingHorizontal: 16, paddingBottom: 160, gap: 8 },

  item: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 12, backgroundColor: colors.bgCard,
    borderRadius: 12, borderWidth: 1, borderColor: colors.border,
  },
  thumb:  { width: 52, height: 52, borderRadius: 8 },
  info:   { flex: 1, gap: 3, minWidth: 0 },
  title:  { fontSize: 13, fontWeight: '600', color: colors.text1, lineHeight: 18 },
  channel:{ fontSize: 11, color: colors.text3 },
  duration:{ fontSize: 10, color: colors.text4 },

  removeBtn:     { padding: 8 },
  removeBtnText: { fontSize: 18, color: colors.red },
});
