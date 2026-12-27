import { useEffect, useMemo, useState } from 'react';
import { draftChanges, openDraft, serializeDraft } from './draft.js';

const keyFor = (projectId) => `galipefe_admin_draft_${projectId}`;

function readDraft(initialForm, projectId, isNewProject) {
    let text = null;
    try { text = window.localStorage.getItem(keyFor(projectId)); } catch { /* recovery is optional */ }
    return openDraft(text, initialForm, isNewProject);
}

function removeDraft(projectId) {
    try { window.localStorage.removeItem(keyFor(projectId)); } catch { /* no-op */ }
}

export function useProjectDraft(initialForm, projectId, isNewProject) {
    const [opened] = useState(() => readDraft(initialForm, projectId, isNewProject));
    const [form, setForm] = useState(opened.form);
    const [baseline, setBaseline] = useState(opened.baseline);
    const [staleDraft, setStaleDraft] = useState(opened.staleDraft);
    const [loadedId, setLoadedId] = useState(projectId);

    // Only switching records resets the draft; a refreshed project list must not.
    if (loadedId !== projectId) {
        const next = readDraft(initialForm, projectId, isNewProject);
        setLoadedId(projectId);
        setForm(next.form);
        setBaseline(next.baseline);
        setStaleDraft(next.staleDraft);
    }

    const dirty = useMemo(() => Object.keys(draftChanges(form, baseline)).length > 0, [form, baseline]);

    useEffect(() => {
        // An older draft stays stored until the user has decided about it.
        if (!staleDraft) {
            if (dirty) {
                try { window.localStorage.setItem(keyFor(projectId), serializeDraft(form, baseline)); } catch { /* recovery is optional */ }
            } else {
                removeDraft(projectId);
            }
        }
        if (!dirty) return undefined;
        const warn = (event) => { event.preventDefault(); event.returnValue = ''; };
        window.addEventListener('beforeunload', warn);
        return () => window.removeEventListener('beforeunload', warn);
    }, [baseline, dirty, form, projectId, staleDraft]);

    const markSaved = (savedForm = form) => {
        setBaseline(savedForm);
        if (!staleDraft) removeDraft(projectId);
    };
    const discard = () => {
        setForm(baseline);
        if (!staleDraft) removeDraft(projectId);
    };
    const applyStaleDraft = () => {
        setForm((current) => ({ ...current, ...staleDraft }));
        setStaleDraft(null);
    };
    const dropStaleDraft = () => setStaleDraft(null);
    return { form, setForm, dirty, markSaved, discard, staleDraft, applyStaleDraft, dropStaleDraft };
}
