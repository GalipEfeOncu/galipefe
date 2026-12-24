import { projectSlug } from './projectSlug.js';

/** The projects before and after `slug` in catalogue order, or null when it is not in the list. */
export function findNeighbors(projects, slug) {
    const index = (projects ?? []).findIndex((project) => projectSlug(project) === slug);
    if (index < 0) return null;
    return { previous: projects[index - 1] ?? null, next: projects[index + 1] ?? null };
}

/** The build-time version: the links only need an address and a title. */
export function pickNeighbors(projects, slug) {
    const summary = (project) => project && { docId: project.docId, id: project.id, title: project.title };
    const neighbors = findNeighbors(projects, slug);
    return neighbors && { previous: summary(neighbors.previous), next: summary(neighbors.next) };
}
