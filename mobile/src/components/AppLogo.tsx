import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import colors from '../theme/colors';

export default function AppLogo({ size = 34 }: { size?: number }) {
  return (
    <View style={styles.wrap}>
      <Image
        source={require('../../assets/icon.png')}
        style={[styles.icon, { width: size, height: size, borderRadius: size * 0.24 }]}
        resizeMode="cover"
      />
      <View style={styles.textWrap}>
        <Text style={styles.kicker}>MY</Text>
        <Text style={styles.wordmark}>SPOTIFY</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  icon: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bgCard,
  },
  textWrap: { gap: 1 },
  kicker: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 3,
    color: colors.text3,
  },
  wordmark: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 1.5,
    color: colors.accent,
  },
});
