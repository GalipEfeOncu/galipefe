import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_FILTERS, readFilters, selectProjects, writeFilters } from '../src/utils/projectFilters.js';
import { PROJECT_STATUSES } from '../src/utils/projectStatus.js';

const projects = [
    { title: 'Zeta', category: 'Games', status: 'Discontinued' },
    { title: 'Çınar', category: 'Web', status: 'Live' },
    { title: 'Delta', category: 'Games', status: 'Completed' },
    { title: 'Cebir', category: 'Unknown', status: 'Live' },
];
const titles = (filters) => selectProjects(projects, { ...DEFAULT_FILTERS, ...filters }, 'tr').map(({ title }) => title);

test('filters survive a round trip through the address bar', () => {
    for (const status of PROJECT_STATUSES) {
        const filters = { category: 'AI/Automation', status, sort: 'titleDesc' };
        assert.deepEqual(readFilters(`?${writeFilters('', filters)}`), filters);
    }
});

test('default filters leave a clean address and keep unrelated parameters', () => {
    assert.equal(writeFilters('?category=web&utm_source=cv', DEFAULT_FILTERS).toString(), 'utm_source=cv');
});

test('unknown parameter values fall back to the defaults', () => {
    assert.deepEqual(readFilters('?category=nope&status=Live&sort='), DEFAULT_FILTERS);
});

test('projects are filtered and sorted without changing the catalogue order', () => {
    assert.deepEqual(titles({}), ['Zeta', 'Çınar', 'Delta', 'Cebir']);
    assert.deepEqual(titles({ category: 'Games', status: 'Discontinued' }), ['Zeta']);
    assert.deepEqual(titles({ category: 'Other' }), ['Cebir']);
    assert.deepEqual(titles({ sort: 'titleAsc' }), ['Cebir', 'Çınar', 'Delta', 'Zeta']);
    assert.equal(projects[0].title, 'Zeta');
});
