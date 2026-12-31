/* A review artifact runs in a frame that blocks window.open, but follows a real link. */
export async function openLink(url: string) {
  const a = document.createElement('a');
  a.href = url; a.target = '_blank'; a.rel = 'noopener';
  a.click();
}
