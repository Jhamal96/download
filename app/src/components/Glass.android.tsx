import { processColor, type ViewProps } from 'react-native';
import { useTheme } from '@/lib/theme';
import { NativePane, NativeScene } from '../../modules/liquid-glass';
import type { PaneProps } from './Glass';

const int = (color: string) => processColor(color) as number;

export function GlassScene(props: ViewProps & { scene: string }) {
  return <NativeScene {...props} />;
}

/* Android has no system Liquid Glass, so modules/liquid-glass draws it: blur, a bent rim, and light under the finger. */
export function GlassPane({ scene, radius, clear, backdrop, style, children }: PaneProps) {
  const { c } = useTheme();
  return (
    <NativePane
      scene={scene} radius={radius} style={style} backdrop={int(backdrop ?? c.bg)} edge={int(clear ? 'rgba(255,255,255,0.8)' : c.glassEdge)}
      tint={int(clear ? 'rgba(255,255,255,0.05)' : c.glass)} blur={clear ? 0 : 7} rim={clear ? 14 : 18} bend={clear ? 10 : 14}
    >
      {children}
    </NativePane>
  );
}

/** Softens what scrolls under the clock at the top, or under the back, home and recents buttons at the bottom. */
export function EdgeVeil({ scene, height, side }: { scene: string; height: number; side: 'top' | 'bottom' }) {
  const { c } = useTheme();
  if (!height) return null;
  return (
    <NativePane
      scene={scene} radius={0} blur={9} rim={1} bend={0} backdrop={int(c.bg)} edge={0} tint={side === 'top' ? 0 : int(c.glass)}
      style={{ position: 'absolute', [side]: 0, left: 0, right: 0, height, pointerEvents: 'none' }}
    />
  );
}
