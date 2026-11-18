import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import * as SplashScreen from 'expo-splash-screen';
import {
  useFonts,
  HankenGrotesk_400Regular,
  HankenGrotesk_600SemiBold,
  HankenGrotesk_800ExtraBold,
} from '@expo-google-fonts/hanken-grotesk';
import { migrerBase } from '@/db/schema';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [pretes] = useFonts({
    HankenGrotesk_400Regular,
    HankenGrotesk_600SemiBold,
    HankenGrotesk_800ExtraBold,
  });

  useEffect(() => {
    if (pretes) SplashScreen.hideAsync();
  }, [pretes]);

  if (!pretes) return null;

  return (
    <SQLiteProvider databaseName="ferme.db" onInit={migrerBase}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="operation" options={{ presentation: 'modal' }} />
        <Stack.Screen name="evenement" options={{ presentation: 'modal' }} />
        <Stack.Screen name="ajouter" options={{ presentation: 'modal' }} />
      </Stack>
    </SQLiteProvider>
  );
}