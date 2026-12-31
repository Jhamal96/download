import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform as RN } from 'react-native';
import { useSyncExternalStore } from 'react';

const GH = 'https://github.com/Jhamal96/';
const PROJECT = 'https://xqqqahpaunoqpitvhrlw.supabase.co';
const PUBLIC_KEY = 'sb_publishable_Xk_EpFWRq3oiK1nwJlIn8A_TOAaM_lI';

type Row = {
  id: string; name: string; description: string; category: string; web_url: string | null; icon: string; color: string;
  github_private?: boolean; downloads: { url: string; notes?: string; steps?: string; prerelease?: boolean }[];
};
export type Target = 'android' | 'windows' | 'mac';
export type Where = Target | 'web';
export type AppFile = { url: string; notes: string; steps?: string | null; locked: boolean };
export type App = { id: string; name: string; description: string; category: string; icon: string; color: string; web: string | null; files: Partial<Record<Target, AppFile>> };
export type Fact = { bytes?: number; date?: string; count?: number };
export type FileRow = Fact & { app: App; target: Target; file: AppFile };

/* A read-only copy keeps the app useful offline. Keep it the same as `saved` in index.html. */
const saved: Row[] = [
  {id:'couchlist',name:'Couchlist',description:'Keep track of the movies and series you watch, and see each series in order.',category:'Entertainment',web_url:'https://couchlist.ajdapp.org/',icon:'film',color:'rose',downloads:[{url:'https://download.ajdapp.org/couchlist/Couchlist-Android.apk',notes:'Android test build for 64-bit phones.',prerelease:true}]},
  {id:'household-finance',name:'Household Finance',description:'Keep your household budget, spending, and shared finances in one place.',category:'Finance',web_url:'https://finance.ajdapp.org/',icon:'wallet',color:'green',downloads:[{url:GH+'Finances/releases/download/android-preview/Household-Finance-Android.apk',notes:'Android debug-preview app for testing.'}]},
  {id:'getaway-crew',name:'Getaway',description:'Plan a group trip and see what everyone owes.',category:'Travel',web_url:'https://getaway.ajdapp.org/',icon:'route',color:'teal',downloads:[{url:'https://getaway.ajdapp.org/download/Getaway.apk',notes:'Version 1.0.0 test build for Android 8 or newer. Installs beside the older Getaway Crew app.',steps:'https://getaway.ajdapp.org/download/',prerelease:true}]},
  {id:'ajd-photos',name:'AJD’s Photos',description:'Open your private gallery, choose photos for editing and download your finished images.',category:'Photography',web_url:'https://photos.ajdapp.org/',icon:'camera',color:'purple',downloads:[{url:GH+'download/releases/download/desktop-latest/AJD-Photos-Android.apk',notes:'Android debug build. Opens the gallery in a browser tab.',prerelease:true}]},
  {id:'break-tracker',name:'Break Tracker',description:'Track your breaks and bring a little more balance to your workday.',category:'Productivity',web_url:'https://tracker.ajdapp.org/',icon:'clock',color:'blue',downloads:[{url:GH+'Break-Tracker/releases/download/android-build-22/Break-Tracker-Android.apk',notes:'Android debug APK for testing.'}]},
  {id:'nibblespot',name:'NibbleSpot',description:'Find your next favorite place to eat and explore something delicious.',category:'Lifestyle',web_url:'https://restaurant.ajdapp.org/',icon:'food',color:'orange',downloads:[{url:GH+'Restaurant/releases/download/android-build-5/NibbleSpot-Android.apk',notes:'Android debug APK for testing.'}]},
  {id:'study-timer',name:'Study Timer',description:'Make room for focused work, gentle breaks, and a calmer study day.',category:'Productivity',web_url:'https://studytimer.ajdapp.org/',icon:'flower',color:'rose',downloads:[{url:GH+'Study-Tracker/releases/download/android-latest/Study-Timer-Android.apk',notes:'Debug APK for testing.',prerelease:true}]},
  {id:'repairs-store',name:"AJD's Wireless Repairs Store",description:'Browse products, view photos, and send a purchase request.',category:'Shopping',web_url:'https://repair.ajdapp.org/store',icon:'bag',color:'purple',downloads:[{url:GH+'Repair-Tracker/releases/download/store-android-latest/AJD-Wireless-Repairs-Store.apk',notes:'Customer store app.',prerelease:true}]},
  {id:'repairs-admin',name:"AJD's Wireless Repairs Admin",description:'Manage repairs, inventory, and your wireless repair business.',category:'Business',web_url:'https://repair.ajdapp.org/',icon:'tool',color:'slate',downloads:[{url:GH+'Repair-Tracker/releases/download/android-latest/AJD-Wireless-Repairs-Admin.apk',notes:'Android admin app.',prerelease:true}]},
  {id:'ajd-photos-studio',name:'AJD’s Photos Studio',description:'Manage client galleries, review selections and deliver edits. Owner sign-in required.',category:'Photography',web_url:'https://photos.ajdapp.org/admin/',icon:'camera',color:'blue',downloads:[{url:GH+'download/releases/download/desktop-latest/AJD-Photos-Studio-Android.apk',notes:'Debug build. Opens Studio in a browser tab.',prerelease:true}]},
  {id:'ajd-hub',name:'AJD App Hub',description:'Your everyday apps and useful links, together in one home.',category:'Utilities',web_url:'https://www.ajdapp.org/',github_private:true,icon:'grid',color:'teal',downloads:[]},
  {id:'ajd-downloads',name:'AJD App Downloads',description:'Find and download your AJD apps in one place.',category:'Utilities',web_url:null,icon:'down',color:'blue',downloads:[{url:GH+'download/releases/download/android-latest/AJD-App-Downloads-Android.apk',notes:'Android debug test build',prerelease:true}]}
];
/* Desktop installers live beside each app's code: [repository, file name, needs GitHub access]. */
const desktop: Record<string, [string, string, boolean?]> = {
  'ajd-photos-studio':['download','AJD-Photos-Studio'],'ajd-photos':['download','AJD-Photos'],'study-timer':['Study-Tracker','Study-Timer'],
  'household-finance':['Finances','Household-Finance'],'break-tracker':['Break-Tracker','Break-Tracker'],'nibblespot':['Restaurant','NibbleSpot'],
  'repairs-admin':['Repair-Tracker','AJD-Wireless-Repairs'],'ajd-hub':['My-link-hub','AJD-Hub',true]
};
/* Release facts copied from GitHub on 31 December 2026: bytes, date, downloads. Live numbers replace them. */
const D = 'download/desktop-latest/', copyDate = '2026-12-31T01:30:00Z';
type Facts = Record<string, [number, string?, number?]>;
const copy: Facts = {
  [D+'AJD-Photos-Android.apk']:[1213569,'2026-12-26T05:08:13Z',1],[D+'AJD-Photos-macOS.dmg']:[223392428,'2026-12-26T05:08:19Z',1],[D+'AJD-Photos-Windows-Setup.exe']:[121536080,'2026-12-26T05:08:26Z',1],
  [D+'AJD-Photos-Studio-Android.apk']:[1213593,'2026-12-26T05:14:56Z',0],[D+'AJD-Photos-Studio-macOS.dmg']:[223395753,'2026-12-26T05:15:02Z',0],[D+'AJD-Photos-Studio-Windows-Setup.exe']:[121536459,'2026-12-26T05:15:10Z',0],
  'download/android-latest/AJD-App-Downloads-Android.apk':[9547,'2026-10-26T23:41:23Z',9]
};
const hosted: Facts = { 'https://download.ajdapp.org/couchlist/Couchlist-Android.apk': [19062320], 'https://getaway.ajdapp.org/download/Getaway.apk': [16676] };

