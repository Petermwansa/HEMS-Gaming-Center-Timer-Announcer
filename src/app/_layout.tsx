import '../../global.css';
import '@/lib/interop';

import {
  Orbitron_400Regular,
  Orbitron_500Medium,
  Orbitron_700Bold,
  Orbitron_900Black,
  useFonts,
} from '@expo-google-fonts/orbitron';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { AlarmManager } from '@/components/AlarmManager';
import { SplashOverlay } from '@/components/SplashOverlay';
import { initAudio } from '@/lib/announcer';
import { setupNotifications } from '@/lib/notifications';
import { colors } from '@/lib/theme';

// Keep the native splash up until fonts are ready; then our animated intro takes over.
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Orbitron_400Regular, Orbitron_500Medium, Orbitron_700Bold, Orbitron_900Black });
  const [introDone, setIntroDone] = useState(false);

  useEffect(() => {
    setupNotifications().catch((e) => console.warn(e));
    initAudio();
  }, []);

  if (!fontsLoaded) return null;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
          animation: 'fade',
        }}>
        <Stack.Screen name="index" />
        <Stack.Screen
          name="new"
          options={{ presentation: 'modal', animation: 'slide_from_bottom', gestureEnabled: false }}
        />
        <Stack.Screen name="timer/[id]" options={{ animation: 'slide_from_right' }} />
      </Stack>
      <AlarmManager />
      {!introDone && <SplashOverlay onDone={() => setIntroDone(true)} />}
    </View>
  );
}