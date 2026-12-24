function instant(value) {
    if (value === null || value === undefined) return null;
    const time = new Date(value).getTime();
    return Number.isFinite(time) ? time : null;
}

/** Accepts Date objects and ISO strings of any precision. A missing or invalid date matches nothing. */
export function isSameInstant(first, second) {
    const time = instant(first);
    return time !== null && time === instant(second);
}

// Prerendered projects carry no `imageUpdatedAt`; their cover belongs to `updatedAt`.
function imageVersion(project) {
    return 'imageUpdatedAt' in project ? project.imageUpdatedAt : project.updatedAt;
}

/** True when the project came from a list response and its current cover has not been downloaded yet. */
export function isImagePending(project) {
    if (!('imageUpdatedAt' in project)) return false;
    return project.updatedAt ? !isSameInstant(project.imageUpdatedAt, project.updatedAt) : !project.image;
}

/**
 * Adds already known covers to projects listed without `image`. An outdated
 * cover stays visible, but its document is reported in `pendingImages`.
 */
export function reuseProjectImages(projects, knownProjects = []) {
    const pendingImages = [];
    const merged = projects.map((project) => {
        const known = knownProjects.filter((item) => item?.docId === project.docId);
        const current = known.find((item) => isSameInstant(imageVersion(item), project.updatedAt));
        const source = current ?? known.find((item) => item.image);
        if (!current) pendingImages.push(project.docId);
        return {
            ...project,
            ...(source?.image ? { image: source.image } : {}),
            imageUpdatedAt: current ? project.updatedAt : (source && imageVersion(source)) ?? null,
        };
    });
    return { projects: merged, pendingImages };
}

/** Applies downloaded covers (docId → image). Projects without an entry are left as they are. */
export function applyProjectImages(projects, images) {
    return projects.map((project) => images.has(project.docId)
        ? { ...project, image: images.get(project.docId), imageUpdatedAt: project.updatedAt ?? null }
        : project);
}
