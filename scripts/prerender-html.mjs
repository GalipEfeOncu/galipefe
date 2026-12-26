import { safeJson, serializePrerenderData } from './prerender-manifest.mjs';
import { projectPath } from '../src/utils/projectSlug.js';
import { localizedPath } from '../src/utils/localePath.js';
import { DEFAULT_SHARE_IMAGE, SITE_URL } from '../src/hooks/shareImage.js';

// Replacement strings interpret "$&" and similar patterns, so replacements that
// carry project content or markup are passed as functions throughout this file.

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

function updateMeta(html, attr, key, content) {
    let found = false;
    const keyPattern = new RegExp(`\\b${attr}="${key}"`, 'i');
    const updated = html.replace(/<meta\b[^>]*>/gi, (tag) => {
        if (!keyPattern.test(tag)) return tag;
        found = true;
        const value = escapeHtml(content);
        return /\bcontent="[^"]*"/i.test(tag)
            ? tag.replace(/\bcontent="[^"]*"/i, () => `content="${value}"`)
            : tag.replace(/\s*\/?\s*>$/, () => ` content="${value}">`);
    });
    if (!found) throw new Error(`Could not find meta tag ${attr}="${key}" in index.html.`);
    return updated;
}

function removeMeta(html, attr, key) {
    return html.replace(new RegExp(`<meta\\b(?=[^>]*\\b${attr}="${key}")[^>]*>\\s*`, 'gi'), '');
}

function updateShareImage(html, image = DEFAULT_SHARE_IMAGE) {
    let updated = updateMeta(html, 'property', 'og:image', image.url);
    updated = updateMeta(updated, 'property', 'og:image:alt', image.alt);
    updated = updateMeta(updated, 'name', 'twitter:image', image.url);
    updated = updateMeta(updated, 'name', 'twitter:image:alt', image.alt);
    for (const dimension of ['width', 'height']) {
        updated = image[dimension]
            ? updateMeta(updated, 'property', `og:image:${dimension}`, image[dimension])
            : removeMeta(updated, 'property', `og:image:${dimension}`);
    }
    return updated;
}

// Only the home page shows the profile photo, so other pages must not preload it.
function removeProfilePreload(html) {
    return html.replace(/<link\b(?=[^>]*\brel="preload")(?=[^>]*\bas="image")[^>]*>\s*/gi, '');
}

function updateCanonical(html, canonicalUrl) {
    let found = false;
    const updated = html.replace(/<link\b[^>]*>/gi, (tag) => {
        if (!/\brel="canonical"/i.test(tag)) return tag;
        found = true;
        return tag.replace(/\bhref="[^"]*"/i, () => `href="${escapeHtml(canonicalUrl)}"`);
    });
    if (!found) throw new Error('Could not find the canonical link in index.html.');
    return updated;
}

function makeWebPageEntity(page, websiteId, personId) {
    const webpage = {
        '@type': page.type === 'contact' ? 'ContactPage' : page.type === 'projects' ? 'CollectionPage' : 'WebPage',
        '@id': `${page.url}#webpage`,
        url: page.url,
        name: page.title,
        description: page.description,
        inLanguage: page.lang,
        isPartOf: { '@id': websiteId },
        about: { '@id': personId },
    };

    if (page.type === 'projects') {
        webpage.mainEntity = {
            '@type': 'ItemList',
            itemListElement: (page.projects ?? []).map((project, index) => {
                const url = `${SITE_URL}${localizedPath(projectPath(project), page.lang)}`;
                return {
                    '@type': 'ListItem',
                    position: index + 1,
                    item: { '@type': 'CreativeWork', '@id': url, name: project.title, url },
                };
            }),
        };
    }

    if (page.type === 'project') {
        const project = page.project;
        webpage.mainEntity = { '@id': `${page.url}#project` };
        return [webpage, {
            '@type': 'CreativeWork',
            '@id': `${page.url}#project`,
            name: project.title,
            description: page.description,
            url: page.url,
            author: { '@id': personId },
            isPartOf: { '@id': websiteId },
        }];
    }

    return [webpage];
}

/** Describes the person in the page's own language; the English defaults live in index.html. */
function localizePerson(person, copy) {
    if (!copy) return person;
    return {
        ...person,
        description: copy.description,
        jobTitle: copy.jobTitle,
        affiliation: { ...person.affiliation, name: copy.university },
    };
}

