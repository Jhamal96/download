import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SystemUI from 'expo-system-ui';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme, useWindowDimensions } from 'react-native';

/* The site's tokens (index.html), so the app and download.ajdapp.org read as one product. */
const light = {
  bg: '#f7f8fb', paper: '#ffffff', ink: '#17213a', muted: '#59657e', line: '#dfe4ee', blue: '#324fbd', onBlue: '#ffffff', soft: '#e9edfb', track: '#e8ebf3',
  field: '#253d8c', onField: '#ffffff', onField2: '#ced8ff', fieldInk: '#253d8c', veil: '#435899',
  glass: 'rgba(236,240,250,0.62)', glassEdge: 'rgba(255,255,255,0.95)', thumb: 'rgba(255,255,255,0.86)',
  android: '#3f5fd6', windows: '#c8702a', mac: '#1f9484',
  hue: {
    rose: ['#b5647d', '#fceef1'], green: ['#378261', '#e8f5ee'], blue: ['#4c69c2', '#eaf0ff'], orange: ['#b56b31', '#fff0e4'],
    purple: ['#8060bf', '#f1ebfc'], slate: ['#566379', '#edf0f5'], teal: ['#2b8075', '#e6f6f3'],
  } as Record<string, [string, string]>,
};
const dark: typeof light = {
  ...light,
  bg: '#101622', paper: '#1c2434', ink: '#e8ecf8', muted: '#a5afc5', line: '#2c3549', blue: '#aabaff', onBlue: '#101a3d', soft: '#293552', track: '#222b3d',
  field: '#1b2d6b', veil: '#3b4a80',
  glass: 'rgba(30,39,60,0.62)', glassEdge: 'rgba(214,225,255,0.42)', thumb: 'rgba(170,186,255,0.22)',
  android: '#6f8bf5', windows: '#cf7a35', mac: '#23a08f',
  hue: {
    rose: ['#f0a9bd', '#472934'], green: ['#8fd3b2', '#1e3f31'], blue: ['#b0c0ff', '#2a3763'], orange: ['#f3b584', '#4a301d'],
    purple: ['#ccb4ff', '#3a2d5b'], slate: ['#c0cada', '#333e51'], teal: ['#8bd8cc', '#1b423d'],
  },
};
const black: typeof light = {
  ...dark,
  bg: '#000000', paper: '#101010', ink: '#f2f4fa', muted: '#a9b0bf', line: '#262626', soft: '#1f2436', track: '#17191f', field: '#0b1434', veil: '#2e3654',
  glass: 'rgba(22,22,26,0.66)',
};

export const space = { xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 40, xxxl: 72 };
export const type = {
  small: { fontSize: 14, lineHeight: 20 },
  body: { fontSize: 16, lineHeight: 24 },
  lead: { fontSize: 19, lineHeight: 26 },
  title: { fontSize: 22, lineHeight: 27, letterSpacing: -0.33 },
  h2: { fontSize: 28, lineHeight: 32, letterSpacing: -0.7 },
  h1: { fontSize: 40, lineHeight: 43, letterSpacing: -1.1 },
};
export const font = { regular: 'Inter_400Regular', strong: 'Inter_600SemiBold', bold: 'Inter_700Bold' };

export type Look = 'system' | 'light' | 'dark' | 'black';
export const looks: [Look, string][] = [['system', 'System'], ['light', 'Light'], ['dark', 'Dark'], ['black', 'Black']];
const KEY = 'ajd-download-theme';
const Theme = createContext({ c: light, isDark: false, look: 'system' as Look, setLook: (_: Look) => {} });

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [look, set] = useState<Look>('system');
  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => { if (looks.some(([k]) => k === v)) set(v as Look); }).catch(() => {});
  }, []);
  const now = look === 'system' ? (system === 'dark' ? 'dark' : 'light') : look;
  const c = now === 'black' ? black : now === 'dark' ? dark : light;
  useEffect(() => { SystemUI.setBackgroundColorAsync(c.bg).catch(() => {}); }, [c]);
  const value = useMemo(() => ({
    c, isDark: now !== 'light', look,
    setLook: (v: Look) => { set(v); AsyncStorage.setItem(KEY, v).catch(() => {}); },
  }), [c, now, look]);
  return <Theme value={value}>{children}</Theme>;
}
export const useTheme = () => useContext(Theme);

/** Laptop-size windows: Samsung DeX, tablets on their side, desktop browsers. */
export const useWide = () => useWindowDimensions().width >= 860;
export const useGutter = () => {
  const { width } = useWindowDimensions();
  return Math.max(20, Math.min(48, width * 0.05), (width - 1160) / 2);
};
