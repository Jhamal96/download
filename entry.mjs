// The Worker's front door: the Expo app's addresses first, then the website in worker.js.
import { appUpdate, RELEASE } from './app-updates.mjs';
import site from './worker.js';

export default {
  fetch(request, env, context) {
    const { pathname } = new URL(request.url);
    if (pathname === '/app-updates/manifest') return appUpdate(request);
    if (pathname === '/app') return new Response(null, { status: 302, headers: { location: `${RELEASE}/AJD-Downloads-Android.apk`, 'cache-control': 'no-store' } });
    return site.fetch(request, env, context);
  },
};
