import type { ReactNode } from 'react';
import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGutter, useTheme, useWide } from '@/lib/theme';

/** Room for the floating tab bar. On iOS the system adds its own. */
export function usePageInsets() {
  const inset = useSafeAreaInsets(), wide = useWide(), gutter = useGutter();
  const floats = Platform.OS !== 'ios';
  return { gutter, top: inset.top + (floats && wide ? 104 : 28), bottom: floats ? inset.bottom + (wide ? 48 : 112) : 32 };
}
export const usePageStyle = () => { const { c } = useTheme(); return { flex: 1, backgroundColor: c.bg } as const; };
export type Kids = { children: ReactNode };
