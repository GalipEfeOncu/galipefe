// Runs only against the Firestore emulator: `npm run test:rules` (needs Java 21).
import { after, before, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import {
    Timestamp, collection, deleteDoc, doc, getDoc, getDocs, query, serverTimestamp, setDoc, updateDoc, where, writeBatch,
} from 'firebase/firestore';

const PROJECT_ID = 'demo-galipefe';
const PUBLIC_ID = 'publicProject0000001';
const DRAFT_ID = 'draftProject00000002';
const ARCHIVED_ID = 'archivedProject00003';
const NEW_ID = 'newProject0000000004';

const project = (overrides = {}) => ({
    id: 1,
    translationKey: 'proj_1',
    title: 'Example',
    category: 'Web',
    status: 'Completed',
    order: 0,
    published: true,
    archived: false,
    tags: ['React'],
    ...overrides,
});

const seedAllocator = () => ({
    usedIds: [1, 2, 3],
    usedTranslationKeys: ['proj_1', 'proj_2', 'proj_3'],
    updatedAt: Timestamp.fromMillis(0),
});

let env;

before(async () => {
    assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'Run these tests with `npm run test:rules`.');
    env = await initializeTestEnvironment({
        projectId: PROJECT_ID,
        firestore: { rules: await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8') },
    });
});

after(() => env?.cleanup());

const seed = (write) => env.withSecurityRulesDisabled((context) => write(context.firestore()));

beforeEach(async () => {
    await env.clearFirestore();
    await seed(async (db) => {
        await setDoc(doc(db, 'projects', PUBLIC_ID), project());
        await setDoc(doc(db, 'projects', DRAFT_ID), project({ id: 2, translationKey: 'proj_2', published: false }));
        await setDoc(doc(db, 'projects', ARCHIVED_ID), project({ id: 3, translationKey: 'proj_3', archived: true }));
        await setDoc(allocatorRef(db), seedAllocator());
    });
});

const anonymous = () => env.unauthenticatedContext().firestore();
const visitor = () => env.authenticatedContext('visitor').firestore();
const admin = () => env.authenticatedContext('owner', { admin: true }).firestore();
const allocatorRef = (db) => doc(db, 'systemMetadata', 'project-identities');

/** Commits a project together with its allocator update, as projectService does. */
function createWithAllocator(db, { data = {}, allocator = {}, docId = NEW_ID } = {}) {
    const next = project({ id: 4, translationKey: 'proj_4', ...data });
    const batch = writeBatch(db);
    batch.set(allocatorRef(db), {
        usedIds: [...seedAllocator().usedIds, next.id],
        usedTranslationKeys: [...seedAllocator().usedTranslationKeys, next.translationKey],
        updatedAt: serverTimestamp(),
        lastProjectDocId: docId,
        lastAllocatedId: next.id,
        lastTranslationKey: next.translationKey,
        ...allocator,
    });
    batch.set(doc(db, 'projects', docId), next);
    return batch.commit();
}

test('the public reads only published, unarchived projects', async () => {
    for (const db of [anonymous(), visitor()]) {
        await assertSucceeds(getDoc(doc(db, 'projects', PUBLIC_ID)));
        await assertFails(getDoc(doc(db, 'projects', DRAFT_ID)));
        await assertFails(getDoc(doc(db, 'projects', ARCHIVED_ID)));
    }
});

test('the public list needs both visibility filters', async () => {
    const projects = collection(anonymous(), 'projects');
    await assertFails(getDocs(projects));
    await assertFails(getDocs(query(projects, where('published', '==', true))));
    const visible = await assertSucceeds(getDocs(query(projects, where('published', '==', true), where('archived', '==', false))));
    assert.deepEqual(visible.docs.map(({ id }) => id), [PUBLIC_ID]);
});

test('an admin reads drafts, archived projects and the full list', async () => {
    const db = admin();
    await assertSucceeds(getDoc(doc(db, 'projects', DRAFT_ID)));
    await assertSucceeds(getDoc(doc(db, 'projects', ARCHIVED_ID)));
    assert.equal((await assertSucceeds(getDocs(collection(db, 'projects')))).size, 3);
});

test('users without the admin claim cannot write', async () => {
    const claimless = [
        anonymous(),
        visitor(),
        env.authenticatedContext('almost', { admin: false }).firestore(),
        env.authenticatedContext('stringy', { admin: 'true' }).firestore(),
    ];
    for (const db of claimless) {
        await assertFails(createWithAllocator(db));
        await assertFails(updateDoc(doc(db, 'projects', PUBLIC_ID), { title: 'Changed' }));
        await assertFails(deleteDoc(doc(db, 'projects', PUBLIC_ID)));
    }
});

test('an admin creates a project together with its allocator update', async () => {
    await assertSucceeds(createWithAllocator(admin()));
});

test('a project cannot be created without its allocator update', async () => {
    await assertFails(setDoc(doc(admin(), 'projects', NEW_ID), project({ id: 4, translationKey: 'proj_4' })));
});

test('a project cannot be created when the allocator does not exist', async () => {
    await seed((db) => deleteDoc(allocatorRef(db)));
    await assertFails(setDoc(doc(admin(), 'projects', NEW_ID), project({ id: 4, translationKey: 'proj_4' })));
    await assertFails(createWithAllocator(admin()));
});

test('used ids and translation keys cannot be allocated again', async () => {
    const { usedIds, usedTranslationKeys } = seedAllocator();
    await assertFails(createWithAllocator(admin(), { data: { id: 2 } }));
    await assertFails(createWithAllocator(admin(), { data: { id: 2 }, allocator: { usedIds } }));
    await assertFails(createWithAllocator(admin(), { data: { translationKey: 'proj_2' } }));
    await assertFails(createWithAllocator(admin(), { data: { translationKey: 'proj_2' }, allocator: { usedTranslationKeys } }));
});

test('the allocator must point at the project being created', async () => {
    await assertFails(createWithAllocator(admin(), { allocator: { lastProjectDocId: 'otherProject00000005' } }));
    await assertFails(createWithAllocator(admin(), { allocator: { updatedAt: Timestamp.fromMillis(0) } }));
});

for (const [name, data] of Object.entries({
    'unknown category': { category: 'Blog' },
    'unknown status': { status: 'Paused' },
    'text id': { id: '4' },
    'zero id': { id: 0 },
    'text published flag': { published: 'true' },
    'negative order': { order: -1 },
    'empty title': { title: '' },
    'text tags': { tags: 'React' },
    'malformed translation key': { translationKey: '4-proj' },
})) {
    test(`create rejects a project with ${name}`, () => assertFails(createWithAllocator(admin(), { data })));
}

test('an admin edits content but not the identity of a project', async () => {
    const ref = doc(admin(), 'projects', PUBLIC_ID);
    await assertSucceeds(updateDoc(ref, { title: 'Changed', updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(ref, { id: 9 }));
    await assertFails(updateDoc(ref, { translationKey: 'proj_9' }));
    await assertSucceeds(updateDoc(ref, { status: 'Live' }));
    await assertFails(updateDoc(ref, { status: 'Paused' }));
});

test('an admin archives, unarchives and deletes a project', async () => {
    const db = admin();
    await assertSucceeds(updateDoc(doc(db, 'projects', PUBLIC_ID), { archived: true }));
    await assertSucceeds(updateDoc(doc(db, 'projects', ARCHIVED_ID), { archived: false }));
    await assertSucceeds(getDoc(doc(anonymous(), 'projects', ARCHIVED_ID)));
    await assertSucceeds(deleteDoc(doc(db, 'projects', DRAFT_ID)));
});

test('only an admin reads the allocator, and other metadata stays closed', async () => {
    await assertFails(getDoc(allocatorRef(anonymous())));
    await assertFails(getDoc(allocatorRef(visitor())));
    await assertSucceeds(getDoc(allocatorRef(admin())));
    await assertFails(getDoc(doc(admin(), 'systemMetadata', 'other')));
    await assertFails(setDoc(doc(admin(), 'systemMetadata', 'other'), seedAllocator()));
});

test('the allocator can be seeded once but never deleted', async () => {
    await assertFails(deleteDoc(allocatorRef(anonymous())));
    await assertFails(deleteDoc(allocatorRef(admin())));
    await assertFails(setDoc(allocatorRef(admin()), seedAllocator()));
    await seed((db) => deleteDoc(allocatorRef(db)));
    await assertFails(setDoc(allocatorRef(visitor()), seedAllocator()));
    await assertSucceeds(setDoc(allocatorRef(admin()), { ...seedAllocator(), updatedAt: serverTimestamp() }));
});
