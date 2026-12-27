function stringList(value) {
    if (!Array.isArray(value)) return [];
    return value
        .filter((item) => typeof item === 'string')
        .map((item) => item.trim())
        .filter(Boolean);
}

/** The position after the last project. Deleted projects leave gaps, so the count is not enough. */
export function nextProjectOrder(projects) {
    return Math.max(-1, ...projects.map((project) => project.order ?? -1)) + 1;
}

export function normalizeProjectArrays(project) {
    const data = project && typeof project === 'object' && !Array.isArray(project) ? project : {};
    return {
        ...data,
        tags: [...new Set(stringList(data.tags))],
        learnings: stringList(data.learnings),
        // A missing list stays missing: it may fall back to the shared list, a cleared one may not.
        ...('learningsTr' in data ? { learningsTr: stringList(data.learningsTr) } : {}),
        ...('learningsEn' in data ? { learningsEn: stringList(data.learningsEn) } : {}),
    };
}
