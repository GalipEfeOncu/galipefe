import { normalizeProjectArrays } from './projectData.js';

const PROJECT_CACHE_KEY = 'galipefe_projects_cache_v2';
const LEGACY_CACHE_KEY = 'galipefe_projects_cache_v1';

export function readCachedProjects() {
    if (typeof window === 'undefined') return [];
    try {
        const value = window.localStorage.getItem(PROJECT_CACHE_KEY);
        const projects = value ? JSON.parse(value) : [];
        return Array.isArray(projects) ? projects.map(normalizeProjectArrays) : [];
    } catch {
        return [];
    }
}

export function writeCachedProjects(projects) {
    try {
        window.localStorage.removeItem(LEGACY_CACHE_KEY);
        if (projects.length > 0) window.localStorage.setItem(PROJECT_CACHE_KEY, JSON.stringify(projects));
        else window.localStorage.removeItem(PROJECT_CACHE_KEY);
    } catch {
        // Caching is a progressive enhancement; Firestore remains the source of truth.
    }
}
