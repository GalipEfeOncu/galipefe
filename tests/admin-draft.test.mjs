import test from 'node:test';
import assert from 'node:assert/strict';
import { draftChanges, openDraft, serializeDraft } from '../src/components/admin/draft.js';
import { locateErrors } from '../src/components/admin/formErrors.js';
import { nextProjectOrder } from '../src/utils/projectData.js';

const record = { docId: 'one', title: 'Eski', roleTr: 'Rol', published: true, tags: ['Web'], updatedAt: { seconds: 1 } };

test('a draft holds only the edits and returns on an unchanged record', () => {
    const text = serializeDraft({ ...record, title: 'Yeni' }, record);
    assert.deepEqual(JSON.parse(text), { docId: 'one', changes: { title: 'Yeni' }, base: { title: 'Eski' } });

    const opened = openDraft(text, record, false);
    assert.deepEqual([opened.form.title, opened.form.tags, opened.staleDraft], ['Yeni', ['Web'], null]);
});

test('a draft keeps newer values of fields it did not edit', () => {
    const text = serializeDraft({ ...record, title: 'Yeni' }, record);
    const opened = openDraft(text, { ...record, roleTr: 'Yeni rol' }, false);
    assert.deepEqual([opened.form.title, opened.form.roleTr, opened.staleDraft], ['Yeni', 'Yeni rol', null]);
});

test('a draft never replaces a field that was saved elsewhere in the meantime', () => {
    const text = serializeDraft({ ...record, title: 'Yeni' }, record);
    const newer = { ...record, title: 'Başka yerde kaydedildi' };
    const opened = openDraft(text, newer, false);
    assert.equal(opened.form, newer);
    assert.deepEqual(opened.staleDraft, { title: 'Yeni' });
});

test('drafts in the previous format ask first, except for a project that was never saved', () => {
    const old = JSON.stringify({ ...record, title: 'Yarım' });
    assert.deepEqual(openDraft(old, record, false).staleDraft, { title: 'Yarım' });
    assert.equal(openDraft(JSON.stringify(record), record, false).staleDraft, null);

    const blank = { docId: 'fresh', title: '' };
    const opened = openDraft(JSON.stringify({ docId: 'first', title: 'Yarım' }), blank, true);
    assert.deepEqual([opened.form, opened.staleDraft], [{ docId: 'first', title: 'Yarım' }, null]);
    assert.deepEqual(draftChanges({ ...opened.form, title: '' }, opened.baseline), {});
});

test('missing and damaged drafts open the record', () => {
    for (const text of [null, '', '{', 'null', '3']) assert.equal(openDraft(text, record, false).form, record);
});

test('the editor moves to the first invalid field and shows a hidden language', () => {
    assert.deepEqual(locateErrors({ title: 'x', subtitleEn: 'x' }, 'tr'), { section: 'general', locale: 'tr' });
    assert.deepEqual(locateErrors({ descriptionEn: 'x' }, 'tr'), { section: 'content', locale: 'side' });
    assert.deepEqual(locateErrors({ descriptionTr: 'x' }, 'tr'), { section: 'content', locale: 'tr' });
    assert.deepEqual(locateErrors({ demoLink: 'x' }, 'en'), { section: 'links', locale: 'en' });
});

test('a new project goes after the last one even when the order has gaps', () => {
    assert.equal(nextProjectOrder([{ order: 0 }, { order: 10 }, { order: 3 }, {}]), 11);
    assert.equal(nextProjectOrder([]), 0);
});
