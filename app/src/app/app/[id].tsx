import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { Get } from '@/components/Get';
import { CloseButton, Sheet } from '@/components/Sheet';
import { AppTile, Rule, T } from '@/components/ui';
import { best, day, fact, has, label, size, useCatalog, type App, type Where } from '@/lib/catalog';
import { space, useTheme } from '@/lib/theme';

const ways: Where[] = ['android', 'windows', 'mac', 'web'];

export default function AppSheet() {
  const { c } = useTheme(), store = useCatalog(), { id } = useLocalSearchParams<{ id: string }>();
  const app = store.apps.find((a) => a.id === id);
  if (!app) return (
    <Sheet>
      <View style={{ flexDirection: 'row', gap: space.l, alignItems: 'center' }}><T style={{ flex: 1 }}>This app is no longer listed.</T><CloseButton /></View>
    </Sheet>
  );
  const first = best(app), rows = ways.filter((w) => has(app, w)).sort((a, b) => Number(b === first) - Number(a === first));
  const info = (a: App, w: Where) => {
    if (w === 'web') return 'Runs in your browser. You can install it from there.';
    const file = a.files[w]!, f = fact(store, file);
    if (file.locked) return 'Needs a GitHub account with access.';
    const facts = [size(f.bytes), f.date && `updated ${day(f.date)}`].filter(Boolean).join(', ');
    return [file.notes, facts].filter(Boolean).map((p) => (p.endsWith('.') ? p : `${p}.`)).join(' ');
  };
  return (
    <Sheet>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.l }}>
        <AppTile icon={app.icon} color={app.color} size={68} />
        <View style={{ flex: 1 }}>
          <T accessibilityRole="header" kind="title" weight="strong">{app.name}</T>
          <T kind="small" color={c.muted}>{app.category}</T>
        </View>
        <CloseButton />
      </View>
      <T style={{ marginVertical: space.l }}>{app.description}</T>
      <Rule />
      {rows.map((w) => (
        <View key={w}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.l, paddingVertical: space.m }}>
            <View style={{ flex: 1 }}>
              <T weight="strong">{label[w]}</T>
              <T kind="small" color={c.muted}>{info(app, w)}</T>
            </View>
            <Get app={app} where={w} small kind={w === first ? 'primary' : 'quiet'} />
          </View>
          <Rule />
        </View>
      ))}
    </Sheet>
  );
}
