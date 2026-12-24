import test from 'node:test';
import assert from 'node:assert/strict';
import { createPublicProjectService } from '../src/utils/publicProjects.js';

const STAMP = '2026-09-26T15:38:44.862Z';
const document = (docId, fields) => ({ name: `projects/demo/databases/(default)/documents/projects/${docId}`, fields });
const json = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });
const hang = (url, { signal }) => new Promise((resolve, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason), { once: true });
});

function setup(t, ...responses) {
    t.mock.method(console, 'error', () => {});
    const calls = [];
    const service = createPublicProjectService({
        apiKey: 'test-key',
        projectId: 'demo',
        timeoutMs: 20,
        retryDelayMs: 0,
        fetchImpl: (url, options) => {
            calls.push({ url, options });
            const response = responses[Math.min(calls.length, responses.length) - 1];
            return response(url, options);
        },
    });
    return { service, calls };
}

const offline = async () => { throw new TypeError('Failed to fetch'); };
const catalogue = async () => json([
    { document: document('a', { title: { stringValue: 'A' }, updatedAt: { timestampValue: STAMP } }) },
    { document: document('b', { title: { stringValue: 'B' }, updatedAt: { timestampValue: STAMP } }) },
]);

test('the catalogue is listed without covers and reports only the missing ones', async (t) => {
    const { service, calls } = setup(t, catalogue);
    const result = await service.getProjects({ getKnownProjects: () => [{ docId: 'a', updatedAt: STAMP, image: '/a.webp' }] });
    assert.equal(result.ok, true);
    assert.deepEqual(result.projects.map(({ docId, image }) => [docId, image]), [['a', '/a.webp'], ['b', undefined]]);
    assert.deepEqual(result.pendingImages, ['b']);
    assert.equal(calls.length, 1);
    assert.match(calls[0].url, /\/documents:runQuery\?key=test-key$/);
    assert.doesNotMatch(calls[0].options.body, /"image"/);
});

test('an empty catalogue is a successful answer', async (t) => {
    const { service } = setup(t, async () => json([{ readTime: STAMP }]));
    assert.deepEqual(await service.getProjects(), { ok: true, projects: [], pendingImages: [] });
});

test('a lost connection is retried once', async (t) => {
    const { service, calls } = setup(t, offline, catalogue);
    assert.equal((await service.getProjects()).ok, true);
    assert.equal(calls.length, 2);
});

test('a request that hangs is aborted and retried once', async (t) => {
    const { service, calls } = setup(t, hang);
    const result = await service.getProjects();
    assert.equal(result.ok, false);
    assert.match(result.error, /timed out/);
    assert.equal(calls.length, 2);
    assert.equal(calls.every(({ options }) => options.signal.aborted), true);
});

test('a persistent connection failure and an HTTP error resolve to ok: false', async (t) => {
    const lost = setup(t, offline);
    assert.deepEqual(await lost.service.getProjects(), { ok: false, error: 'Failed to fetch' });
    assert.equal(lost.calls.length, 2);

    const refused = setup(t, async () => json({ error: {} }, 403));
    assert.deepEqual(await refused.service.getProjects(), { ok: false, error: 'Firestore returned HTTP 403' });
    assert.equal(refused.calls.length, 1);
});

test('missing configuration fails without a request', async () => {
    const service = createPublicProjectService({ fetchImpl: () => assert.fail('no request expected') });
    assert.equal((await service.getProjects()).ok, false);
    assert.equal((await service.getProjectImages(['a'])).size, 0);
});

test('covers are requested on their own and failures are left out', async (t) => {
    const { service, calls } = setup(t, async (url) => url.includes('/projects/a?')
        ? json(document('a', { image: { stringValue: 'data:image/webp;base64,AA' } }))
        : json({ error: {} }, 500));
    const images = await service.getProjectImages(['a', 'b']);
    assert.deepEqual([...images], [['a', 'data:image/webp;base64,AA']]);
    assert.equal(calls.every(({ url }) => url.includes('mask.fieldPaths=image')), true);
});
