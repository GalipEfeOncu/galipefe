import { useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { localizedPath } from '../utils/localePath';
import { DEFAULT_SHARE_IMAGE, SITE_URL, resolveShareImage } from './shareImage';

/**
 * Reusable SEO hook to dynamically manage page-level metadata.
 * Uses vanilla DOM manipulation to remain dependency-free.
 * 
 * @param {Object} params
 * @param {string} [params.titleKey] - Translation key for document title
 * @param {string} [params.fullTitleKey] - Translation key for a complete title without the site-name suffix
 * @param {string} params.descriptionKey - Translation key for meta description
 * @param {string} [params.ogImage] - Optional site-relative or absolute https sharing image; data: URLs are ignored
 * @param {string} [params.ogImageAlt] - Alt text for ogImage
 * @param {boolean} [params.noIndex] - Prevent indexing for utility/error routes
 */
export default function useSEO({ titleKey, fullTitleKey, descriptionKey, title, description, canonicalPath, ogImage, ogImageAlt, noIndex = false }) {
    const { t, lang } = useLanguage();

    useEffect(() => {
        // 1. Update document title
        const pageTitle = title || (fullTitleKey
            ? t(fullTitleKey)
            : titleKey
                ? `${t(titleKey)} | Galip Efe Öncü`
                : 'Galip Efe Öncü | Portfolio');
        document.title = pageTitle;

        // 2. Resolve description text
        const pageDesc = description || (descriptionKey ? t(descriptionKey) : t('hero.desc'));

        // Helper to update or create meta tags
        const updateMeta = (selector, queryAttr, attrValue, content) => {
            let el = document.querySelector(selector);
            if (!el) {
                // Create if it doesn't exist to prevent errors
                el = document.createElement('meta');
                el.setAttribute(queryAttr, attrValue);
                document.head.appendChild(el);
            }
            el.setAttribute('content', content);
        };

        const updateLink = (selector, rel, href) => {
            let el = document.querySelector(selector);
            if (!el) {
                el = document.createElement('link');
                el.setAttribute('rel', rel);
                document.head.appendChild(el);
            }
            el.setAttribute('href', href);
        };

        const currentPath = canonicalPath ?? window.location.pathname;
        const normalizedPath = localizedPath(currentPath === '/' ? '/' : currentPath.replace(/\/+$/, ''), lang);
        const canonicalUrl = `${SITE_URL}${normalizedPath}`;

        // 3. Update Meta Description
        updateMeta('meta[name="description"]', 'name', 'description', pageDesc);
        updateMeta('meta[name="robots"]', 'name', 'robots', noIndex ? 'noindex, follow' : 'index, follow');
        if (noIndex) {
            document.querySelector('link[rel="canonical"]')?.remove();
            document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((link) => link.remove());
        } else {
            updateLink('link[rel="canonical"]', 'canonical', canonicalUrl);
            for (const alternateLang of ['en', 'tr', 'x-default']) {
                const linkLang = alternateLang === 'x-default' ? 'en' : alternateLang;
                let link = document.querySelector(`link[rel="alternate"][hreflang="${alternateLang}"]`);
                if (!link) {
                    link = document.createElement('link');
                    link.rel = 'alternate';
                    link.hreflang = alternateLang;
                    document.head.appendChild(link);
                }
                link.href = `${SITE_URL}${localizedPath(normalizedPath, linkLang)}`;
            }
        }

        // 4. Update Open Graph tags
        updateMeta('meta[property="og:title"]', 'property', 'og:title', pageTitle);
        updateMeta('meta[property="og:description"]', 'property', 'og:description', pageDesc);
        updateMeta('meta[property="og:url"]', 'property', 'og:url', noIndex ? SITE_URL : canonicalUrl);
        updateMeta('meta[property="og:site_name"]', 'property', 'og:site_name', 'Galip Efe Öncü');
        updateMeta('meta[property="og:locale"]', 'property', 'og:locale', lang === 'tr' ? 'tr_TR' : 'en_US');

        const customImage = resolveShareImage(ogImage);
        const image = customImage
            ? { url: customImage, alt: ogImageAlt || pageTitle }
            : DEFAULT_SHARE_IMAGE;
        // The prerendered size stays valid only while the image itself is unchanged.
        const imageChanged = document.querySelector('meta[property="og:image"]')?.getAttribute('content') !== image.url;
        updateMeta('meta[property="og:image"]', 'property', 'og:image', image.url);
        updateMeta('meta[property="og:image:alt"]', 'property', 'og:image:alt', image.alt);
        if (imageChanged) {
            for (const dimension of ['width', 'height']) {
                const property = `og:image:${dimension}`;
                if (image[dimension]) updateMeta(`meta[property="${property}"]`, 'property', property, image[dimension]);
                else document.querySelector(`meta[property="${property}"]`)?.remove();
            }
        }

        // 5. Update Twitter Card tags
        updateMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
        updateMeta('meta[name="twitter:title"]', 'name', 'twitter:title', pageTitle);
        updateMeta('meta[name="twitter:description"]', 'name', 'twitter:description', pageDesc);
        updateMeta('meta[name="twitter:url"]', 'name', 'twitter:url', noIndex ? SITE_URL : canonicalUrl);
        updateMeta('meta[name="twitter:image"]', 'name', 'twitter:image', image.url);
        updateMeta('meta[name="twitter:image:alt"]', 'name', 'twitter:image:alt', image.alt);
    }, [t, lang, titleKey, fullTitleKey, descriptionKey, title, description, canonicalPath, ogImage, ogImageAlt, noIndex]);
}
