import { router } from 'expo-router';
import { useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { Get } from '@/components/Get';
import { usePageInsets, usePageStyle } from '@/components/Page';
import { toast } from '@/components/Toast';
import { AppTile, Button, Icon, Press, Rule, Segmented, T } from '@/components/ui';
import { allFiles, checkBuilds, checkedLine, day, fact, forget, label, newest, plural, size, targets, useCatalog, type FileRow, type Target } from '@/lib/catalog';
import { space, useTheme, useWide } from '@/lib/theme';

type Sort = 'date' | 'bytes' | 'count';

export default function Dashboard() {
  const { c } = useTheme(), wide = useWide(), page = usePageStyle(), { gutter, top, bottom } = usePageInsets();
  const store = useCatalog(), files = allFiles(store), latest = newest(store)[0];
  const refresh = async () => toast(await checkBuilds());
  return (
    <ScrollView style={page} contentInsetAdjustmentBehavior="never" contentContainerStyle={{ paddingTop: top, paddingBottom: bottom, paddingHorizontal: gutter, gap: space.xxl }}
      refreshControl={<RefreshControl refreshing={false} onRefresh={refresh} tintColor={c.blue} colors={[c.blue]} progressBackgroundColor={c.paper} progressViewOffset={top - 20} />}>
      <View style={{ gap: space.l, alignItems: 'flex-start' }}>
        <T accessibilityRole="header" kind="h1" weight="bold">Dashboard</T>
        <T color={c.muted} accessibilityLiveRegion="polite" style={{ maxWidth: 640 }}>
          {plural(store.apps.length, 'app')} and {plural(files.length, 'file')}. {latest ? `Newest build: ${latest.app.name}, ${day(latest.date!)}. ` : ''}{checkedLine(store)}
        </T>
        <Button small kind="quiet" disabled={store.loading} title={store.loading ? 'Checking GitHub' : 'Check for new builds'} onPress={refresh} />
      </View>
      <View style={{ flexDirection: wide ? 'row' : 'column', gap: wide ? space.xxxl : space.xxl }}>
        <View style={wide && { flex: 1.7 }}><Downloads /></View>
        <View style={wide && { flex: 1 }}><OnThisDevice /></View>
      </View>
      <Files rows={files} />
    </ScrollView>
  );
}

function Downloads() {
  const { c } = useTheme(), wide = useWide(), store = useCatalog();
  const rows = store.apps.map((app) => {
    const parts = targets.flatMap((t) => { const n = app.files[t] && fact(store, app.files[t]!).count; return n == null ? [] : [{ t, n }]; });
    return { app, parts, total: parts.reduce((s, p) => s + p.n, 0) };
  }).filter((r) => r.parts.length).sort((a, b) => b.total - a.total || a.app.name.localeCompare(b.app.name));
  const max = Math.max(1, ...rows.map((r) => r.total)), missing = store.apps.filter((a) => targets.some((t) => a.files[t])).length - rows.length;
  const why = store.loading ? ' yet. ' : store.failed || !store.checked ? ' because GitHub couldn’t be reached. ' : ' because the files aren’t counted by GitHub. ';
  return (
    <View style={{ gap: space.m }}>
      <T accessibilityRole="header" kind="title" weight="strong">Downloads by app</T>
      <View style={{ flexDirection: 'row', gap: space.l }}>
        {targets.map((t) => (
          <View key={t} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 11, height: 11, borderRadius: 3, backgroundColor: c[t] }} />
            <T kind="small" color={c.muted}>{label[t]}</T>
          </View>
        ))}
      </View>
      <View>
        {rows.map(({ app, parts, total }) => (
          <Press key={app.id} onPress={() => router.push(`/app/${app.id}`)} accessibilityLabel={`${app.name}: ${plural(total, 'download')}. ${parts.map((p) => `${label[p.t]} ${p.n}`).join(', ')}`}
            style={{ flexDirection: 'row', alignItems: 'center', gap: space.m, minHeight: 44 }}>
            <T kind="small" numberOfLines={1} style={{ width: wide ? 200 : 150 }}>{app.name}</T>
            <View style={{ flex: 1, flexDirection: 'row', gap: 2, height: 18, borderLeftWidth: 1, borderColor: c.line }}>
              {parts.filter((p) => p.n).map((p, i, all) => (
                <View key={p.t} style={{ width: `${(p.n / max) * 100}%`, minWidth: 3, flexShrink: 1, backgroundColor: c[p.t], ...(i === all.length - 1 && { borderTopRightRadius: 4, borderBottomRightRadius: 4 }) }} />
              ))}
            </View>
            <T kind="small" weight="strong" style={{ minWidth: 28, textAlign: 'right', fontVariant: ['tabular-nums'] }}>{total.toLocaleString()}</T>
          </Press>
        ))}
      </View>
      <T kind="small" color={c.muted}>{missing > 0 ? `${plural(missing, 'app')} ${missing === 1 ? 'has' : 'have'} no count here${why}` : ''}Counts come from GitHub releases.</T>
    </View>
  );
}

