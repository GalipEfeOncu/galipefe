import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { decodeImageDataUrl, extractProjectImages, projectShareImage, readImageInfo } from '../scripts/prerender-images.mjs';
import { DEFAULT_SHARE_IMAGE, resolveShareImage } from '../src/hooks/shareImage.js';

const siteUrl = 'https://www.galipefeoncu.com';
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const pngUrl = `data:image/png;base64,${PNG}`;

function webpHeader(chunk, write) {
    const bytes = Buffer.alloc(40);
    bytes.write('RIFF', 0, 'latin1');
    bytes.write(`WEBP${chunk}`, 8, 'latin1');
    write(bytes);
    return bytes;
}

async function withDist(run) {
    const dist = await mkdtemp(path.join(os.tmpdir(), 'prerender-images-'));
    try {
        return await run(dist);
    } finally {
        await rm(dist, { recursive: true, force: true });
    }
}

test('embedded covers become hashed files and leave the other fields untouched', () => withDist(async (dist) => {
    const updatedAt = new Date('2026-09-26T15:38:44.862Z');
    const [project] = await extractProjectImages([{ docId: 'Project One', updatedAt, image: pngUrl }], dist);

    assert.match(project.image, /^\/assets\/projects\/project-one-[0-9a-f]{10}\.png$/);
    assert.deepEqual(await readFile(path.join(dist, project.image)), Buffer.from(PNG, 'base64'));
    assert.equal(JSON.parse(JSON.stringify(project)).updatedAt, '2026-09-26T15:38:44.862Z');

    const [again] = await extractProjectImages([{ docId: 'Project One', image: pngUrl }], dist);
    assert.equal(again.image, project.image);
    assert.equal((await readdir(path.join(dist, 'assets', 'projects'))).length, 1);
}));

test('unsupported or damaged data URLs are kept with a warning', () => withDist(async (dist) => {
    const images = [
        'data:image/svg+xml;base64,PHN2Zy8+',
        'data:image/svg+xml,<svg/>',
        'data:image/webp;base64,not-base64!',
        'data:image/png;base64,AAAA',
        `data:image/png;base64,${PNG.slice(0, 16)}`,
        'data:',
    ];
    const warnings = [];
    const projects = await extractProjectImages(
        images.map((image, id) => ({ docId: `p-${id}`, image })), dist, (message) => warnings.push(message),
    );

    assert.deepEqual(projects.map(({ image }) => image), images);
    assert.equal(warnings.length, images.length);
    assert.match(warnings[0], /"p-0"/);
    assert.deepEqual(await readdir(dist), []);
}));

test('covers that are already URLs, or missing, are not touched', () => withDist(async (dist) => {
    const projects = [
        { docId: 'a', image: '/assets/images/SoulClaim.webp' },
        { docId: 'b', image: 'https://example.com/cover.png' },
        { docId: 'c' },
        { docId: 'd', image: null },
    ];
    assert.deepEqual(await extractProjectImages(projects, dist, assert.fail), projects);
}));

test('image format and size come from the file header', async () => {
    assert.deepEqual(readImageInfo(Buffer.from(PNG, 'base64')), { extension: 'png', width: 1, height: 1 });
    assert.deepEqual(readImageInfo(webpHeader('VP8X', (bytes) => {
        bytes.writeUIntLE(1199, 24, 3);
        bytes.writeUIntLE(674, 27, 3);
    })), { extension: 'webp', width: 1200, height: 675 });
    assert.deepEqual(readImageInfo(webpHeader('VP8L', (bytes) => bytes.writeUInt32LE(1199 | (674 << 14), 21))),
        { extension: 'webp', width: 1200, height: 675 });
    assert.deepEqual(readImageInfo(await readFile(new URL('../public/assets/images/pp.webp', import.meta.url))),
        { extension: 'webp', width: 400, height: 497 });
    assert.equal(readImageInfo(Buffer.alloc(0)), null);
    assert.equal(decodeImageDataUrl(`data:image/jpg;base64,${PNG}`).extension, 'png');
});

test('the default share card has the size that its meta tags announce', async () => {
    const file = new URL(`../public${new URL(DEFAULT_SHARE_IMAGE.url).pathname}`, import.meta.url);
    const { width, height } = readImageInfo(await readFile(file));
    assert.deepEqual({ width, height }, { width: DEFAULT_SHARE_IMAGE.width, height: DEFAULT_SHARE_IMAGE.height });
});

test('share images resolve to absolute https URLs or are rejected', () => {
    assert.equal(resolveShareImage('/assets/images/a.webp'), `${siteUrl}/assets/images/a.webp`);
    assert.equal(resolveShareImage('assets/images/a b.webp'), `${siteUrl}/assets/images/a%20b.webp`);
    assert.equal(resolveShareImage('https://example.com/a.png'), 'https://example.com/a.png');
    for (const image of [pngUrl, 'http://example.com/a.png', 'blob:https://example.com/1', 'https://', '', '  ', null, undefined, 5]) {
        assert.equal(resolveShareImage(image), null);
    }
});

test('project share images carry a size only when the file belongs to the build', () => withDist(async (dist) => {
    const [project] = await extractProjectImages([{ docId: 'one', title: 'One', image: pngUrl }], dist);
    const expected = { url: `${siteUrl}${project.image}`, alt: 'One', width: 1, height: 1 };

    assert.deepEqual(await projectShareImage(project, dist), expected);
    assert.deepEqual(await projectShareImage({ ...project, image: expected.url }, dist), expected);
    assert.deepEqual(await projectShareImage({ title: 'Two', image: '/missing.png' }, dist), { url: `${siteUrl}/missing.png`, alt: 'Two' });
    assert.deepEqual(await projectShareImage({ title: 'Three', image: 'https://example.com/a.png' }, dist), { url: 'https://example.com/a.png', alt: 'Three' });
    assert.equal(await projectShareImage({ title: 'Four', image: 'data:image/svg+xml,<svg/>' }, dist), undefined);
}));
