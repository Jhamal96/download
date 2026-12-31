import type { Where } from './catalog';

export type Setup = 'android' | 'dex' | 'ios' | 'windows' | 'mac';
/* The same steps as the website. */
export const guide: Record<Setup, { name: string; where: Where; steps: [string, string][] }> = {
  android: { name: 'Android', where: 'android', steps: [['Download', 'Tap Download for the app you want.'], ['Open the file', 'Open it from your notifications or downloads. Your phone may ask you to allow installs from your browser.'], ['Install', 'Tap Install, then open the app.']] },
  dex: { name: 'Samsung DeX', where: 'android', steps: [['Download', 'The Android version runs in DeX, so choose Download for Android.'], ['Open the file', 'Find it in My Files, under Downloads. Allow installs from your browser if asked.'], ['Resize the window', 'Open the app from the DeX app list and drag its edges to fit your screen.']] },
  ios: { name: 'iPhone', where: 'web', steps: [['Open it in Safari', 'Choose Open for the app you want.'], ['Tap Share', 'The Share button is in Safari’s toolbar.'], ['Add to Home Screen', 'The app opens from its own icon after that.']] },
  windows: { name: 'Windows', where: 'windows', steps: [['Download', 'Choose the Windows version. These are test installers.'], ['Run the setup file', 'If Windows doesn’t recognize it, choose More info, then Run anyway.'], ['Open the app', 'Find it in the Start menu.']] },
  mac: { name: 'Mac', where: 'mac', steps: [['Download', 'Choose the Mac version. These are test installers.'], ['Drag to Applications', 'Open the disk image and move the app across.'], ['Allow it once', 'If macOS blocks it, go to System Settings, Privacy & Security, then Open Anyway.']] },
};
