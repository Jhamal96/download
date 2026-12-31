import { Linking } from 'react-native';

export const openLink = (url: string): Promise<unknown> => Linking.openURL(url);
