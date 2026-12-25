import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const vercel = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
const indexHtml = await readFile(new URL('../index.html', import.meta.url), 'utf8');

test('Vercel enforces a CSP with the application network sources and report endpoint', () => {
    const headers = vercel.headers.find(({ source }) => source === '/(.*)').headers;
    const policy = headers.find(({ key }) => key === 'Content-Security-Policy');

    assert.ok(policy);
    const directives = new Map(policy.value.split(';').map((directive) => {
        const [name, ...sources] = directive.trim().split(/\s+/);
        return [name, sources];
    }));
    assert.deepEqual(directives.get('default-src'), ["'self'"]);
    assert.deepEqual(directives.get('script-src'), ["'self'"]);
    assert.deepEqual(directives.get('report-uri'), ['/api/csp-report']);
    assert.deepEqual(directives.get('style-src'), ["'self'", "'unsafe-inline'"]);
    assert.deepEqual(directives.get('font-src'), ["'self'"]);
    for (const host of [
        'https://firestore.googleapis.com',
        'https://identitytoolkit.googleapis.com',
        'https://securetoken.googleapis.com',
        'https://formspree.io',
    ]) assert.ok(directives.get('connect-src').includes(host), host);
    assert.equal(headers.some(({ key }) => key === 'Content-Security-Policy-Report-Only'), false);
});

test('HTML loads the theme script from the same origin and has no inline event handlers', () => {
    assert.match(indexHtml, /<script src="\/theme\.js"><\/script>/);
    assert.doesNotMatch(indexHtml, /\son[a-z]+="/i);
});

test('utility routes in both languages retain noindex response headers', () => {
    for (const route of ['/admin(.*)', '/tr/admin(.*)', '/typing-test(.*)', '/tr/typing-test(.*)']) {
        const rule = vercel.headers.find(({ source }) => source === route);
        assert.ok(rule, route);
        assert.match(rule.headers.find(({ key }) => key === 'X-Robots-Tag').value, /noindex/);
    }
});

test('only content-hashed assets are cached as immutable', () => {
    const immutable = vercel.headers
        .filter(({ headers }) => headers.some(({ key, value }) => key === 'Cache-Control' && /immutable/.test(value)))
        .map(({ source }) => new RegExp(`^${source.replace(':file(', '(')}$`));
    const isImmutable = (path) => immutable.some((pattern) => pattern.test(path));

    for (const path of [
        '/assets/index-BHUwVW6V.js',
        '/assets/index-o75OQJEQ.css',
        '/assets/About-BKElr-60.js',
        '/assets/lora-italic-Ck3xQ_9a.woff2',
        '/assets/NotFound-BE_SvI7a.js',
        '/assets/projects/2-a8a06af5ff.webp',
        '/assets/projects/tzqxffwgmq7zly31rzwc-0123456789.jpg',
    ]) assert.equal(isImmutable(path), true, path);

    for (const path of [
        '/assets/images/pp.webp',
        '/assets/images/og-default.jpg',
        '/assets/projects/2.webp',
        '/brand-mark.png',
        '/theme.js',
        '/projects',
    ]) assert.equal(isImmutable(path), false, path);
});
