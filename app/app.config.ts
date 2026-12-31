import type { ExpoConfig } from 'expo/config';

// Tests point the app at a local update server. Real builds leave UPDATES_URL unset.
const testServer = process.env.UPDATES_URL;

const config: ExpoConfig = {
  name: 'AJD Downloads',
  slug: 'ajd-downloads',
  scheme: 'ajddownloads',
  // Raise the version whenever native code or a native package changes. An update only reaches apps with the same version.
  version: '1.1.0',
  runtimeVersion: { policy: 'appVersion' },
  orientation: 'default',
  icon: './assets/icon-1024.png',
  userInterfaceStyle: 'automatic',
  backgroundColor: '#f7f8fb',
  updates: {
    url: testServer ?? 'https://download.ajdapp.org/app-updates/manifest',
    checkAutomatically: 'ON_LOAD',
    fallbackToCacheTimeout: 0,
  },
  ios: {
    bundleIdentifier: 'org.ajdapp.downloads.app',
    supportsTablet: true,
    infoPlist: { CADisableMinimumFrameDurationOnPhone: true },
  },
  android: {
    package: 'org.ajdapp.downloads.app',
    // React Native only listens for the predictive back gesture on Android 16. On 13 to 15, turning it on makes Back close the app.
    predictiveBackGestureEnabled: false,
    versionCode: Number(process.env.VERSION_CODE ?? 1),
    adaptiveIcon: { backgroundColor: '#324fb3', foregroundImage: './assets/adaptive.png', monochromeImage: './assets/adaptive.png' },
  },
  web: { bundler: 'metro', output: 'single', favicon: './assets/icon-192.png' },
  plugins: [
    'expo-router',
    'expo-font',
    'expo-asset',
    ['expo-splash-screen', { backgroundColor: '#253d8c', image: './assets/adaptive.png', imageWidth: 180 }],
    ['expo-build-properties', { android: { usesCleartextTraffic: Boolean(testServer), buildArchs: process.env.BUILD_ARCHS?.split(',') ?? ['arm64-v8a', 'armeabi-v7a'], useLegacyPackaging: true } }],
    ['expo-navigation-bar', { enforceContrast: false }],
    './plugins/with-dex',
  ],
};

export default config;
