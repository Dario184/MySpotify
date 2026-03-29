import React, { Component } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './src/navigation';
import { PlayerProvider } from './src/contexts/PlayerContext';
import colors from './src/theme/colors';

// ── Error Boundary — mostra il vero errore invece di schermo nero ──
class ErrorBoundary extends Component<
  { children: React.ReactNode },
  { error: Error | null }
> {
  state = { error: null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  render() {
    if (this.state.error) {
      return (
        <View style={eb.root}>
          <Text style={eb.title}>Errore di avvio</Text>
          <ScrollView>
            <Text style={eb.msg}>{String((this.state.error as Error).message)}</Text>
            <Text style={eb.stack}>{String((this.state.error as Error).stack)}</Text>
          </ScrollView>
        </View>
      );
    }
    return this.props.children;
  }
}

const eb = StyleSheet.create({
  root:  { flex:1, backgroundColor:'#0a0a0f', padding:24, paddingTop:60 },
  title: { color:'#ef4444', fontSize:18, fontWeight:'800', marginBottom:12 },
  msg:   { color:'#fff', fontSize:14, marginBottom:12 },
  stack: { color:'#7e7e96', fontSize:11, lineHeight:16 },
});

// ── Main app ──
function AppInner() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <PlayerProvider>
          <StatusBar style="light" backgroundColor={colors.bgBase} />
          <AppNavigator />
        </PlayerProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppInner />
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgBase },
});
