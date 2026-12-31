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
      tint={int(clear ? 'rgba(255,255,255,0.05)' : c.glass)} blur={clear ? 0 : 7} rim={clear ? 30 : 18} bend={clear ? 30 : 14}
    >
      {children}
    </NativePane>
  );
}
