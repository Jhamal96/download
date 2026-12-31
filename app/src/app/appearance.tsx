import { View } from 'react-native';
import { CloseButton, Sheet } from '@/components/Sheet';
import { Icon, Press, Rule, T, tick } from '@/components/ui';
import { looks, space, useTheme } from '@/lib/theme';

export default function Appearance() {
  const { c, look, setLook } = useTheme();
  return (
    <Sheet>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: space.s }}>
        <T accessibilityRole="header" kind="title" weight="strong" style={{ flex: 1 }}>Appearance</T>
        <CloseButton />
      </View>
      {looks.map(([k, name], i) => (
        <View key={k}>
          {i > 0 && <Rule />}
          <Press accessibilityRole="radio" accessibilityState={{ checked: look === k }} onPress={() => { tick(); setLook(k); }} style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center' }}>
            <T weight={look === k ? 'strong' : 'regular'} style={{ flex: 1 }}>{name}</T>
            {look === k && <Icon name="check" color={c.blue} width={2.2} />}
          </Press>
        </View>
      ))}
    </Sheet>
  );
}
