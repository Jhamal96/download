import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View, type PressableProps, type ScrollViewInstance, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import Animated, { cubicBezier, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming, Easing } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { icons } from '@/lib/icons';
import { font, space, type, useTheme } from '@/lib/theme';

export const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);
export const tick = () => { if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {}); };

export function T({ kind = 'body', weight = 'regular', color, style, ...props }: TextProps & { kind?: keyof typeof type; weight?: keyof typeof font; color?: string }) {
  const { c } = useTheme();
  const set: StyleProp<TextStyle> = [type[kind], { fontFamily: font[weight], color: color ?? c.ink }, style];
  return <Text style={set} {...props} />;
}

export function Icon({ name, color, size = 24, width = 1.8 }: { name: string; color: string; size?: number; width?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round">
      {(icons[name] ?? icons.grid).map((d) => <Path key={d} d={d} />)}
    </Svg>
  );
}

export function AppTile({ icon, color, size = 56, filled }: { icon: string; color: string; size?: number; filled?: boolean }) {
  const { c, isDark } = useTheme();
  let [ink, back] = c.hue[color] ?? c.hue.blue;
  if (filled) [ink, back] = [back, color === 'blue' && !isDark ? '#6480ea' : ink];
  return <View style={{ width: size, height: size, borderRadius: size * 0.24, backgroundColor: back, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} color={ink} size={size / 2} width={1.7} /></View>;
}

/* Tens of presses a day: 120 ms, 3%, feedback only. */
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
export function Press({ style, children, onPressIn, onPressOut, onFocus, onBlur, ...props }: Omit<PressableProps, 'style' | 'children'> & { style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const { c } = useTheme();
  const [down, setDown] = useState(false);
  const [ring, setRing] = useState(false);
  const reduced = useReducedMotion();
  return (
    <AnimatedPressable
      accessibilityRole="button" pressRetentionOffset={16} {...props}
      onPressIn={(e) => { setDown(true); onPressIn?.(e); }} onPressOut={(e) => { setDown(false); onPressOut?.(e); }}
      onFocus={(e) => { setRing(true); onFocus?.(e); }} onBlur={(e) => { setRing(false); onBlur?.(e); }}
      style={[style, s.press, down && (reduced ? s.dim : s.down), ring && Platform.OS === 'android' && { outlineWidth: 3, outlineColor: c.blue, outlineOffset: 2, outlineStyle: 'solid' }]}
    >
      {children}
    </AnimatedPressable>
  );
}

type ButtonKind = 'primary' | 'quiet' | 'onField' | 'veil';
export function Button({ title, kind = 'primary', small, ...props }: Omit<PressableProps, 'style' | 'children'> & { title: string; kind?: ButtonKind; small?: boolean }) {
  const { c } = useTheme();
  const [back, ink] = { primary: [c.blue, c.onBlue], quiet: [c.soft, c.blue], onField: [c.onField, c.fieldInk], veil: [c.veil, c.onField] }[kind];
  return (
    <Press {...props} style={[s.button, { backgroundColor: back }, small && s.small, props.disabled && { opacity: 0.6 }]}>
      <T weight="strong" color={ink} kind={small ? 'small' : 'body'} style={{ textAlign: 'center' }}>{title}</T>
    </Press>
  );
}

export function Segmented<K extends string>({ options, value, onChange, name }: { options: readonly (readonly [K, string, number?])[]; value: K; onChange: (k: K) => void; name: string }) {
  const { c, isDark } = useTheme();
  const scroll = useRef<ScrollViewInstance>(null);
  const [at, setAt] = useState<Record<string, { x: number; w: number }>>({});
  const [room, setRoom] = useState(0);
  const x = useSharedValue(0), w = useSharedValue(0), reduced = useReducedMotion();
  const spot = at[value];
  useEffect(() => {
    if (!spot) return;
    const ms = w.get() && !reduced ? 220 : 0;
    x.set(withTiming(spot.x, { duration: ms, easing: EASE_OUT }));
    w.set(withTiming(spot.w, { duration: ms, easing: EASE_OUT }));
    if (room) scroll.current?.scrollTo({ x: Math.max(0, spot.x + spot.w / 2 - room / 2), animated: ms > 0 });
  }, [spot, room, reduced, x, w]);
  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }], width: w.get() }));
  return (
    <ScrollView ref={scroll} horizontal showsHorizontalScrollIndicator={false} onLayout={(e) => setRoom(e.nativeEvent.layout.width)} style={{ flexGrow: 0, maxWidth: '100%', alignSelf: 'flex-start', borderRadius: 99, backgroundColor: c.track }} contentContainerStyle={{ padding: 4 }}>
      <Animated.View style={[s.thumb, { backgroundColor: isDark ? c.soft : c.paper }, thumb]} />
      {options.map(([k, text, n]) => (
        <Press key={k} accessibilityLabel={`${name}: ${text}`} accessibilityState={{ selected: k === value }} onPress={() => { if (k !== value) { tick(); onChange(k); } }}
          onLayout={(e) => { const { x: left, width } = e.nativeEvent.layout; setAt((o) => (o[k]?.x === left && o[k]?.w === width ? o : { ...o, [k]: { x: left, w: width } })); }} style={s.seg}>
          <T weight="strong" color={k === value ? c.blue : c.ink} kind="small">{text}{n != null && <T kind="small" color={c.muted}>  {n}</T>}</T>
        </Press>
      ))}
    </ScrollView>
  );
}

export const Rule = () => { const { c } = useTheme(); return <View style={{ height: 1, backgroundColor: c.line }} />; };

const s = StyleSheet.create({
  press: { transform: [{ scale: 1 }], transitionProperty: ['transform', 'opacity'], transitionDuration: '120ms', transitionTimingFunction: cubicBezier(0.23, 1, 0.32, 1) } as ViewStyle,
  down: { transform: [{ scale: 0.97 }] },
  dim: { opacity: 0.75 },
  button: { minHeight: 48, paddingHorizontal: 22, paddingVertical: 10, borderRadius: 99, alignItems: 'center', justifyContent: 'center' },
  small: { minHeight: 44, paddingHorizontal: space.l, paddingVertical: space.s },
  seg: { minHeight: 44, minWidth: 48, paddingHorizontal: space.l, borderRadius: 99, alignItems: 'center', justifyContent: 'center' },
  thumb: { position: 'absolute', left: 0, top: 4, bottom: 4, borderRadius: 99 },
});
