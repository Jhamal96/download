import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { FlatList, TextInput, View } from 'react-native';
import { Get } from '@/components/Get';
import { usePageInsets, usePageStyle } from '@/components/Page';
import { AppTile, Button, Icon, Press, Segmented, T } from '@/components/ui';
import { best, has, label, plural, useCatalog, type App, type Where } from '@/lib/catalog';
import { font, space, useTheme, useWide } from '@/lib/theme';

type Show = Where | 'all';
const order: Show[] = ['all', 'android', 'web', 'windows', 'mac'];
const notes: Record<Show, string> = {
  all: 'Most Android and desktop files are test builds. Your device may ask before it installs them.',
  android: 'Most of these are test builds. Your phone may ask before it installs them.',
  web: 'Open an app, then install it from your browser.',
  windows: 'These are test installers. Windows may ask before it runs them.',
  mac: 'These are test installers. macOS may ask before it opens them.',
};

export default function Apps() {
  const { c, isDark } = useTheme(), wide = useWide(), page = usePageStyle(), { gutter, top, bottom } = usePageInsets();
  const { apps } = useCatalog(), asked = useLocalSearchParams<{ show?: Show }>().show;
  const [show, setShow] = useState<Show>(asked ?? 'all'), [from, setFrom] = useState(asked), [text, setText] = useState('');
  if (asked !== from) { setFrom(asked); if (asked) setShow(asked); }
  const pick = (v: Show) => { setShow(v); if (asked) router.setParams({ show: undefined }); };
  const q = text.trim().toLowerCase();
  const shown = apps.filter((a) => has(a, show) && (!q || [a.name, a.description, a.category].some((v) => v.toLowerCase().includes(q))));

  return (
    <FlatList
      key={wide ? 2 : 1} numColumns={wide ? 2 : 1} columnWrapperStyle={wide ? { gap: space.xxl } : undefined}
      style={page} contentContainerStyle={{ paddingTop: top, paddingBottom: bottom, paddingHorizontal: gutter }} contentInsetAdjustmentBehavior="never"
      keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled" data={shown} keyExtractor={(a) => a.id}
      ListHeaderComponent={
        <View style={{ gap: space.l, paddingBottom: space.s }}>
          <T accessibilityRole="header" kind="h1" weight="bold">Apps</T>
          <View style={{ flexDirection: wide ? 'row' : 'column', gap: space.m, alignItems: wide ? 'center' : 'stretch' }}>
            <View style={[{ justifyContent: 'center' }, wide && { flex: 1 }]}>
              <TextInput
                value={text} onChangeText={setText} accessibilityLabel="Search apps" placeholder="Search by name or purpose" placeholderTextColor={c.muted} returnKeyType="search" autoCorrect={false}
                clearButtonMode="while-editing" selectionColor={c.blue} cursorColor={c.blue} keyboardAppearance={isDark ? 'dark' : 'light'}
                style={{ minHeight: 52, borderRadius: 26, borderWidth: 1, borderColor: c.line, backgroundColor: c.paper, color: c.ink, fontFamily: font.regular, fontSize: 16, paddingLeft: 52, paddingRight: 20 }}
              />
              <View style={{ position: 'absolute', left: 18, pointerEvents: 'none' }}><Icon name="search" color={c.muted} size={22} /></View>
            </View>
            <Segmented name="Show apps for" value={show} onChange={pick} options={order.map((k) => [k, k === 'all' ? 'All' : label[k], apps.filter((a) => has(a, k)).length] as const)} />
          </View>
          {shown.length > 0 && <T kind="small" color={c.muted} accessibilityLiveRegion="polite">{q ? `${plural(shown.length, 'app')} found. ` : ''}{notes[show]}</T>}
        </View>
      }
      renderItem={({ item }) => <Row app={item} show={show} />}
      ListEmptyComponent={
        <View style={{ paddingVertical: space.xxl, gap: space.l, alignItems: 'flex-start' }}>
          <T color={c.muted}>{q ? `No ${show === 'all' ? '' : `${label[show]} `}app matches “${text.trim()}”.` : 'No apps here yet.'}</T>
          <Button small kind="quiet" title="Show all apps" onPress={() => { setText(''); pick('all'); }} />
        </View>
      }
    />
  );
}

function Row({ app, show }: { app: App; show: Show }) {
  const { c } = useTheme(), wide = useWide(), where = show === 'all' ? best(app) : show;
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: space.m, borderBottomWidth: 1, borderColor: c.line, paddingVertical: space.l }, wide && { flex: 0.5 }]}>
      <Press accessibilityLabel={`${app.name}, details`} onPress={() => router.push(`/app/${app.id}`)} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.m }}>
        <AppTile icon={app.icon} color={app.color} />
        <View style={{ flex: 1 }}>
          <T weight="strong">{app.name}</T>
          <T kind="small" color={c.muted} numberOfLines={3}>{app.description}</T>
        </View>
      </Press>
      {where && <Get app={app} where={where} kind="quiet" small />}
    </View>
  );
}
