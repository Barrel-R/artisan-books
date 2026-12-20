export const PUBLIC_CATALOG_TAG = 'gatinha-catalog';

export function cachePublicPage(headers: Headers) {
  headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
  headers.set('Vercel-CDN-Cache-Control', 'public, max-age=60');
  headers.set('Vercel-Cache-Tag', PUBLIC_CATALOG_TAG);

  return () => {
    headers.set('Cache-Control', 'no-store');
    headers.delete('Vercel-CDN-Cache-Control');
    headers.delete('Vercel-Cache-Tag');
  };
}
