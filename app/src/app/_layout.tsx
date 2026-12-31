import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { NavigationBar } from 'expo-navigation-bar';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ToastHost } from '@/components/Toast';
import { startCatalog } from '@/lib/catalog';
import { ThemeProvider, useTheme } from '@/lib/theme';
import { useAutoUpdate } from '@/lib/updates';

SplashScreen.preventAutoHideAsync().catch(() => {});
export const unstable_settings = { anchor: '(tabs)' };

function Screens() {
  const { c, isDark } = useTheme();
  useAutoUpdate();
  const sheet = Platform.OS === 'web'
    ? ({ presentation: 'transparentModal', animation: 'fade', contentStyle: { backgroundColor: 'transparent' } } as const)
    : ({ presentation: 'formSheet', sheetAllowedDetents: 'fitToContents', sheetGrabberVisible: true, sheetCornerRadius: 30, contentStyle: { backgroundColor: c.bg } } as const);
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <NavigationBar style={isDark ? 'dark' : 'light'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="app/[id]" options={sheet} />
        <Stack.Screen name="appearance" options={sheet} />
      </Stack>
      <ToastHost />
    </>
  );
}

export default function Root() {
  const [ready, failed] = useFonts({ Inter_400Regular, Inter_600SemiBold, Inter_700Bold });
  useEffect(() => { startCatalog(); }, []);
  useEffect(() => { if (ready || failed) SplashScreen.hideAsync().catch(() => {}); }, [ready, failed]);
  if (!ready && !failed) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider><Screens /></ThemeProvider>
    </GestureHandlerRootView>
  );
}
