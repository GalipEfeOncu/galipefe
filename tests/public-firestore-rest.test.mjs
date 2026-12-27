import test from 'node:test';
import assert from 'node:assert/strict';
import { decodeFirestoreValue, projectFromDocument, publicProjectsQuery } from '../src/utils/firestoreRest.js';

test('Firestore REST values are decoded to plain JavaScript values', () => {
    assert.equal(decodeFirestoreValue({ nullValue: null }), null);
    assert.equal(decodeFirestoreValue({ integerValue: '42' }), 42);
    assert.equal(decodeFirestoreValue({ booleanValue: false }), false);
    assert.deepEqual(decodeFirestoreValue({ arrayValue: {} }), []);
    assert.deepEqual(
        decodeFirestoreValue({ mapValue: { fields: { list: { arrayValue: { values: [{ stringValue: 'a' }] } } } } }),
        { list: ['a'] },
    );
    assert.equal(
        decodeFirestoreValue({ timestampValue: '2026-09-26T15:38:44.862Z' }).toISOString(),
        '2026-09-26T15:38:44.862Z',
    );
    assert.equal(decodeFirestoreValue({ futureValue: 1 }), undefined);
});

test('project documents keep known fields, normalize lists and expose the document ID', () => {
    const project = projectFromDocument({
        name: 'projects/demo/databases/(default)/documents/projects/AbC123',
        fields: {
            id: { integerValue: '7' },
            title: { stringValue: 'Demo' },
            published: { booleanValue: true },
            tags: { arrayValue: { values: [{ stringValue: ' Web ' }, { integerValue: '1' }] } },
            internalNote: { stringValue: 'private' },
        },
    });
    assert.equal(project.docId, 'AbC123');
    assert.equal(project.id, 7);
    assert.equal(project.published, true);
    assert.deepEqual(project.tags, ['Web']);
    assert.deepEqual(project.learnings, []);
    assert.equal('learningsTr' in project, false);
    assert.equal('internalNote' in project, false);
    assert.equal('image' in project, false);
});

test('the public query filters drafts and archived records and can leave covers out', () => {
    const query = publicProjectsQuery({ includeImages: false });
    const filters = query.where.compositeFilter.filters.map(({ fieldFilter }) => [
        fieldFilter.field.fieldPath, fieldFilter.op, fieldFilter.value.booleanValue,
    ]);
    assert.deepEqual(filters, [['published', 'EQUAL', true], ['archived', 'EQUAL', false]]);
    assert.deepEqual(query.orderBy, [{ field: { fieldPath: 'order' }, direction: 'ASCENDING' }]);
    const paths = query.select.fields.map(({ fieldPath }) => fieldPath);
    assert.equal(paths.includes('image'), false);
    assert.equal(paths.includes('updatedAt'), true);
    assert.equal(publicProjectsQuery().select.fields.some(({ fieldPath }) => fieldPath === 'image'), true);
});
