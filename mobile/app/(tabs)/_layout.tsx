/**
 * Tab Layout — Bottom navigation with 5 tabs
 * Custom styled tab bar with glow effects
 */

import { Tabs } from 'expo-router';
import { View, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, BorderRadius } from '../../theme';

type TabIconName = keyof typeof Ionicons.glyphMap;

const tabs: { name: string; title: string; icon: TabIconName; activeIcon: TabIconName }[] = [
  { name: 'dashboard', title: 'Dashboard', icon: 'grid-outline', activeIcon: 'grid' },
  { name: 'portfolio', title: 'Portfolio', icon: 'wallet-outline', activeIcon: 'wallet' },
  { name: 'daq', title: 'AI Advisor', icon: 'hardware-chip-outline', activeIcon: 'hardware-chip' },
  { name: 'news', title: 'News', icon: 'newspaper-outline', activeIcon: 'newspaper' },
  { name: 'analytics', title: 'Analytics', icon: 'bar-chart-outline', activeIcon: 'bar-chart' },
  { name: 'settings', title: 'Settings', icon: 'cog-outline', activeIcon: 'cog' },
];

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const tabBarHeight = 60 + insets.bottom;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: [
          styles.tabBar,
          {
            height: tabBarHeight,
            paddingBottom: Platform.OS === 'ios' ? insets.bottom : Math.max(insets.bottom, 8),
          }
        ],
        tabBarActiveTintColor: Colors.dark.primary,
        tabBarInactiveTintColor: Colors.dark.tabInactive,
        tabBarLabelStyle: styles.tabLabel,
        tabBarBackground: () => (
          <View style={styles.tabBarBg}>
            <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill} />
          </View>
        ),
      }}
    >
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ focused, color, size }) => (
              <View style={focused ? styles.activeIconWrap : undefined}>
                <Ionicons
                  name={focused ? tab.activeIcon : tab.icon}
                  size={focused ? 24 : 22}
                  color={color}
                />
                {focused && <View style={[styles.activeGlow, { backgroundColor: color }]} />}
              </View>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.dark.tabBar,
    borderTopWidth: 1,
    borderTopColor: Colors.dark.tabBarBorder,
    paddingTop: 8,
    position: 'absolute',
    elevation: 0,
    borderBottomWidth: 0,
  },
  tabBarBg: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.dark.tabBar,
    overflow: 'hidden',
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.3,
    marginTop: 2,
  },
  activeIconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeGlow: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: 18,
    opacity: 0.15,
  },
});
