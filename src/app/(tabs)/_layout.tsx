// Barre d'onglets en bas de l'écran.
import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Themes } from '@/constants/theme';

export default function TabsLayout() {
  // Pas de barre de titre : chaque écran affiche son propre titre, sous la barre d'état.
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: Colors.background, paddingTop: insets.top },
        tabBarActiveTintColor: Colors.accent,
        tabBarInactiveTintColor: Colors.textSecondary,
        tabBarStyle: { backgroundColor: Colors.background, borderTopColor: Colors.border },
        tabBarLabelStyle: { fontSize: 10, fontWeight: '500' },
        headerStyle: { backgroundColor: Colors.background },
        headerShadowVisible: false,
        headerTitleStyle: { fontWeight: '500' },
        headerTintColor: Colors.text,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Muscu',
          tabBarIcon: ({ color, size }) => <Ionicons name="barbell-outline" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="hyrox"
        options={{
          title: 'HYROX',
          tabBarActiveTintColor: Themes.hyrox.accent,
          tabBarIcon: ({ color, size }) => <Ionicons name="stopwatch-outline" color={color} size={size} />,
        }}
      />
      {/* CrossFit masqué (29/12/2026) : le code et les données sont gardés. */}
      <Tabs.Screen
        name="crossfit"
        options={{
          href: null,
          title: 'CrossFit',
          tabBarActiveTintColor: Themes.crossfit.accent,
          tabBarIcon: ({ color, size }) => <Ionicons name="flash-outline" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="corps"
        options={{
          title: 'Corps',
          tabBarIcon: ({ color, size }) => <Ionicons name="body-outline" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="bilan"
        options={{
          title: 'Bilan',
          tabBarIcon: ({ color, size }) => <Ionicons name="stats-chart-outline" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="profil"
        options={{
          title: 'Profil',
          tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}
