import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { useTheme } from '@/lib/theme';

export type PaneProps = {
  /** The GlassScene this pane sits over. */
  scene: string;
  radius: number;
  /** Clear glass keeps what is behind it sharp, like a lens. */
  clear?: boolean;
  /** What is behind the scene, where the scene itself is see-through. */
  backdrop?: string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
};

/* iOS 26 draws real Liquid Glass and finds the content behind by itself. */
const real = isLiquidGlassAvailable() && isGlassEffectAPIAvailable();

export function GlassScene({ scene: _, ...props }: ViewProps & { scene: string }) {
  return <View {...props} />;
}

export function GlassPane({ radius, clear, style, children }: PaneProps) {
  const { c, isDark } = useTheme();
  if (!real)
    return <View style={[style, { borderRadius: radius, backgroundColor: clear ? undefined : c.paper, borderWidth: clear ? 2 : StyleSheet.hairlineWidth, borderColor: clear ? c.onField2 : c.line }]}>{children}</View>;
  return (
    <GlassView glassEffectStyle={clear ? 'clear' : 'regular'} isInteractive colorScheme={isDark ? 'dark' : 'light'} style={[style, { borderRadius: radius }]}>
      {children}
    </GlassView>
  );
}

/** Android only. Browsers have no system bars over the page. */
export const EdgeVeil = (_: { scene: string; height: number; side: 'top' | 'bottom' }) => null;
