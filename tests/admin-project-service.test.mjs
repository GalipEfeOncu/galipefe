import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

// The service is browser code (import.meta.env, extensionless imports), so Vite
// loads it while Firestore Lite is replaced by an in-memory store.
const store = new Map();
const firestore = {
    store,
    nextId: 0,
    beforeCommit: async () => {},
};
globalThis.__fakeFirestore = firestore;

const FAKE_LITE = `
const fake = globalThis.__fakeFirestore;
const snapshot = (ref) => ({ id: ref.id, exists: () => fake.store.has(ref.path), data: () => fake.store.get(ref.path) });
const put = (ref, data, options) => fake.store.set(ref.path, options?.merge ? { ...fake.store.get(ref.path), ...data } : { ...data });
export const collection = (_db, name) => ({ name });
export const doc = (parent, name, id) => {
    const docId = id ?? 'generated' + String(++fake.nextId).padStart(11, '0');
    return { id: docId, path: (name ?? parent.name) + '/' + docId };
};
export const query = (ref) => ref;
export const where = () => null;
export const orderBy = () => null;
export const serverTimestamp = () => 'now';
export const getDocs = async (ref) => { await fake.beforeCommit(); return [...fake.store].filter(([path]) => path.startsWith(ref.name + '/')).map(([path, data]) => ({ id: path.split('/')[1], data: () => data })); };
export const setDoc = async (ref, data, options) => { await fake.beforeCommit(); put(ref, data, options); };
export const deleteDoc = async (ref) => { await fake.beforeCommit(); fake.store.delete(ref.path); };
export const writeBatch = () => { const writes = []; return { update: (ref, data) => writes.push([ref, data]), commit: async () => writes.forEach(([ref, data]) => put(ref, data, { merge: true })) }; };
export const runTransaction = async (_db, run) => {
    const writes = [];
    const result = await run({ get: async (ref) => snapshot(ref), set: (...args) => writes.push(args) });
    if (writes.length) await fake.beforeCommit();
    writes.forEach((args) => put(...args));
    return result;
};
`;

const server = await createServer({
    configFile: false,
    envFile: false,
    logLevel: 'silent',
    appType: 'custom',
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    ssr: { noExternal: ['firebase'] },
    plugins: [{
        name: 'fake-firestore',
        enforce: 'pre',
        resolveId: (id) => (id === 'firebase/firestore/lite' ? '\0fake-lite' : id.endsWith('config/firebase') ? '\0fake-config' : null),
        load: (id) => (id === '\0fake-lite' ? FAKE_LITE : id === '\0fake-config' ? 'export const db = {}; export const isFirebaseConfigured = true;' : null),
    }],
});
const { projectService } = await server.ssrLoadModule('/src/services/projectService.js');
const { describeWriteError } = await server.ssrLoadModule('/src/components/admin/writeError.js');
mock.method(console, 'error', () => {});
test.after(() => server.close());

const draft = (docId, extra = {}) => ({ docId, id: 1, translationKey: 'proj_1', title: 'New', order: 0, published: false, archived: false, tags: [], ...extra });
const projectPaths = () => [...store.keys()].filter((path) => path.startsWith('projects/'));

test.beforeEach(() => {
    store.clear();
    firestore.beforeCommit = async () => {};
});

test('createProject allocates an identity and writes the reserved document', async () => {
    const saved = await projectService.createProject(draft('AAAAAAAAAAAAAAAAAAAA'), [{ id: 1, translationKey: 'proj_1' }]);

    assert.equal(saved.docId, 'AAAAAAAAAAAAAAAAAAAA');
    assert.equal(saved.id, 2);
    assert.equal(saved.translationKey, 'proj_2');
    assert.equal('docId' in store.get('projects/AAAAAAAAAAAAAAAAAAAA'), false);
    assert.equal(store.get('systemMetadata/project-identities').lastProjectDocId, 'AAAAAAAAAAAAAAAAAAAA');
});

