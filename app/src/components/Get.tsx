import { openLink } from '@/lib/open';
import { fact, label, remember, size, useCatalog, type App, type Where } from '@/lib/catalog';
import { useWide } from '@/lib/theme';
import { toast } from './Toast';
import { Button } from './ui';

/** One button for every way to get an app: a file, a web app, or a private GitHub page. */
export function Get({ app, where, kind, small, long }: { app: App; where: Where; kind?: 'primary' | 'quiet' | 'onField'; small?: boolean; long?: boolean }) {
  const store = useCatalog(), wide = useWide();
  const file = where === 'web' ? null : app.files[where]!;
  const bytes = file && size(fact(store, file).bytes);
  const title = !file ? (long ? 'Open web app' : 'Open') : file.locked ? (long ? 'View on GitHub' : 'GitHub') : long ? `Download${wide ? ` for ${label[where]}` : ''}${bytes ? `, ${bytes}` : ''}` : 'Download';
  const say = !file ? `Open ${app.name} on the web` : file.locked ? `View ${app.name} for ${label[where]} on GitHub` : `Download ${app.name} for ${label[where]}`;
  const open = async () => {
    try {
      await openLink(file ? file.url : app.web!);
      if (file && !file.locked) { remember(app, where as Exclude<Where, 'web'>); toast(`${app.name} is downloading in your browser. It’s listed on your dashboard.`); }
    } catch { toast('Couldn’t open the link. Check that this device has a web browser.'); }
  };
  return <Button title={title} accessibilityLabel={say} kind={kind} small={small} onPress={open} />;
}
