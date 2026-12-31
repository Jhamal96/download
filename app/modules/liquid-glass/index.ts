import { requireNativeView } from 'expo';
import type { ComponentType } from 'react';
import type { ViewProps } from 'react-native';

export type NativePaneProps = ViewProps & {
  scene: string;
  radius: number;
  blur: number;
  rim: number;
  bend: number;
  tint: number;
  edge: number;
  backdrop: number;
};

/** Android only. iOS uses the system's own Liquid Glass through expo-glass-effect. */
export const NativeScene: ComponentType<ViewProps & { scene: string }> = requireNativeView('LiquidGlass', 'GlassSceneView');
export const NativePane: ComponentType<NativePaneProps> = requireNativeView('LiquidGlass', 'GlassPaneView');
