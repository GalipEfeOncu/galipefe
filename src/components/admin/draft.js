// Form fields are text or yes/no values; everything else on a record is carried along unedited.
const isEditable = (value) => typeof value === 'string' || typeof value === 'boolean';

/** The fields that differ from `baseline`. `docId` names the record and is not content. */
export function draftChanges(form, baseline) {
    return Object.fromEntries(Object.entries(form).filter(([key, value]) => (
        key !== 'docId' && isEditable(value) && value !== baseline[key]
    )));
}

/** Keeps only the edits, each with the value it replaced, so a newer record can be recognised later. */
export function serializeDraft(form, baseline) {
    const changes = draftChanges(form, baseline);
    const base = Object.fromEntries(Object.keys(changes).map((key) => [key, baseline[key]]));
    return JSON.stringify({ docId: form.docId, changes, base });
}

/**
 * Opens the editor with a stored draft. When an edited field has a different saved value by now, the
 * saved record is shown instead and the edits are returned as `staleDraft` for the user to decide.
 */
export function openDraft(text, initialForm, isNewProject) {
    const clean = { form: initialForm, baseline: initialForm, staleDraft: null };
    let saved;
    try {
        saved = JSON.parse(text);
    } catch {
        return clean;
    }
    if (!saved || typeof saved !== 'object') return clean;

    // Drafts from before this format hold the whole form and not what it was based on.
    const { base, changes } = saved.changes ? saved : { changes: saved };
    const edits = draftChanges({ ...initialForm, ...changes }, initialForm);
    if (Object.keys(edits).length === 0) return clean;

    const isStale = !isNewProject && Object.keys(edits).some((key) => !base || base[key] !== initialForm[key]);
    if (isStale) return { ...clean, staleDraft: edits };

    // A new project keeps its document ID, so that saving again cannot create a second one.
    const baseline = isNewProject && saved.docId ? { ...initialForm, docId: saved.docId } : initialForm;
    return { form: { ...baseline, ...edits }, baseline, staleDraft: null };
}