export const targets: Target[] = ['android', 'windows', 'mac'];
export const label: Record<Where, string> = { android: 'Android', web: 'Web', windows: 'Windows', mac: 'Mac' };

/* ---------- Store ---------- */
type Mine = Record<string, { at: string }>;
type State = { apps: App[]; live: Facts; mine: Mine; checked: string | null; loading: boolean; failed: number };
const https = (v?: string | null) => (v && /^https:\/\/[^\s]+$/.test(v) ? v : null);

function shape(rows: Row[]): App[] {
  return rows.map((r) => {
    const files: App['files'] = {};
    const apk = (Array.isArray(r.downloads) ? r.downloads : []).find((d) => https(d.url) && /\.apk(?:[?#]|$)/i.test(d.url));
    if (apk) files.android = { url: apk.url, notes: apk.notes ?? '', steps: https(apk.steps), locked: !!r.github_private };
    const d = desktop[r.id];
    if (d) for (const [k, end] of [['windows', '-Windows-Setup.exe'], ['mac', '-macOS.dmg']] as const)
      files[k] = { url: d[2] ? `${GH}${d[0]}/releases/tag/desktop-latest` : `${GH}${d[0]}/releases/download/desktop-latest/${d[1]}${end}`, notes: 'Test installer.', locked: !!d[2] };
    return { id: String(r.id), name: r.name || 'App', description: r.description || '', category: r.category || '', icon: r.icon, color: r.color, web: https(r.web_url), files };
  });
}

let state: State = { apps: shape(saved), live: {}, mine: {}, checked: null, loading: false, failed: 0 };
const listeners = new Set<() => void>();
const set = (next: Partial<State>) => { state = { ...state, ...next }; listeners.forEach((l) => l()); };
const keep = (key: string, value: unknown) => { AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {}); };
export const useCatalog = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => state, () => state);

/* ---------- Questions about the catalog ---------- */
const keyOf = (url: string) => /^https:\/\/github\.com\/Jhamal96\/([^/]+)\/releases\/download\/([^/]+)\/([^/?#]+)/.exec(url)?.slice(1).join('/') ?? '';
export function fact(s: State, file: AppFile): Fact {
  const r = s.live[keyOf(file.url)] ?? copy[keyOf(file.url)] ?? hosted[file.url];
  return r ? { bytes: r[0], date: r[1], count: r[2] } : {};
}
export const allFiles = (s: State): FileRow[] =>
  s.apps.flatMap((app) => targets.flatMap((target) => { const file = app.files[target]; return file ? [{ app, target, file, ...fact(s, file) }] : []; }));
export const has = (app: App, w: Where | 'all') => (w === 'all' ? true : w === 'web' ? !!app.web : !!app.files[w]);
export const newest = (s: State) => allFiles(s).filter((f) => f.date).sort((a, b) => b.date!.localeCompare(a.date!));

export const device: Where | 'ios' = RN.OS === 'ios' ? 'ios' : RN.OS === 'web' ? webDevice() : 'android';
function webDevice(): Where | 'ios' {
  const ua = typeof navigator === 'undefined' ? '' : navigator.userAgent;
  return /iPhone|iPad/.test(ua) ? 'ios' : /Android/.test(ua) ? 'android' : /Win/.test(ua) ? 'windows' : /Mac/.test(ua) ? 'mac' : 'web';
}
/** The version to offer first on this device. */
export function best(app: App): Where | null {
  if (device !== 'ios' && device !== 'web' && app.files[device]?.locked === false) return device;
  if (app.web) return 'web';
  return targets.find((t) => app.files[t]) ?? null;
}

/* ---------- Words ---------- */
export const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
export const size = (b?: number) => (b == null ? null : b < 1e6 ? `${Math.max(1, Math.round(b / 1e3))} KB` : b < 1e7 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.round(b / 1e6)} MB`);
export const day = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', ...(d.getFullYear() !== new Date().getFullYear() && { year: 'numeric' }) });
};
export const checkedLine = (s: State) =>
  s.checked ? `Checked ${day(s.checked)} at ${new Date(s.checked).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}.` : `Showing the copy saved ${day(copyDate)}.`;

/* ---------- Loading ---------- */
async function json(url: string, headers: Record<string, string>) {
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 10000);
  try {
    const r = await fetch(url, { headers, signal: stop.signal });
    if (!r.ok) throw new Error(String(r.status));
    return await r.json();
  } finally { clearTimeout(timer); }
}

type Asset = { name: string; size: number; updated_at: string; download_count: number };
/** Asks GitHub for sizes, dates and download counts. Resolves to what to tell the person. */
export async function checkBuilds(): Promise<string> {
  if (state.loading) return 'Still checking GitHub.';
  set({ loading: true });
  const repos = [...new Set(allFiles(state).filter((f) => !f.file.locked).map((f) => keyOf(f.file.url).split('/')[0]).filter(Boolean))];
  let failed = 0;
  const next: Facts = {};
  await Promise.all(repos.map(async (repo) => {
    try {
      const releases: { tag_name: string; assets?: Asset[] }[] = await json(`https://api.github.com/repos/Jhamal96/${encodeURIComponent(repo)}/releases?per_page=100`, { accept: 'application/vnd.github+json' });
      for (const r of releases) for (const a of r.assets ?? []) next[`${repo}/${r.tag_name}/${a.name}`] = [a.size, a.updated_at, a.download_count];
    } catch { failed++; }
  }));
  if (failed < repos.length) {
    const live = { ...state.live, ...next }, checked = new Date().toISOString();
    set({ live, checked, failed, loading: false });
    keep('ajd-releases', { at: checked, failed, data: live });
    return failed ? 'Some builds couldn’t be checked. Try again in a few minutes.' : 'Builds are up to date.';
  }
  set({ loading: false, failed });
  return 'Couldn’t reach GitHub. Showing the saved copy.';
}

