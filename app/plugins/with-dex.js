// Samsung DeX: a sensible first window size, mouse-only use, and a redraw when the phone is docked.
// React Native keeps the old scale if it handles a density change itself, so Android recreates the screen instead.
const { withAndroidManifest, AndroidConfig } = require('expo/config-plugins');

module.exports = (config) =>
  withAndroidManifest(config, (c) => {
    const manifest = c.modResults.manifest;
    manifest['uses-feature'] = [
      ...(manifest['uses-feature'] ?? []),
      { $: { 'android:name': 'android.hardware.touchscreen', 'android:required': 'false' } },
    ];
    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(c.modResults);
    app.$['android:resizeableActivity'] = 'true';
    const activity = AndroidConfig.Manifest.getMainActivityOrThrow(c.modResults);
    const changes = new Set((activity.$['android:configChanges'] ?? '').split('|').filter(Boolean));
    changes.delete('density');
    for (const k of ['smallestScreenSize', 'screenSize', 'screenLayout', 'orientation', 'keyboard', 'keyboardHidden', 'navigation', 'touchscreen', 'uiMode']) changes.add(k);
    activity.$['android:configChanges'] = [...changes].join('|');
    activity.layout = [
      {
        $: {
          'android:defaultWidth': '1100dp',
          'android:defaultHeight': '720dp',
          'android:gravity': 'center',
          'android:minWidth': '360dp',
          'android:minHeight': '480dp',
        },
      },
    ];
    return c;
  });
