// Barre d'onglets en bas de l'écran.
import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Themes } from '@/constants/theme';

export default function TabsLayout() {
  // Pas de barre de titre : chaque écran affiche son propre titre, sous la barre d'état.
  const insets = useSafeAreaInsets();
  // Sous la barre d'onglets, iPhone réserve ~34 px pour la barre d'accueil : c'est
  // trop d'espace vide. On n'en garde qu'une partie (la barre d'accueil reste dégagée).
  const basEcran = insets.bottom > 0 ? Math.max(8, Math.round(insets.bottom * 0.5)) : 6;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: Colors.background, paddingTop: insets.top },
        tabBarActiveTintColor: Colors.accent,
        tabBarInactiveTintColor: Colors.textSecondary,
        tabBarStyle: {
          backgroundColor: Colors.background,
          borderTopColor: Colors.border,
          height: 54 + basEcran,
          paddingTop: 6,
          paddingBottom: basEcran,
        },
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
        name="crossfit"
        options={{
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
