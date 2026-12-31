import { router } from 'expo-router';
import { useTheme } from '@/lib/theme';
import { Icon, Press } from './ui';

export const closeSheet = () => (router.canGoBack() ? router.back() : router.replace('/'));

export function CloseButton() {
  const { c } = useTheme();
  return (
    <Press accessibilityLabel="Close" onPress={closeSheet} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: c.track }}>
      <Icon name="x" color={c.muted} size={22} />
    </Press>
  );
}
