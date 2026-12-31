import { router, usePathname } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { useTheme, useWide } from '@/lib/theme';
import { GlassPane } from './Glass';
import { Icon, Press, T, tick } from './ui';

const tabs = [['/', 'home', 'Home'], ['/apps', 'apps', 'Apps'], ['/dashboard', 'dashboard', 'Dashboard']] as const;
const PAD = 5;

/** The floating glass bar for Android and the web preview: at the bottom on phones, at the top on DeX and tablets. Drag the thumb or tap. */
export function TabBar({ scene }: { scene: string }) {
  const { c } = useTheme();
  const wide = useWide(), { width: screen } = useWindowDimensions(), inset = useSafeAreaInsets();
  const path = usePathname(), last = useRef(0);
  const found = tabs.findIndex(([href]) => href === path);
  // A sheet over the tabs has its own address. Keep the tab beneath it selected.
  const [held, setHeld] = useState(0);
  if (found >= 0 && found !== held) setHeld(found);
  const now = found >= 0 ? found : held;

  const width = wide ? 408 : Math.min(340, screen - 36), cell = (width - PAD * 2) / tabs.length, height = wide ? 42 : 54;
  const x = useSharedValue(now * cell), from = useSharedValue(0), grown = useSharedValue(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    const jump = reduced || last.current !== cell;
    last.current = cell;
    x.set(jump ? now * cell : withSpring(now * cell, { duration: 300, dampingRatio: 1 }));
  }, [now, cell, reduced, x]);

  const go = (i: number) => { if (i !== now) { tick(); router.navigate(tabs[i][0]); } };
  const pan = usePanGesture({
    activeOffsetX: [-8, 8],
    onActivate: () => { 'worklet'; from.set(x.get()); grown.set(withSpring(1, { duration: 250, dampingRatio: 1 })); },
    onUpdate: (e) => {
      'worklet';
      const end = cell * (tabs.length - 1), to = from.get() + e.translationX;
      x.set(to < 0 ? to * 0.2 : to > end ? end + (to - end) * 0.2 : to);
    },
    onDeactivate: (e) => {
      'worklet';
      const aim = x.get() + (e.velocityX / 1000) * 99, i = Math.max(0, Math.min(tabs.length - 1, Math.round(aim / cell)));
      grown.set(withSpring(0, { duration: 350, dampingRatio: 0.8 }));
      x.set(withSpring(i * cell, { duration: 350, dampingRatio: 0.8, velocity: e.velocityX }));
      scheduleOnRN(go, i);
    },
  });
  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }, { scaleX: 1 + grown.get() * 0.07 }, { scaleY: 1 + grown.get() * 0.14 }] }));

  return (
    <View style={[s.place, wide ? { top: inset.top + 18 } : { bottom: inset.bottom + 14 }]}>
      <GestureDetector gesture={pan}>
        <View collapsable={false}>
          <GlassPane scene={scene} radius={(height + PAD * 2) / 2} style={{ width, height: height + PAD * 2 }}>
            <Animated.View style={[{ position: 'absolute', left: PAD, top: PAD, width: cell, height, borderRadius: height / 2, backgroundColor: c.thumb }, thumb]} />
            <View accessibilityRole="tablist" style={{ flexDirection: 'row', padding: PAD }}>
              {tabs.map(([href, icon, text], i) => {
                const on = i === now;
                return (
                  <Press key={href} accessibilityRole="tab" accessibilityLabel={text} accessibilityState={{ selected: on }} onPress={() => go(i)}
                    style={[{ width: cell, height, borderRadius: height / 2, alignItems: 'center', justifyContent: 'center', gap: wide ? 8 : 1 }, wide && { flexDirection: 'row' }]}>
                    <Icon name={icon} size={wide ? 20 : 23} color={on ? c.blue : c.ink} />
                    <T kind="small" weight="strong" maxFontSizeMultiplier={1.2} color={on ? c.blue : c.ink} style={!wide && { fontSize: 13, lineHeight: 17 }}>{text}</T>
                  </Press>
                );
              })}
            </View>
          </GlassPane>
        </View>
      </GestureDetector>
    </View>
  );
}

const s = StyleSheet.create({ place: { position: 'absolute', left: 0, right: 0, alignItems: 'center', pointerEvents: 'box-none' } });