let started = false;
export async function startCatalog() {
  if (started) return;
  started = true;
  const [mine, releases] = await Promise.all(['ajd-library', 'ajd-releases'].map(async (k) => {
    try { return JSON.parse((await AsyncStorage.getItem(k)) ?? 'null'); } catch { return null; }
  }));
  set({ ...(mine && { mine }), ...(releases?.data && { live: releases.data, checked: releases.at, failed: releases.failed ?? 0 }) });
  if (!state.checked || Date.now() - Date.parse(state.checked) > 30 * 60e3) checkBuilds();
  try {
    const rows: Row[] = await json(`${PROJECT}/rest/v1/apps?select=id,name,description,category,web_url,github_private,icon,color,downloads,published,sort_order&published=eq.true&order=sort_order.asc`, { apikey: PUBLIC_KEY });
    if (!Array.isArray(rows) || !rows.length) return;
    const bare = (u: string | null) => (u ?? '').replace(/\/$/, '');
    for (const e of saved)
      if (['ajd-photos', 'ajd-photos-studio', 'couchlist'].includes(e.id) && !rows.some((a) => a.id === e.id || bare(a.web_url) === bare(e.web_url))) rows.push(e);
    set({ apps: shape(rows) });
  } catch { /* The saved list stays. */ }
}

/* ---------- What this device has downloaded ---------- */
export function remember(app: App, target: Target) {
  const mine = { ...state.mine, [`${app.id}/${target}`]: { at: new Date().toISOString() } };
  set({ mine }); keep('ajd-library', mine);
}
export function forget(key: string) {
  const { [key]: old, ...mine } = state.mine;
  set({ mine }); keep('ajd-library', mine);
  return () => { const back = { ...state.mine, [key]: old }; set({ mine: back }); keep('ajd-library', back); };
}
