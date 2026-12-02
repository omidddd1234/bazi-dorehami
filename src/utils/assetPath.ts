/**
 * Resolves static assets placed inside `public/` so they work reliably across:
 * - Vite dev server (`BASE_URL = '/'`)
 * - Static production build with `base: './'` (`BASE_URL = './'`)
 * - Android Capacitor WebView (`https://localhost/`, `capacitor://`, or `file://`)
 */
export function assetUrl(relativePath: string): string {
  const clean = relativePath.replace(/^\/+/, '');
  const base =
    typeof import.meta !== 'undefined' && import.meta.env && typeof import.meta.env.BASE_URL === 'string'
      ? import.meta.env.BASE_URL
      : './';
  return base.endsWith('/') ? `${base}${clean}` : `${base}/${clean}`;
}
