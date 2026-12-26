import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { assertStaticMarkup, prepareDocument, prepareUtilityShell } from '../scripts/prerender-html.mjs';
import { DEFAULT_SHARE_IMAGE } from '../src/hooks/shareImage.js';

const template = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const baseGraph = JSON.parse(template.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
const siteUrl = 'https://www.galipefeoncu.com';
const PATTERNS = "$& $$ $1 $` $'";

const metaContent = (html, key) => html.match(new RegExp(`<meta (?:property|name)="${key}" content="([^"]*)"`))?.[1];
const render = (page, markup = '<main></main>', data = {}) => prepareDocument(template, markup, {
    lang: 'en', title: 'Title', description: 'Description', ...page, canonical: `${siteUrl}${page.path}`,
}, data, baseGraph);
const projectPage = (overrides = {}) => ({
    type: 'project', path: '/projects/one', project: { docId: 'one', title: 'One' }, ...overrides,
});

test('replacement patterns in project content reach the page unchanged', () => {
    const page = projectPage({
        title: PATTERNS,
        description: PATTERNS,
        project: { docId: 'one', title: PATTERNS },
        image: { url: `${siteUrl}/$&.png`, alt: PATTERNS },
    });
    const html = render(page, `<main>${PATTERNS}</main>`, { note: PATTERNS });
    const escaped = PATTERNS.replaceAll('&', () => '&amp;');

    assert.ok(html.includes(`<div id="root"><main>${PATTERNS}</main></div>`));
    assert.ok(html.includes(`<title>${escaped}</title>`));
    assert.equal(metaContent(html, 'description'), escaped);
    assert.equal(metaContent(html, 'og:image:alt'), escaped);
    assert.equal(JSON.parse(html.match(/id="portfolio-prerender-data"[^>]*>([\s\S]*?)<\/script>/)[1]).note, PATTERNS);
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
    assert.equal(graph.at(-1).name, PATTERNS);
});

test('project pages share their own cover and announce its size only when known', () => {
    const url = `${siteUrl}/assets/projects/one-0123456789.webp`;
    const sized = render(projectPage({ image: { url, alt: 'One', width: 1200, height: 675 } }));
    assert.equal(metaContent(sized, 'og:image'), url);
    assert.equal(metaContent(sized, 'twitter:image'), url);
    assert.equal(metaContent(sized, 'og:image:width'), '1200');
    assert.equal(metaContent(sized, 'og:image:height'), '675');

    const unsized = render(projectPage({ image: { url, alt: 'One' } }));
    assert.equal(metaContent(unsized, 'og:image'), url);
    assert.doesNotMatch(unsized, /og:image:(?:width|height)/);
});

test('pages without a cover use the default share card declared in index.html', () => {
    const html = render(projectPage());
    for (const page of [template, html]) {
        assert.equal(metaContent(page, 'og:image'), DEFAULT_SHARE_IMAGE.url);
        assert.equal(metaContent(page, 'twitter:image'), DEFAULT_SHARE_IMAGE.url);
        assert.equal(metaContent(page, 'og:image:width'), String(DEFAULT_SHARE_IMAGE.width));
        assert.equal(metaContent(page, 'og:image:height'), String(DEFAULT_SHARE_IMAGE.height));
        assert.equal(metaContent(page, 'og:image:alt'), DEFAULT_SHARE_IMAGE.alt);
    }
});

test('structured data describes the person in the language of the page', () => {
    const personOf = (html) => JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph']
        .find((entry) => entry['@type'] === 'Person');
    const person = { description: 'Yazılım geliştirici.', jobTitle: 'Yazılım Geliştirici', university: 'Fırat Üniversitesi' };
    const turkish = personOf(render({ type: 'home', path: '/tr', lang: 'tr', person }));
    const base = personOf(template);

    assert.equal(turkish.description, person.description);
    assert.equal(turkish.jobTitle, person.jobTitle);
    assert.deepEqual(turkish.affiliation, { '@type': 'CollegeOrUniversity', name: person.university });
    assert.equal(turkish['@id'], base['@id']);
    assert.deepEqual(turkish.sameAs, base.sameAs);
});

test('only home pages preload the profile photo', () => {
    const preload = /<link rel="preload" as="image"/;
    assert.match(render({ type: 'home', path: '/' }), preload);
    assert.match(render({ type: 'home', path: '/tr', lang: 'tr' }), preload);
    assert.doesNotMatch(render({ type: 'contact', path: '/contact' }), preload);
    const shell = prepareUtilityShell(template, { lang: 'en', title: 'Admin', description: 'Admin', robots: 'noindex' }, baseGraph);
    assert.doesNotMatch(shell, preload);
    assert.match(shell, /<link rel="preload" [^>]*as="font"/);
});

test('markup that needs an inline script to become visible fails the build', () => {
    assert.equal(assertStaticMarkup('<main><h1>Projects</h1></main>', '/projects'), '<main><h1>Projects</h1></main>');
    assert.throws(() => assertStaticMarkup('<main></main><div hidden id="S:0"><h1>Projects</h1></div>', '/projects'), /\/projects/);
    assert.throws(() => assertStaticMarkup('<main></main><script>$RC("B:0","S:0")</script>', '/projects'), /inline scripts/);
});
