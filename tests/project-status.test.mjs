import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PROJECT_STATUSES, projectStatusView } from '../src/utils/projectStatus.js';
import { translations } from '../src/data/translations.js';

test('the security rules accept exactly the statuses the app offers', () => {
    const rules = readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
    const allowed = rules.match(/data\.status in \[([^\]]+)\]/)[1].split(',').map((value) => value.trim().replaceAll("'", ''));
    assert.deepEqual(allowed.sort(), [...PROJECT_STATUSES].sort());
});

test('every status has its own style and a label in both languages', () => {
    assert.equal(new Set(PROJECT_STATUSES.map((status) => projectStatusView(status).className)).size, PROJECT_STATUSES.length);
    for (const status of PROJECT_STATUSES) {
        const path = projectStatusView(status).labelKey.split('.');
        for (const lang of ['en', 'tr']) {
            assert.equal(typeof path.reduce((node, key) => node?.[key], translations[lang]), 'string', `${lang} ${status}`);
        }
    }
});

test('an unknown status falls back to work in progress', () => {
    assert.equal(projectStatusView('Paused').className, 'wip');
});
