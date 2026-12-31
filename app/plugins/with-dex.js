// Samsung DeX: a sensible first window size, mouse-only use, and no restart when the phone is docked.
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
    AndroidConfig.Manifest.addMetaDataItemToMainApplication(app, 'com.samsung.android.keepalive.density', 'true');
    const activity = AndroidConfig.Manifest.getMainActivityOrThrow(c.modResults);
    const changes = new Set((activity.$['android:configChanges'] ?? '').split('|').filter(Boolean));
    for (const k of ['density', 'smallestScreenSize', 'screenSize', 'screenLayout', 'orientation', 'keyboard', 'keyboardHidden', 'navigation', 'touchscreen', 'uiMode']) changes.add(k);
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
