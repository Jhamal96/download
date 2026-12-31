import { Tabs } from 'expo-router/js-tabs';
import { View } from 'react-native';
import { GlassScene } from '@/components/Glass';
import { TabBar } from '@/components/TabBar';
import { useTheme } from '@/lib/theme';

/* Android's own tab bar is flat Material, so the bar here is a native glass view that floats over the screens.
   iOS uses the system bar: see _layout.ios.tsx. */
export default function TabsLayout() {
  const { c } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <GlassScene scene="screens" style={{ flex: 1 }}>
        <Tabs tabBar={() => null} screenOptions={{ headerShown: false, animation: 'none', sceneStyle: { backgroundColor: c.bg } }}>
          <Tabs.Screen name="index" />
          <Tabs.Screen name="apps" />
          <Tabs.Screen name="dashboard" />
        </Tabs>
      </GlassScene>
      <TabBar scene="screens" />
    </View>
  );
}
