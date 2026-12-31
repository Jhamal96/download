import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { space } from '@/lib/theme';
import type { Kids } from './Page';
export { CloseButton } from './SheetParts';

/** The platform's own sheet holds this content and handles dragging. */
export function Sheet({ children }: Kids) {
  const { bottom } = useSafeAreaInsets();
  return (
    <ScrollView nestedScrollEnabled>
      <View style={{ padding: space.xl, paddingBottom: space.xl + bottom, width: '100%', maxWidth: 640, alignSelf: 'center' }}>{children}</View>
    </ScrollView>
  );
}
