import { router, useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Image, ScrollView, useWindowDimensions, View } from 'react-native';
import { Get } from '@/components/Get';
import { LensWall } from '@/components/Lens';
import { usePageInsets, usePageStyle } from '@/components/Page';
import { AppTile, Button, Icon, Press, Rule, Segmented, T } from '@/components/ui';
import { best, day, device, has, label, newest, plural, size, useCatalog, type App } from '@/lib/catalog';
import { guide, type Setup } from '@/lib/guide';
import { openLink } from '@/lib/open';
import { space, useTheme, useWide } from '@/lib/theme';
import { useVersion } from '@/lib/updates';

const setups = (Object.keys(guide) as Setup[]).map((k) => [k, guide[k].name] as const);

export default function Home() {
  const { c } = useTheme(), wide = useWide(), page = usePageStyle(), focused = useIsFocused();
  const { gutter, top, bottom } = usePageInsets(), { width } = useWindowDimensions();
  const store = useCatalog(), version = useVersion();
  const [hero, setHero] = useState(0), [past, setPast] = useState(false);
  const [id, setId] = useState('nibblespot');
  const [setup, setSetup] = useState<Setup>(device === 'web' ? 'android' : device);
  const chosen = Math.max(0, store.apps.findIndex((a) => a.id === id)), app = store.apps[chosen];
  const column = wide ? (width - gutter * 2) * 0.46 : width - gutter * 2;
  const side = Math.min(wide ? 104 : 84, column / 5.08);
  const steps = guide[setup], count = store.apps.filter((a) => has(a, steps.where)).length;
  const seen = new Set<string>(), builds = newest(store).filter((f) => !seen.has(f.app.id) && seen.add(f.app.id)).slice(0, 4);

  return (
    <ScrollView style={page} contentContainerStyle={{ paddingBottom: bottom }} contentInsetAdjustmentBehavior="never"
      scrollEventThrottle={32} onScroll={(e) => { const now = e.nativeEvent.contentOffset.y > hero - 40; if (now !== past) setPast(now); }}>
      {focused && !past && <StatusBar style="light" />}
      <View onLayout={(e) => setHero(e.nativeEvent.layout.height)} style={{ backgroundColor: c.field, paddingTop: top, paddingBottom: space.xxl, paddingHorizontal: gutter, gap: space.xl }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.m }}>
          <Image source={require('../../../assets/icon-192.png')} style={{ width: 36, height: 36, borderRadius: 9 }} accessibilityIgnoresInvertColors />
          <T weight="strong" color={c.onField} style={{ flex: 1 }}>AJD App Downloads</T>
          <Press accessibilityLabel="Appearance" onPress={() => router.push('/appearance')} style={{ width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: c.veil }}>
            <Icon name="look" color={c.onField} size={22} />
          </Press>
        </View>
        <View style={{ flexDirection: wide ? 'row' : 'column', gap: wide ? space.xxl : space.xl, alignItems: wide ? 'center' : 'stretch' }}>
          <View style={[{ gap: space.xl }, wide && { flex: 1 }]}>
            <View style={{ gap: space.m }}>
              <T accessibilityRole="header" kind="h1" weight="bold" color={c.onField} style={{ maxWidth: 420 }}>Every AJD app, ready to install</T>
              <T kind="lead" color={c.onField2} style={{ maxWidth: 440 }}>Drag the glass onto an app to get the version for your device.</T>
            </View>
            {wide && <Picked app={app} />}
          </View>
          <LensWall apps={store.apps} chosen={chosen} onChoose={(i) => setId(store.apps[i].id)} side={side} />
          {!wide && <Picked app={app} />}
        </View>
      </View>

      <View style={{ paddingHorizontal: gutter, paddingTop: space.xxxl, gap: space.xl }}>
        <T accessibilityRole="header" kind="h2" weight="bold">How to install on your device</T>
        <Segmented name="Your device" options={setups} value={setup} onChange={setSetup} />
        <View style={{ flexDirection: wide ? 'row' : 'column', gap: wide ? space.xxl : space.xl }}>
          {steps.steps.map(([title, text]) => (
            <View key={title} style={[{ gap: space.xs }, wide && { flex: 1 }]}>
              <T kind="title" weight="strong">{title}</T>
              <T color={c.muted}>{text}</T>
            </View>
          ))}
        </View>
        <View style={{ alignItems: 'flex-start' }}>
          <Button kind="quiet" title={`See ${plural(count, 'app')} for ${steps.where === 'web' ? 'the web' : label[steps.where]}`} onPress={() => router.navigate({ pathname: '/apps', params: { show: steps.where } })} />
        </View>
      </View>

      <View style={{ paddingHorizontal: gutter, paddingTop: space.xxxl }}>
        <T accessibilityRole="header" kind="h2" weight="bold" style={{ marginBottom: space.m }}>Newest builds</T>
        {builds.map((f) => (
          <View key={f.app.id}>
            <Press onPress={() => router.push(`/app/${f.app.id}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: space.l, paddingVertical: space.m }}>
              <AppTile icon={f.app.icon} color={f.app.color} size={48} />
              <View style={{ flex: 1 }}>
                <T weight="strong">{f.app.name}</T>
                <T kind="small" color={c.muted}>{label[f.target]}{f.bytes ? `, ${size(f.bytes)}` : ''}</T>
              </View>
              <T kind="small" color={c.muted}>{day(f.date!)}</T>
            </Press>
            <Rule />
          </View>
        ))}
        <View style={{ marginTop: space.xxl, gap: space.m, alignItems: 'flex-start' }}>
          <T kind="small" color={c.muted}>{version.line}</T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.m }}>
            {version.enabled && <Button small kind="quiet" disabled={version.busy} title={version.busy ? 'Checking' : 'Check for updates'} onPress={version.check} />}
            <Button small kind="quiet" title="Visit AJD App Hub" onPress={() => openLink('https://www.ajdapp.org/')} />
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

function Picked({ app }: { app: App }) {
  const { c } = useTheme(), where = best(app);
  return (
    <View style={{ gap: space.l, minHeight: 168 }} accessibilityLiveRegion="polite">
      <View style={{ gap: 6 }}>
        <T kind="title" weight="strong" color={c.onField}>{app.name}</T>
        <T color={c.onField2} style={{ maxWidth: 480 }}>{app.description}</T>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.m }}>
        {where && <Get app={app} where={where} kind="onField" long />}
        <Button kind="veil" title="All versions" onPress={() => router.push(`/app/${app.id}`)} />
      </View>
    </View>
  );
}
