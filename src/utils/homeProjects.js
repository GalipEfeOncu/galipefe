// The first project of the catalogue is shown in the hero, the rest below it.
export const HOME_PROJECT_COUNT = 4;

const HOME_FIELDS = [
    'docId', 'id', 'title', 'status', 'image', 'link', 'demoLink', 'updatedAt',
    'subtitle', 'subtitleTr', 'subtitleEn',
];

/** The home page data written at build time: only what its cards show. */
export function pickHomeProjects(projects) {
    return (projects ?? []).slice(0, HOME_PROJECT_COUNT).map((project) => Object.fromEntries(
        HOME_FIELDS.filter((field) => project[field] !== undefined).map((field) => [field, project[field]]),
    ));
}
