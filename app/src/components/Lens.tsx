import { useCallback, useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import type { App } from '@/lib/catalog';
import { useTheme } from '@/lib/theme';
import { GlassPane, GlassScene } from './Glass';
import { AppTile, Press, tick } from './ui';

type Spot = { x: number; y: number };
function nearest(spots: Spot[], x: number, y: number) {
  'worklet';
  let best = 0, far = Infinity;
  for (let i = 0; i < spots.length; i++) {
    const d = Math.hypot(spots[i].x - x, spots[i].y - y);
    if (d < far) { far = d; best = i; }
  }
  return best;
}

function Tile({ app, spot, side, reach, x, y, onPress, chosen }: { app: App; spot: Spot; side: number; reach: number; x: SharedValue<number>; y: SharedValue<number>; onPress: () => void; chosen: boolean }) {
  const reduced = useReducedMotion();
  const near = useAnimatedStyle(() => {
    if (reduced) return { transform: [{ scale: 1 }] };
    const d = Math.hypot(spot.x - x.get(), spot.y - y.get()) / reach, k = Math.max(0, 1 - d * d);
    return { transform: [{ scale: 1 + 0.16 * k * k }] };
  });
  return (
    <Animated.View style={[{ position: 'absolute', left: spot.x - side / 2, top: spot.y - side / 2 }, near]}>
      <Press accessibilityRole="radio" accessibilityLabel={app.name} accessibilityState={{ checked: chosen }} onPress={onPress} style={{ borderRadius: side * 0.24 }}>
        <AppTile icon={app.icon} color={app.color} size={side} filled />
      </Press>
    </Animated.View>
  );
}

/** The wall of apps with a glass lens. Drag or throw the lens onto an app, or tap the app. */
export function LensWall({ apps, chosen, onChoose, side }: { apps: App[]; chosen: number; onChoose: (i: number) => void; side: number }) {
  const { c } = useTheme();
  const gap = side * 0.24, step = side + gap, shift = side * 0.18, lens = side * 1.74;
  const spots = useMemo(() => apps.map((_, i) => {
    const row = Math.floor(i / 4), inRow = Math.min(4, apps.length - row * 4);
    return { x: shift + side / 2 + (i % 4) * step + ((4 - inRow) * step) / 2 + (row % 2 ? shift : -shift), y: gap + side / 2 + row * step };
  }), [apps, gap, shift, side, step]);
  const width = shift * 2 + 4 * side + 3 * gap, height = gap * 2 + Math.ceil(apps.length / 4) * step - gap;
  const home = spots[chosen] ?? spots[0];
  const x = useSharedValue(home.x), y = useSharedValue(home.y);
  const x0 = useSharedValue(0), y0 = useSharedValue(0), over = useSharedValue(chosen), held = useSharedValue(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (held.get()) return;
    over.set(chosen);
    if (reduced) { x.set(home.x); y.set(home.y); return; }
    x.set(withSpring(home.x, { duration: 400, dampingRatio: 1 }));
    y.set(withSpring(home.y, { duration: 400, dampingRatio: 1 }));
  }, [chosen, home, reduced, held, over, x, y]);

  const pick = useCallback((i: number) => { tick(); onChoose(i); }, [onChoose]);
  const pan = usePanGesture({
    minDistance: 0,
    onActivate: () => { 'worklet'; held.set(true); x0.set(x.get()); y0.set(y.get()); },
    onUpdate: (e) => {
      'worklet';
      const soft = (v: number, max: number) => (v < 0 ? v * 0.3 : v > max ? max + (v - max) * 0.3 : v);
      x.set(soft(x0.get() + e.translationX, width));
      y.set(soft(y0.get() + e.translationY, height));
      const i = nearest(spots, x.get(), y.get());
      if (i !== over.get()) { over.set(i); scheduleOnRN(pick, i); }
    },
    onDeactivate: (e) => {
      'worklet';
      const i = nearest(spots, x.get() + (e.velocityX / 1000) * 99, y.get() + (e.velocityY / 1000) * 99);
      x.set(withSpring(spots[i].x, { duration: 400, dampingRatio: 0.8, velocity: e.velocityX }));
      y.set(withSpring(spots[i].y, { duration: 400, dampingRatio: 0.8, velocity: e.velocityY }));
      held.set(false);
      if (i !== over.get()) { over.set(i); scheduleOnRN(pick, i); }
    },
  });
  const at = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() - lens / 2 }, { translateY: y.get() - lens / 2 }] }));

  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Choose an app" style={{ width, height, alignSelf: 'center' }}>
      <GlassScene scene="wall" style={StyleSheet.absoluteFill}>
        {apps.map((app, i) => (
          <Tile key={app.id} app={app} spot={spots[i]} side={side} reach={lens * 0.75} x={x} y={y} chosen={i === chosen} onPress={() => pick(i)} />
        ))}
      </GlassScene>
      <GestureDetector gesture={pan}>
        <Animated.View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={[{ position: 'absolute', left: 0, top: 0, width: lens, height: lens }, at]}>
          <GlassPane scene="wall" clear radius={lens / 2} backdrop={c.field} style={{ width: lens, height: lens }} />
        </Animated.View>
      </GestureDetector>
    </View>
  );
}
