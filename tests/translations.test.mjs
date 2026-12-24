import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { translations } from '../src/data/translations.js';
import { CONTACTS, SKILLS } from '../src/data/profile.js';

const typeOf = (value) => (Array.isArray(value) ? 'array' : typeof value);

function leaves(value, path = '') {
    if (typeOf(value) !== 'object' && typeOf(value) !== 'array') return [[path, value]];
    return Object.entries(value).flatMap(([key, child]) => leaves(child, path ? `${path}.${key}` : key));
}

const locales = { en: new Map(leaves(translations.en)), tr: new Map(leaves(translations.tr)) };
const placeholders = (text) => [...new Set(text.match(/\{\w+\}/g) ?? [])].sort();

test('en and tr expose identical key paths with matching value types', () => {
    const shape = (locale) => [...locale].map(([path, value]) => `${path}: ${typeOf(value)}`).sort();
    assert.deepEqual(shape(locales.tr), shape(locales.en));
});

test('translations contain no empty or non-text values', () => {
    for (const [lang, entries] of Object.entries(locales)) {
        for (const [path, value] of entries) {
            assert.ok(typeof value === 'string' && value.trim(), `${lang}: ${path}`);
        }
    }
});

test('placeholders match across locales', () => {
    for (const [path, value] of locales.en) {
        assert.deepEqual(placeholders(locales.tr.get(path) ?? ''), placeholders(value), path);
    }
});

test('literal t() calls and profile keys resolve to an existing translation', async () => {
    const root = new URL('../src/', import.meta.url);
    const files = (await readdir(root, { recursive: true })).filter((file) => /\.jsx?$/.test(file));
    const used = new Set([
        ...CONTACTS.flatMap(({ nameKey, descKey }) => [nameKey, descKey]),
        ...SKILLS.map(({ titleKey }) => titleKey),
    ].filter(Boolean));
    for (const file of files) {
        const source = await readFile(new URL(file.replaceAll('\\', '/'), root), 'utf8');
        for (const [, key] of source.matchAll(/(?:\bt\(|\b(?:titleKey|fullTitleKey|descriptionKey): )'([\w.]+)'/g)) used.add(key);
    }
    assert.ok(used.size > 50);
    assert.deepEqual([...used].filter((key) => !locales.en.has(key)), []);
});
