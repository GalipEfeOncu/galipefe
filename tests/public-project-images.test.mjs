import test from 'node:test';
import assert from 'node:assert/strict';
import { applyProjectImages, isImagePending, isSameInstant, reuseProjectImages } from '../src/utils/projectImages.js';

const STAMP = '2026-09-26T15:38:44.862Z';
const LATER = '2026-10-01T08:00:00.000Z';
const listed = (overrides = {}) => ({ docId: 'a', updatedAt: new Date(STAMP), ...overrides });
const throughJson = (value) => JSON.parse(JSON.stringify(value));

test('dates match across Date objects, prerendered JSON and REST timestamps', () => {
    assert.equal(isSameInstant(new Date(STAMP), STAMP), true);
    assert.equal(isSameInstant('2026-09-26T15:38:44.862417Z', STAMP), true);
    assert.equal(isSameInstant('2026-09-26T15:38:44Z', '2026-09-26T15:38:44.000Z'), true);
    assert.equal(isSameInstant(STAMP, LATER), false);
    assert.equal(isSameInstant(undefined, undefined), false);
    assert.equal(isSameInstant(null, null), false);
    assert.equal(isSameInstant('broken', 'broken'), false);
});

test('an unchanged project reuses its prerendered cover', () => {
    const { projects, pendingImages } = reuseProjectImages([listed()], [{ docId: 'a', updatedAt: STAMP, image: '/a.webp' }]);
    assert.equal(projects[0].image, '/a.webp');
    assert.deepEqual(pendingImages, []);
    assert.equal(isImagePending(projects[0]), false);
});

test('an unchanged project without a cover is not requested again', () => {
    const { projects, pendingImages } = reuseProjectImages([listed()], [{ docId: 'a', updatedAt: STAMP }]);
    assert.equal('image' in projects[0], false);
    assert.deepEqual(pendingImages, []);
});

test('the matching version wins over an older known one', () => {
    const { projects, pendingImages } = reuseProjectImages([listed()], [
        { docId: 'a', updatedAt: '2026-01-01T00:00:00.000Z', image: '/old.webp' },
        { docId: 'a', updatedAt: STAMP, image: '/current.webp' },
    ]);
    assert.equal(projects[0].image, '/current.webp');
    assert.deepEqual(pendingImages, []);
});

test('new, changed and undated projects are requested', () => {
    const { projects, pendingImages } = reuseProjectImages([
        listed({ docId: 'new' }),
        listed({ docId: 'changed', updatedAt: new Date(LATER) }),
        { docId: 'undated' },
    ], [
        { docId: 'changed', updatedAt: STAMP, image: '/changed-old.webp' },
        { docId: 'undated', image: '/undated.webp' },
    ]);
    assert.deepEqual(pendingImages, ['new', 'changed', 'undated']);
    assert.equal(projects[0].image, undefined);
    assert.equal(projects[1].image, '/changed-old.webp');
    assert.equal(projects[2].image, '/undated.webp');
});

test('a cover whose download failed stays visible and is requested again after a cache round trip', () => {
    const changed = listed({ updatedAt: new Date(LATER) });
    const first = reuseProjectImages([changed], [{ docId: 'a', updatedAt: STAMP, image: '/old.webp' }]);
    const kept = applyProjectImages(first.projects, new Map());
    assert.equal(kept[0].image, '/old.webp');
    assert.equal(isImagePending(kept[0]), true);

    const second = reuseProjectImages([changed], throughJson(kept));
    assert.equal(second.projects[0].image, '/old.webp');
    assert.deepEqual(second.pendingImages, ['a']);

    const neverLoaded = reuseProjectImages([listed()], []);
    assert.deepEqual(reuseProjectImages([listed()], throughJson(neverLoaded.projects)).pendingImages, ['a']);
});

test('a downloaded cover is stored with its version and reused afterwards', () => {
    const { projects } = reuseProjectImages([listed()], []);
    const loaded = applyProjectImages(projects, new Map([['a', 'data:image/webp;base64,AA']]));
    assert.equal(isImagePending(loaded[0]), false);
    const next = reuseProjectImages([listed()], throughJson(loaded));
    assert.equal(next.projects[0].image, 'data:image/webp;base64,AA');
    assert.deepEqual(next.pendingImages, []);
});

test('a cover removed in the admin panel is removed from the page', () => {
    const { projects } = reuseProjectImages([listed({ updatedAt: LATER })], [{ docId: 'a', updatedAt: STAMP, image: '/old.webp' }]);
    assert.equal(applyProjectImages(projects, new Map([['a', undefined]]))[0].image, undefined);
});
