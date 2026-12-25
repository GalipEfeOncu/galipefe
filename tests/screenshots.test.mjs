import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { SCREENSHOTS, screenshotPath } from '../src/data/screenshots.js';

test('every listed screenshot has a file and every file is listed', async () => {
    const root = new URL('../public/assets/screenshots/', import.meta.url);
    const files = (await readdir(root, { recursive: true, withFileTypes: true }))
        .filter((entry) => entry.isFile())
        .map((entry) => `assets/screenshots/${entry.parentPath.split(/[\\/]/).filter(Boolean).at(-1)}/${entry.name}`);
    const listed = Object.entries(SCREENSHOTS).flatMap(([slug, items]) => items.map((_, index) => screenshotPath(slug, index)));
    assert.deepEqual(files.sort(), listed.sort());
});

test('every screenshot is described in both languages', () => {
    for (const [slug, items] of Object.entries(SCREENSHOTS)) {
        assert.ok(items.length > 0, slug);
        for (const item of items) assert.ok(item.en?.trim() && item.tr?.trim(), slug);
    }
});
