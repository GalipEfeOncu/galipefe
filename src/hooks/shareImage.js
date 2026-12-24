/**
 * Share-image (og:image / twitter:image) rules used by both the client SEO hook
 * and the build-time prerender. Keep this file free of React and browser APIs.
 */
export const SITE_URL = 'https://www.galipefeoncu.com';

export const DEFAULT_SHARE_IMAGE = {
    url: `${SITE_URL}/assets/images/og-default.jpg`,
    width: 1200,
    height: 630,
    alt: 'Galip Efe Öncü',
};

/**
 * Turns a site-relative or absolute image into the absolute https URL that share
 * crawlers need. Returns null for values they cannot fetch, such as data: URLs.
 */
export function resolveShareImage(image) {
    if (typeof image !== 'string' || !image.trim()) return null;
    try {
        const url = new URL(image.trim(), `${SITE_URL}/`);
        return url.protocol === 'https:' ? url.href : null;
    } catch {
        return null;
    }
}
