import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Text, StyleSheet, Platform } from 'react-native';

import colors from '../theme/colors';
import SearchScreen from '../screens/SearchScreen';
import LibraryScreen from '../screens/LibraryScreen';
import DownloadsScreen from '../screens/DownloadsScreen';
import PlayerScreen from '../screens/PlayerScreen';
import FloatingPlayer from '../components/FloatingPlayer';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background:  colors.bgBase,
    card:        colors.bgElevated,
    text:        colors.text1,
    border:      colors.border,
    notification:colors.accent,
  },
};

// Minimal geometric icons — thin Unicode symbols, no emoji
const TAB_ICONS: Record<string, { on: string; off: string }> = {
  Search:    { on: '◎', off: '○' },
  Library:   { on: '♥', off: '♡' },
  Downloads: { on: '↓', off: '↓' },
};

function TabIcon({ name, focused }: { name: string; focused: boolean }) {
  const icon = TAB_ICONS[name] ?? { on: '·', off: '·' };
  return (
    <View style={[styles.tabIcon, focused && styles.tabIconActive]}>
      <Text style={[styles.tabIconText, focused && styles.tabIconTextActive]}>
        {focused ? icon.on : icon.off}
      </Text>
    </View>
  );
}

function TabLabel({ name, focused }: { name: string; focused: boolean }) {
  return (
    <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>
      {name}
    </Text>
  );
}

function TabsNavigator() {
  return (
    <View style={{ flex: 1 }}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarStyle: styles.tabBar,
          tabBarBackground: () => (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.tabBarBg }]} />
          ),
          tabBarIcon: ({ focused }) => <TabIcon name={route.name} focused={focused} />,
          tabBarLabel: ({ focused }) => <TabLabel name={route.name} focused={focused} />,
        })}
      >
        <Tab.Screen name="Search"    component={SearchScreen} />
        <Tab.Screen name="Library"   component={LibraryScreen} />
        <Tab.Screen name="Downloads" component={DownloadsScreen} />
      </Tab.Navigator>

      {/* Floating mini-player above tab bar */}
      <FloatingPlayer />
    </View>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Tabs"   component={TabsNavigator} />
        <Stack.Screen
          name="Player"
          component={PlayerScreen}
          options={{
            presentation: 'modal',
            animation: 'slide_from_bottom',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    elevation: 0,
    height: Platform.OS === 'ios' ? 80 : 60,
    paddingBottom: Platform.OS === 'ios' ? 20 : 8,
    backgroundColor: 'transparent',
  },
  tabIcon: {
    width: 36, height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIconActive: {
    backgroundColor: colors.accentDim,
  },
  tabIconText: { fontSize: 20, color: colors.text3 },
  tabIconTextActive: { color: colors.accent },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.text3,
    marginTop: -4,
  },
  tabLabelActive: { color: colors.accent },
});