function OnThisDevice() {
  const { c } = useTheme(), store = useCatalog();
  const items = Object.entries(store.mine).flatMap(([key, m]) => {
    const [id, t] = key.split('/') as [string, Target], app = store.apps.find((a) => a.id === id), file = app?.files[t];
    return app && file ? [{ key, app, t, at: m.at, date: fact(store, file).date }] : [];
  }).sort((a, b) => b.at.localeCompare(a.at));
  return (
    <View style={{ gap: space.m }}>
      <T accessibilityRole="header" kind="title" weight="strong">On this device</T>
      {!items.length && (
        <View style={{ gap: space.l, alignItems: 'flex-start' }}>
          <T color={c.muted}>Apps you download here appear in this list, with a note when a newer build is out.</T>
          <Button small kind="quiet" title="Find an app" onPress={() => router.navigate('/apps')} />
        </View>
      )}
      <View>
        {items.map(({ key, app, t, at, date }) => {
          const fresh = date && date > at;
          return (
            <View key={key}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.m, paddingVertical: space.m }}>
                <AppTile icon={app.icon} color={app.color} size={44} />
                <View style={{ flex: 1 }}>
                  <T weight="strong">{app.name}</T>
                  <T kind="small" color={c.muted}>{fresh ? `New build from ${day(date)}` : `${label[t]}, downloaded ${day(at)}`}</T>
                </View>
                {fresh ? <Get app={app} where={t} small /> : (
                  <Press accessibilityLabel={`Remove ${app.name} from this list`} onPress={() => toast(`${app.name} removed from this list.`, ['Undo', forget(key)])} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name="x" color={c.muted} />
                  </Press>
                )}
              </View>
              <Rule />
            </View>
          );
        })}
      </View>
    </View>
  );
}

function Files({ rows }: { rows: FileRow[] }) {
  const { c } = useTheme(), wide = useWide();
  const [sort, setSort] = useState<Sort>('date'), [all, setAll] = useState(false);
  const sorted = [...rows].sort((a, b) => {
    const x = a[sort], y = b[sort];
    if (x == null || y == null) return Number(x == null) - Number(y == null) || a.app.name.localeCompare(b.app.name);
    return (x < y ? 1 : x > y ? -1 : 0) || a.app.name.localeCompare(b.app.name);
  });
  return (
    <View style={{ gap: space.m }}>
      <T accessibilityRole="header" kind="title" weight="strong">Files</T>
      <Segmented name="Sort files" value={sort} onChange={setSort} options={[['date', 'Newest'], ['bytes', 'Largest'], ['count', 'Most downloads']]} />
      <View>
        {sorted.slice(0, all ? undefined : 8).map((f) => {
          const when = f.date ? day(f.date) : f.file.locked ? 'Private' : 'Date unknown', got = f.count == null ? '' : plural(f.count, 'download');
          return (
            <View key={`${f.app.id}/${f.target}`}>
              <Press onPress={() => router.push(`/app/${f.app.id}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: space.l, minHeight: 60, paddingVertical: space.s }}>
                <View style={{ flex: 1 }}>
                  <T weight="strong">{f.app.name}</T>
                  <T kind="small" color={c.muted}>{[label[f.target], when, !wide && got].filter(Boolean).join(', ')}</T>
                </View>
                {wide && <T kind="small" color={c.muted} style={{ width: 130, textAlign: 'right' }}>{got}</T>}
                <T kind="small" style={{ minWidth: 72, textAlign: 'right', fontVariant: ['tabular-nums'] }}>{size(f.bytes) ?? 'Size unknown'}</T>
              </Press>
              <Rule />
            </View>
          );
        })}
      </View>
      {rows.length > 8 && <View style={{ alignItems: 'flex-start' }}><Button small kind="quiet" title={all ? 'Show fewer' : `Show all ${rows.length} files`} onPress={() => setAll(!all)} /></View>}
    </View>
  );
}
