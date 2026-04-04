import React, { useCallback } from 'react';
import {
  View, Text, Image, StyleSheet, TouchableOpacity,
  Platform, Pressable,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../theme/colors';
import { usePlayer } from '../hooks/usePlayer';

const PLAYER_HEIGHT = 68;
const TAB_BAR_HEIGHT = Platform.OS === 'ios' ? 80 : 60;

export default function FloatingPlayer() {
  const player = usePlayer();
  const navigation = useNavigation<any>();
  const { activeTrack, isPlaying, isLoading, progress, togglePlay, skipNext, skipPrev, seekTo } = player;

  const openFullPlayer = useCallback(() => {
    navigation.navigate('Player', {
      video: {
        id:          activeTrack?.id,
        title:       activeTrack?.title,
        channel:     activeTrack?.artist,
        thumbnail:   activeTrack?.artwork,
        duration:    '',
        url:         `https://www.youtube.com/watch?v=${activeTrack?.id}`,
        views:       0,
        publishedAt: '',
      }
    });
  }, [activeTrack, navigation]);

  if (!activeTrack) return null;

  const pct = (progress.duration > 0)
    ? progress.position / progress.duration
    : 0;

  return (
    <View style={[styles.container, { bottom: TAB_BAR_HEIGHT }]}>
      {/* Progress bar at top */}
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${pct * 100}%` }]} />
      </View>

      <Pressable style={styles.row} onPress={openFullPlayer}>
        {/* Artwork */}
        <View style={styles.artworkWrap}>
          {activeTrack.artwork ? (
            <Image source={{ uri: activeTrack.artwork as string }} style={styles.artwork} resizeMode="cover" />
          ) : (
            <View style={[styles.artwork, styles.artworkPlaceholder]}>
              <Text style={{ fontSize: 20 }}>🎵</Text>
            </View>
          )}
        </View>

        {/* Info */}
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={1}>{activeTrack.title}</Text>
          <Text style={styles.artist} numberOfLines={1}>{activeTrack.artist as string}</Text>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          <TouchableOpacity onPress={skipPrev} style={styles.ctrlBtn} hitSlop={8}>
            <Ionicons name="play-skip-back" size={18} color={colors.text2} />
          </TouchableOpacity>
          <TouchableOpacity onPress={togglePlay} style={styles.playBtn} hitSlop={4}>
            <Ionicons
              name={isLoading ? 'ellipsis-horizontal' : isPlaying ? 'pause' : 'play'}
              size={20}
              color="#000"
              style={isPlaying ? undefined : { marginLeft: 2 }}
            />
          </TouchableOpacity>
          <TouchableOpacity onPress={skipNext} style={styles.ctrlBtn} hitSlop={8}>
            <Ionicons name="play-skip-forward" size={18} color={colors.text2} />
          </TouchableOpacity>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 16, right: 16,
    height: PLAYER_HEIGHT,
    backgroundColor: 'rgba(26,26,38,0.97)',
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOpacity: 0.7,
    shadowRadius: 16,
    elevation: 10,
    zIndex: 100,
  },

  progressTrack: { height: 2, backgroundColor: colors.bgBase },
  progressFill:  { height: '100%', backgroundColor: colors.accent },

  row: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 10,
  },

  artworkWrap: {
    shadowColor: colors.accent,
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  artwork:            { width: 44, height: 44, borderRadius: 8 },
  artworkPlaceholder: {
    backgroundColor: colors.bgCard,
    alignItems: 'center', justifyContent: 'center',
  },

  info:   { flex: 1, minWidth: 0 },
  title:  { fontSize: 13, fontWeight: '700', color: colors.text1 },
  artist: { fontSize: 11, color: colors.text3, marginTop: 2 },

  controls: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  ctrlBtn:  { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },

  playBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: colors.accent,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: colors.accent, shadowOpacity: 0.5, shadowRadius: 8, elevation: 4,
  },
});
