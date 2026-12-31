import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { space, useTheme, useWide } from '@/lib/theme';
import { Button, T } from './ui';

type Note = { id: number; text: string; act?: [string, () => void]; stay?: boolean };
let show: (n: Note) => void = () => {};
let last = 0;
export const toast = (text: string, act?: Note['act'], stay?: boolean) => show({ id: ++last, text, act, stay });

const enter = FadeInDown.duration(260);
const leave = FadeOutDown.duration(180);

export function ToastHost() {
  const { c } = useTheme();
  const [note, setNote] = useState<Note | null>(null);
  const { bottom } = useSafeAreaInsets();
  const wide = useWide(), reduced = useReducedMotion();
  useEffect(() => { show = setNote; return () => { show = () => {}; }; }, []);
  useEffect(() => {
    if (!note || note.stay) return;
    const t = setTimeout(() => setNote(null), 6000);
    return () => clearTimeout(t);
  }, [note]);
  return (
    <View style={[s.host, { pointerEvents: 'box-none', bottom: bottom + (wide ? 28 : 96) }]}>
      {note && (
        <Animated.View key={note.id} entering={reduced ? undefined : enter} exiting={reduced ? undefined : leave} accessibilityLiveRegion="polite" style={[s.note, !note.act && { paddingRight: 22 }, { backgroundColor: c.ink }]}>
          <T kind="small" color={c.bg} style={{ flexShrink: 1 }}>{note.text}</T>
          {note.act && <Button small kind="quiet" title={note.act[0]} onPress={() => { setNote(null); note.act?.[1](); }} />}
        </Animated.View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  host: { position: 'absolute', left: space.l, right: space.l, alignItems: 'center' },
  note: { flexDirection: 'row', alignItems: 'center', gap: space.m, minHeight: 56, maxWidth: 480, borderRadius: 28, paddingLeft: 22, paddingRight: 8, paddingVertical: 6 },
});
