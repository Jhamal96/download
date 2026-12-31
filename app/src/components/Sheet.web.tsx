import { useEffect } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { space, useTheme, useWide } from '@/lib/theme';
import type { Kids } from './Page';
import { closeSheet } from './SheetParts';
export { CloseButton } from './SheetParts';

/* The browser has no system sheet, so the preview draws one. */
export function Sheet({ children }: Kids) {
  const { c } = useTheme(), wide = useWide();
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') closeSheet(); };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, []);
  return (
    <View style={{ flex: 1, justifyContent: wide ? 'center' : 'flex-end', alignItems: 'center' }}>
      <Pressable accessibilityLabel="Close" onPress={closeSheet} style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(8,13,32,0.42)' }} />
      <View role="dialog" aria-modal style={{ width: '100%', maxWidth: wide ? 540 : undefined, maxHeight: '88%', backgroundColor: c.bg, borderRadius: 30, ...(!wide && { borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }) }}>
        <ScrollView style={{ flexGrow: 0 }} contentContainerStyle={{ padding: space.xl }}>{children}</ScrollView>
      </View>
    </View>
  );
}
