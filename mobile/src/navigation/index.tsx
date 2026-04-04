import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Text, StyleSheet, Platform, useWindowDimensions } from 'react-native';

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

function TabIcon({ name, focused, compact }: { name: string; focused: boolean; compact?: boolean }) {
  const icon = TAB_ICONS[name] ?? { on: '·', off: '·' };
  return (
    <View style={[
      styles.tabIcon,
      compact && styles.tabIconCompact,
      focused && styles.tabIconActive,
    ]}>
      <Text style={[
        styles.tabIconText,
        compact && styles.tabIconTextCompact,
        focused && styles.tabIconTextActive,
      ]}>
        {focused ? icon.on : icon.off}
      </Text>
    </View>
  );
}

function TabLabel({ name, focused, compact }: { name: string; focused: boolean; compact?: boolean }) {
  return (
    <Text style={[
      styles.tabLabel,
      compact && styles.tabLabelCompact,
      focused && styles.tabLabelActive,
    ]}>
      {name}
    </Text>
  );
}

function TabsNavigator() {
  const { width } = useWindowDimensions();
  const isWeb = Platform.OS === 'web';
  const isTablet = isWeb && width >= 720 && width <= 1024;
  const compact = isWeb && width <= 1100;

  return (
    <View style={{ flex: 1 }}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarStyle: [
            styles.tabBar,
            isWeb && styles.tabBarWeb,
            isTablet && styles.tabBarWebTablet,
          ],
          tabBarItemStyle: [
            styles.tabItem,
            isWeb && styles.tabItemWeb,
            isTablet && styles.tabItemWebTablet,
          ],
          tabBarLabelPosition: 'below-icon',
          tabBarBackground: () => (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.tabBarBg }]} />
          ),
          tabBarIcon: ({ focused }) => <TabIcon name={route.name} focused={focused} compact={compact} />,
          tabBarLabel: ({ focused }) => <TabLabel name={route.name} focused={focused} compact={compact} />,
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
  tabItem: {
    paddingTop: 6,
    paddingBottom: 6,
  },
  tabBarWeb: {
    height: 84,
    paddingBottom: 12,
    paddingTop: 6,
  },
  tabBarWebTablet: {
    height: 88,
    paddingBottom: 14,
    paddingTop: 8,
  },
  tabItemWeb: {
    paddingTop: 10,
    paddingBottom: 8,
  },
  tabItemWebTablet: {
    paddingTop: 12,
    paddingBottom: 10,
  },
  tabIcon: {
    width: 36, height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIconCompact: {
    width: 32,
    height: 32,
    borderRadius: 9,
  },
  tabIconActive: {
    backgroundColor: colors.accentDim,
  },
  tabIconText: { fontSize: 20, color: colors.text3 },
  tabIconTextCompact: { fontSize: 18 },
  tabIconTextActive: { color: colors.accent },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.text3,
    marginTop: 4,
  },
  tabLabelCompact: {
    fontSize: 9,
    marginTop: 4,
    lineHeight: 11,
  },
  tabLabelActive: { color: colors.accent },
});
