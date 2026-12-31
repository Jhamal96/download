// Over-the-air updates for the Expo app in app/. Installed apps ask here for the newest approved version.
// Merging to main publishes the update files on the app-latest release (see .github/workflows/app.yml).
export const RELEASE = 'https://github.com/Jhamal96/download/releases/download/app-latest';
const common = { 'expo-protocol-version': '1', 'expo-sfv-version': '0', 'cache-control': 'private, max-age=0' };

export async function appUpdate(request, base = RELEASE) {
  const platform = request.headers.get('expo-platform') ?? '', version = request.headers.get('expo-runtime-version') ?? '';
  if (!/^(android|ios)$/.test(platform) || !/^\d+\.\d+\.\d+$/.test(version)) return new Response('Bad request', { status: 400, headers: common });
  const found = await fetch(`${base}/update-${platform}-${version}.json`);
  if (found.status === 404) return new Response(null, { status: 204, headers: common }); // Nothing newer for this version.
  if (!found.ok) return new Response('Try again later', { status: 503, headers: common });
  return new Response(await found.text(), { headers: { ...common, 'content-type': 'application/expo+json; charset=utf-8' } });
}
