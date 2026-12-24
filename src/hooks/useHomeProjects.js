import { useCallback, useEffect, useRef, useState } from 'react';
import { publicProjectService } from '../services/publicProjectService';
import { HOME_PROJECT_COUNT } from '../utils/homeProjects';
import { readCachedProjects } from '../utils/projectCache';
import { applyProjectImages } from '../utils/projectImages';

/**
 * The first projects of the catalogue. Starts with the build-time data or the
 * cached catalogue and then refreshes; a failed request keeps what is shown.
 */
export default function useHomeProjects(initialProjects) {
    const [projects, setProjects] = useState(() => initialProjects ?? []);
    const projectsRef = useRef(projects);
    const mountedRef = useRef(false);
    const recoveredRef = useRef(new Set());

    const show = useCallback((next) => {
        if (!mountedRef.current) return;
        projectsRef.current = next;
        setProjects(next);
    }, []);

    const loadImages = useCallback(async (docIds) => {
        const images = await publicProjectService.getProjectImages(docIds);
        if (images.size > 0) show(applyProjectImages(projectsRef.current, images));
    }, [show]);

    useEffect(() => {
        mountedRef.current = true;
        const cached = readCachedProjects();
        const load = async () => {
            if (projectsRef.current.length === 0) show(cached.slice(0, HOME_PROJECT_COUNT));
            const result = await publicProjectService.getProjects({
                getKnownProjects: () => [...projectsRef.current, ...cached],
            });
            if (!result.ok) return;
            const next = result.projects.slice(0, HOME_PROJECT_COUNT);
            show(next);
            const pending = next.map((project) => project.docId).filter((docId) => result.pendingImages.includes(docId));
            if (pending.length > 0) loadImages(pending);
        };
        load();
        return () => { mountedRef.current = false; };
    }, [loadImages, show]);

    // A remembered cover can point at a build file that a later deployment removed.
    const recoverImage = useCallback((project) => {
        if (!project.docId || project.image.startsWith('data:') || recoveredRef.current.has(project.docId)) return;
        recoveredRef.current.add(project.docId);
        loadImages([project.docId]);
    }, [loadImages]);

    return { projects, recoverImage };
}
