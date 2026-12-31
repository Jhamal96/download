# AJD App Downloads

A central home for Android APKs and installable web apps at https://download.ajdapp.org/.

`index.html` contains the interface. `worker.js` serves the page from the Cloudflare Worker, and `wrangler.jsonc` configures the Worker and custom domain. Cloudflare Workers Builds is connected to this repository and deploys pushes to `main`.

The app list is read from the `apps` table of the dedicated `download` Supabase project using its public, read-only key. Row-level security only exposes published records; visitors cannot edit the catalog. The small backup list in `index.html` is used if the cloud is unreachable and should be updated if the catalog changes. No Supabase secret or service-role key belongs in this repository.

To update listings, edit the Supabase `apps` table. APK links from private GitHub repositories remain restricted and are labeled accordingly. Web-app installation must be started from the target app's own origin; this page opens the corresponding app and provides device-specific directions.

## Design and updates

The page has three tabs: Home (`#home`), Apps (`#apps`) and Dashboard (`#dashboard`). Each app opens at `#app-<id>`. All colors, type sizes and spacing are tokens at the top of `index.html`. Liquid Glass is always on and is used only for controls that float over content. Chromium browsers, including the Android app, also bend the backdrop; others show frosted glass. It turns solid when the device asks for reduced transparency or more contrast.

The dashboard reads sizes, dates and download counts from GitHub's public releases API in the visitor's browser and keeps them for 30 minutes. `copy` in `index.html` holds the numbers shown when GitHub can't be reached. "On this device" is stored only in that browser.

To review a change, run `node scripts/preview.mjs <folder>` and publish the folder as an artifact. After it is approved, merge to `main`. Cloudflare deploys the page, and the website, installed web app and Android app all load it on the next open. Copies that are already open compare `/version` and offer a reload. The Android APK only needs a new build when something under `android/` changes.

## TVoS updates

`public/tvos/` holds the newest TVoS apps. The installed apps read `tv.json` and `phone.json` there to find a newer version. The short address https://download.ajdapp.org/tv downloads the TV app, for the Downloader app on Android TV, and https://download.ajdapp.org/tvos-phone downloads the phone app.

## Couchlist

`public/couchlist/Couchlist-Android.apk` is the Couchlist Android app. Its repository is private, so the file is served from here. To update it, replace the file. Cloudflare refuses files over 25 MiB, so build it with `-Pexpo.useLegacyPackaging=true`, which compresses the native libraries.

## AJD Downloads app

`app/` is the Expo app for Android and iOS. It shows the same catalog, tokens and copy as the website. On iOS the tabs are the system tab bar, which iOS 26 draws in Liquid Glass. Android has no system Liquid Glass, so `app/modules/liquid-glass` draws it natively: blur, a bent rim and light under the finger on Android 13 and newer, blur on Android 12, and a near-solid tint before that.

To change it, edit `app/`, run `npm run preview -- <folder>` there, and publish the folder as an artifact. Merging to `main` is the approval. `.github/workflows/app.yml` then publishes two things on the `app-latest` release:

- `AJD-Downloads-Android.apk`, also at https://download.ajdapp.org/app.
- An over-the-air update. Installed apps ask `/app-updates/manifest` when they open, download it quietly and offer a restart.

Raise `version` in `app/app.config.ts` when native code or a native package changes. An update only reaches apps with the same version, so those people need the new APK.

Pull requests run `app/scripts/device-test.sh` on an emulator. It opens every screen, applies a real update and keeps the screenshots.

The APK is signed with the standard Expo test key, so a new APK installs over the old one. That key is public. Use a private key before sharing the app widely. Switching keys means uninstalling once.
