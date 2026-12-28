// Point d'entrée de la navigation : une pile d'écrans (Stack) qui contient
// les onglets, plus l'écran de détail d'une séance par-dessus.
import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { Colors } from '@/constants/theme';
import { AppProvider } from '@/lib/store';

const theme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: Colors.background, card: Colors.background, primary: Colors.accent },
};

export default function RootLayout() {
  return (
    <AppProvider>
      <ThemeProvider value={theme}>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerTintColor: Colors.text, headerStyle: { backgroundColor: Colors.background }, headerShadowVisible: false, headerTitleStyle: { fontWeight: '500' } }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="seance/[semaine]/[jour]" options={{ title: 'Séance', headerBackTitle: 'Muscu' }} />
          <Stack.Screen name="programme/editer" options={{ title: 'Programme', headerBackTitle: 'Retour' }} />
          <Stack.Screen name="exercice/[nom]" options={{ title: 'Fiche exercice', headerBackTitle: 'Séance' }} />
          <Stack.Screen name="crossfit/[semaine]/[jour]" options={{ title: 'WOD', headerBackTitle: 'CrossFit' }} />
          <Stack.Screen name="hyrox/[semaine]/[jour]" options={{ title: 'HYROX', headerBackTitle: 'HYROX' }} />
          <Stack.Screen name="crossfit/chrono" options={{ title: 'Chrono WOD', headerBackTitle: 'Retour' }} />
        </Stack>
      </ThemeProvider>
    </AppProvider>
  );
}