function updateStructuredData(html, page, baseGraph) {
    const match = html.match(/<script\b[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/i);
    if (!match) throw new Error('Could not find JSON-LD in index.html.');
    if (page.type === 'not-found') return html.replace(match[0], '');

    const website = baseGraph['@graph'].find((entry) => entry['@type'] === 'WebSite');
    const person = localizePerson(baseGraph['@graph'].find((entry) => entry['@type'] === 'Person'), page.person);
    const websiteId = website['@id'];
    const personId = person['@id'];
    const graph = page.type === 'home'
        ? [website, person, {
            ...baseGraph['@graph'].find((entry) => entry['@type'] === 'ProfilePage'),
            '@id': `${page.canonical}#profile-page`,
            url: page.canonical,
            name: page.title,
            inLanguage: page.lang,
        }]
        : [website, person, ...makeWebPageEntity({ ...page, url: page.canonical }, websiteId, personId)];
    const script = `<script type="application/ld+json">\n${safeJson({ '@context': 'https://schema.org', '@graph': graph })}\n    </script>`;
    return html.replace(match[0], () => script);
}

export function prepareDocument(template, markup, page, bootstrapData, baseGraph) {
    let html = template;
    html = html.replace(/<html lang="[^"]*">/i, `<html lang="${page.lang}">`);
    html = html.replace(/<title[^>]*>[\s\S]*?<\/title>/i, () => `<title>${escapeHtml(page.title)}</title>`);
    html = updateMeta(html, 'name', 'description', page.description);
    html = updateMeta(html, 'name', 'robots', page.noIndex ? 'noindex, follow' : 'index, follow');
    html = updateMeta(html, 'property', 'og:title', page.title);
    html = updateMeta(html, 'property', 'og:description', page.description);
    html = updateMeta(html, 'property', 'og:site_name', 'Galip Efe Öncü');
    html = updateMeta(html, 'property', 'og:locale', page.lang === 'tr' ? 'tr_TR' : 'en_US');
    html = updateShareImage(html, page.image);
    html = updateMeta(html, 'name', 'twitter:card', 'summary_large_image');
    html = updateMeta(html, 'name', 'twitter:title', page.title);
    html = updateMeta(html, 'name', 'twitter:description', page.description);
    if (page.type !== 'home') html = removeProfilePreload(html);

    if (page.canonical) {
        html = updateCanonical(html, page.canonical);
        html = updateMeta(html, 'property', 'og:url', page.canonical);
        html = updateMeta(html, 'name', 'twitter:url', page.canonical);
        const basePath = page.path === '/tr' ? '/' : page.path.replace(/^\/tr\//, '/');
        const alternatives = ['en', 'tr'].map((lang) =>
            `  <link rel="alternate" hreflang="${lang}" href="${escapeHtml(`${SITE_URL}${localizedPath(basePath, lang)}`)}" />`,
        );
        alternatives.push(`  <link rel="alternate" hreflang="x-default" href="${escapeHtml(`${SITE_URL}${basePath}`)}" />`);
        html = html.replace('</head>', () => `${alternatives.join('\n')}\n  </head>`);
    } else {
        html = html.replace(/<link\b(?=[^>]*\brel="canonical")[^>]*>\s*/i, '');
        html = updateMeta(html, 'property', 'og:url', SITE_URL);
        html = updateMeta(html, 'name', 'twitter:url', SITE_URL);
    }

    html = updateStructuredData(html, page, baseGraph);

    const payload = serializePrerenderData(bootstrapData, page.type === 'not-found');
    html = html.replace('</head>', () => `  ${payload}\n  </head>`);
    const rootPattern = /<div id="root"><\/div>/;
    if (!rootPattern.test(html)) throw new Error('Could not find the empty #root element in built index.html.');
    return html.replace(rootPattern, () => `<div id="root">${markup}</div>`);
}

export function prepareUtilityShell(template, page, baseGraph) {
    let html = template.replace(/<html lang="[^"]*">/i, `<html lang="${page.lang}">`)
        .replace(/<title[^>]*>[\s\S]*?<\/title>/i, () => `<title>${escapeHtml(page.title)}</title>`);
    html = updateMeta(html, 'name', 'description', page.description);
    html = updateMeta(html, 'name', 'robots', page.robots);
    html = updateMeta(html, 'property', 'og:locale', page.lang === 'tr' ? 'tr_TR' : 'en_US');
    html = updateMeta(html, 'property', 'og:title', page.title);
    html = updateMeta(html, 'property', 'og:description', page.description);
    html = updateMeta(html, 'name', 'twitter:title', page.title);
    html = updateMeta(html, 'name', 'twitter:description', page.description);
    html = updateMeta(html, 'property', 'og:url', SITE_URL);
    html = updateMeta(html, 'name', 'twitter:url', SITE_URL);
    html = html.replace(/<link\b(?=[^>]*\brel="canonical")[^>]*>\s*/i, '');
    html = removeProfilePreload(html);
    return updateStructuredData(html, { type: 'not-found' }, baseGraph);
}

/** Fails the build when content would only become visible after an inline script runs. */
export function assertStaticMarkup(markup, location) {
    if (/<script\b|<div hidden(?:="")? id="S:/i.test(markup)) {
        throw new Error(`Static markup for ${location} depends on inline scripts.`);
    }
    return markup;
}
