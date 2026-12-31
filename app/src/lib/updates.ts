import Constants from 'expo-constants';
import * as Updates from 'expo-updates';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { toast } from '@/components/Toast';
import { day } from './catalog';

/** Over-the-air updates. The app checks on launch and when it comes back, downloads quietly, then asks before restarting. */
export function useAutoUpdate() {
  const { isUpdatePending } = Updates.useUpdates();
  const checked = useRef(0);
  useEffect(() => {
    if (!Updates.isEnabled) return;
    checked.current = Date.now();
    const watch = AppState.addEventListener('change', (now) => {
      if (now !== 'active' || Date.now() - checked.current < 15 * 60e3) return;
      checked.current = Date.now();
      fetchUpdate().catch(() => {});
    });
    return () => watch.remove();
  }, []);
  useEffect(() => {
    if (isUpdatePending) toast('A new version is ready.', ['Restart', () => Updates.reloadAsync()], true);
  }, [isUpdatePending]);
}

async function fetchUpdate() {
  const found = await Updates.checkForUpdateAsync();
  if (found.isAvailable) await Updates.fetchUpdateAsync();
  return found.isAvailable;
}

export function useVersion() {
  const [busy, setBusy] = useState(false);
  const { createdAt } = Updates;
  const line = `Version ${Constants.expoConfig?.version ?? '1.0.0'}${createdAt ? `, updated ${day(createdAt.toISOString())}` : ''}`;
  const check = useCallback(async () => {
    setBusy(true);
    try {
      if (!(await fetchUpdate())) toast('You have the newest version.');
    } catch { toast('Couldn’t check for updates. Try again when you’re online.'); }
    setBusy(false);
  }, []);
  return { line, check, busy, enabled: Updates.isEnabled };
}