test('retrying createProject with the same document ID updates it instead of duplicating', async () => {
    await projectService.createProject(draft('AAAAAAAAAAAAAAAAAAAA'), []);
    const retried = await projectService.createProject(draft('AAAAAAAAAAAAAAAAAAAA', { title: 'Edited', translationKey: 'other', order: 7 }), []);

    assert.deepEqual(projectPaths(), ['projects/AAAAAAAAAAAAAAAAAAAA']);
    assert.deepEqual([retried.id, retried.translationKey, retried.order], [1, 'proj_1', 0]);
    assert.equal(store.get('projects/AAAAAAAAAAAAAAAAAAAA').title, 'Edited');
    assert.deepEqual(store.get('systemMetadata/project-identities').usedIds, [1]);
});

test('a slow write is not reported early and ends as an unknown result, never a failure', async () => {
    mock.timers.enable({ apis: ['setTimeout'] });
    try {
        let finish;
        firestore.beforeCommit = () => new Promise((resolve) => { finish = resolve; });
        let outcome = 'pending';
        const write = projectService.setArchived({ docId: 'one' }, false).then(() => { outcome = 'saved'; }, (error) => { outcome = error; });

        mock.timers.tick(59_000);
        await Promise.resolve();
        assert.equal(outcome, 'pending');

        mock.timers.tick(1_000);
        await write;
        assert.equal(outcome.code, 'project/write-unknown');
        assert.doesNotMatch(outcome.message, /\.env/);
        const message = describeWriteError('Kaydetme', outcome);
        assert.match(message, /sonucu bilinmiyor/);
        assert.doesNotMatch(message, /başarısız/);
        finish();
    } finally {
        mock.timers.reset();
    }
});

test('a slow read reports a connection problem', async () => {
    mock.timers.enable({ apis: ['setTimeout'] });
    try {
        firestore.beforeCommit = () => new Promise(() => {});
        const reading = projectService.getProjects({ admin: true });
        mock.timers.tick(15_000);
        const result = await reading;
        assert.equal(result.ok, false);
        assert.match(result.error, /zamanında yanıt vermedi/);
    } finally {
        mock.timers.reset();
    }
});

test('unarchiving changes only the archive flag and keeps the publish setting', async () => {
    store.set('projects/one', { title: 'Old', published: true, archived: true });
    await projectService.setArchived({ docId: 'one' }, false);
    assert.deepEqual(store.get('projects/one'), { title: 'Old', published: true, archived: false, updatedAt: 'now' });
});

test('saving and archiving replace null text fields that the rules reject', async () => {
    const legacy = { docId: 'one', title: 'Old', icon: null, demoLink: null, link: 'https://example.com', published: true, archived: false };
    store.set('projects/one', { ...legacy });
    await projectService.setArchived(legacy, true);
    assert.deepEqual([store.get('projects/one').icon, store.get('projects/one').demoLink], ['', '']);

    store.set('projects/one', { ...legacy });
    const saved = await projectService.saveProject(legacy, 'one');
    assert.deepEqual([saved.icon, saved.demoLink, saved.link], ['', '', 'https://example.com']);
    assert.equal(store.get('projects/one').icon, '');
});

test('saving a project after a reorder keeps its new position', async () => {
    store.set('projects/a', { title: 'A', order: 0 });
    store.set('projects/b', { title: 'B', order: 1, icon: null });
    const reordered = await projectService.updateProjectsOrder([{ docId: 'b', title: 'B', order: 1, icon: null }, { docId: 'a', title: 'A', order: 0 }]);
    await projectService.saveProject({ ...reordered[0], title: 'B2' }, 'b');
    assert.deepEqual([store.get('projects/b').order, store.get('projects/b').icon, store.get('projects/a').order], [0, '', 1]);
});

test('rejected writes are still described as failures', () => {
    assert.match(describeWriteError('Kaydetme', { code: 'permission-denied' }), /^Kaydetme başarısız/);
    assert.match(describeWriteError('Silme', new Error('neden')), /^Silme başarısız: neden/);
});
