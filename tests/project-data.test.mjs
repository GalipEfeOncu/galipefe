import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeProjectArrays } from '../src/utils/projectData.js';
import { getProjectContent } from '../src/utils/projectContent.js';

test('project arrays discard malformed entries before public rendering', () => {
    const normalized = normalizeProjectArrays({
        tags: [' AI ', { label: 'broken' }, 'Web', 'AI', null],
        learningsTr: ['  Öğrenme  ', 12, null],
        learningsEn: { first: 'not a list' },
    });

    assert.deepEqual(normalized.tags, ['AI', 'Web']);
    assert.deepEqual(normalized.learningsTr, ['Öğrenme']);
    assert.deepEqual(normalized.learningsEn, []);
    assert.deepEqual(normalized.learnings, []);
});

test('localized project content ignores non-string learning items', () => {
    assert.deepEqual(getProjectContent({
        learningsEn: ['Useful note', { text: 'malformed' }, 'Another note'],
    }, 'en').learnings, ['Useful note', 'Another note']);
});

test('learnings fall back to the other language, and to the shared list only when neither language has one', () => {
    const learnings = (project, lang) => getProjectContent(normalizeProjectArrays(project), lang).learnings;
    assert.deepEqual(learnings({ learnings: ['ortak'], learningsTr: ['tr'] }, 'en'), ['tr']);
    assert.deepEqual(learnings({ learnings: ['ortak'], learningsTr: ['tr'], learningsEn: [] }, 'en'), ['tr']);
    assert.deepEqual(learnings({ learningsTr: ['tr'], learningsEn: ['en'] }, 'en'), ['en']);
    assert.deepEqual(learnings({ learnings: ['ortak'] }, 'tr'), ['ortak']);
    assert.deepEqual(learnings({ learnings: ['ortak'], learningsTr: [], learningsEn: [] }, 'tr'), []);
    assert.deepEqual(learnings({}, 'en'), []);
});
