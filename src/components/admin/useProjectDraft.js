import { useEffect, useMemo, useState } from 'react';

const keyFor = (projectId) => `galipefe_admin_draft_${projectId}`;

function restoreDraft(initialForm, projectId) {
    try {
        const saved = window.localStorage.getItem(keyFor(projectId));
        return saved ? { ...initialForm, ...JSON.parse(saved) } : initialForm;
    } catch {
        return initialForm;
    }
}

export function useProjectDraft(initialForm, projectId) {
    const [form, setForm] = useState(() => restoreDraft(initialForm, projectId));
    const [baseline, setBaseline] = useState(initialForm);
    const [loadedId, setLoadedId] = useState(projectId);

    // Only switching records resets the draft; a refreshed project list must not.
    if (loadedId !== projectId) {
        setLoadedId(projectId);
        setForm(restoreDraft(initialForm, projectId));
        setBaseline(initialForm);
    }

    const dirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(baseline), [form, baseline]);

    useEffect(() => {
        if (!dirty) return undefined;
        try { window.localStorage.setItem(keyFor(projectId), JSON.stringify(form)); } catch { /* recovery is optional */ }
        const warn = (event) => { event.preventDefault(); event.returnValue = ''; };
        window.addEventListener('beforeunload', warn);
        return () => window.removeEventListener('beforeunload', warn);
    }, [dirty, form, projectId]);

    const markSaved = (savedForm = form) => {
        setBaseline(savedForm);
        try { window.localStorage.removeItem(keyFor(projectId)); } catch { /* no-op */ }
    };
    const discard = () => {
        setForm(baseline);
        try { window.localStorage.removeItem(keyFor(projectId)); } catch { /* no-op */ }
    };
    return { form, setForm, dirty, markSaved, discard };
}
