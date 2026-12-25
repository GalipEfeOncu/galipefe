// Short, stable names for the address bar: /projects?category=games&status=completed&sort=title-asc
const CATEGORY_PARAMS = { 'AI/Automation': 'ai', Web: 'web', Games: 'games', Tools: 'tools', Other: 'other' };
const STATUS_PARAMS = { Live: 'live', Completed: 'completed', 'Work in Progress': 'wip', Discontinued: 'discontinued' };
const SORT_PARAMS = { titleAsc: 'title-asc', titleDesc: 'title-desc' };

export const CATEGORY_KEYS = Object.keys(CATEGORY_PARAMS);
export const DEFAULT_FILTERS = { category: 'All', status: 'All', sort: 'featured' };

const FIELDS = { category: CATEGORY_PARAMS, status: STATUS_PARAMS, sort: SORT_PARAMS };

/** Unknown values fall back to the default instead of showing an empty page. */
export function readFilters(search) {
    const params = new URLSearchParams(search);
    return Object.fromEntries(Object.entries(FIELDS).map(([field, values]) => [
        field,
        Object.keys(values).find((key) => values[key] === params.get(field)) ?? DEFAULT_FILTERS[field],
    ]));
}

/** Updates only the filter parameters, so others (such as campaign tags) stay in the address. */
export function writeFilters(search, filters) {
    const params = new URLSearchParams(search);
    for (const [field, values] of Object.entries(FIELDS)) {
        const value = values[filters[field]];
        if (value) params.set(field, value);
        else params.delete(field);
    }
    return params;
}

export function filterByCategory(projects, category) {
    if (category === 'All') return projects;
    return projects.filter((project) => (CATEGORY_KEYS.includes(project.category) ? project.category : 'Other') === category);
}

export function selectProjects(projects, { category, status, sort }, lang) {
    const matching = filterByCategory(projects, category).filter((project) => status === 'All' || project.status === status);
    if (sort === 'featured') return matching;
    const direction = sort === 'titleDesc' ? -1 : 1;
    return [...matching].sort((a, b) => direction * a.title.localeCompare(b.title, lang));
}
