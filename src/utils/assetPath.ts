/**
 * Resolves static assets placed inside `public/` against Vite's BASE_URL (`'/'`).
 */
export function assetUrl(relativePath: string): string {
  const clean = relativePath.replace(/^\/+/, '');
  const base =
    typeof import.meta !== 'undefined' && import.meta.env && typeof import.meta.env.BASE_URL === 'string'
      ? import.meta.env.BASE_URL
      : '/';
  return base.endsWith('/') ? `${base}${clean}` : `${base}/${clean}`;
}
