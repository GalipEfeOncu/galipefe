import { normalizeProjectArrays } from './projectData.js';

export const PROJECT_FIELDS = [
    'id', 'translationKey', 'published', 'archived', 'category', 'title', 'status', 'subtitle', 'subtitleEn', 'subtitleTr',
    'description', 'descriptionEn', 'descriptionTr', 'role', 'roleEn', 'roleTr', 'outcome',
    'outcomeEn', 'outcomeTr', 'learnings', 'learningsEn', 'learningsTr', 'tags', 'image', 'icon',
    'link', 'demoLink', 'order', 'updatedAt',
];

export function decodeFirestoreValue(value) {
    if ('nullValue' in value) return null;
    if ('booleanValue' in value) return value.booleanValue;
    if ('integerValue' in value) return Number(value.integerValue);
    if ('doubleValue' in value) return value.doubleValue;
    if ('stringValue' in value) return value.stringValue;
    if ('timestampValue' in value) return new Date(value.timestampValue);
    if ('referenceValue' in value) return value.referenceValue;
    if ('bytesValue' in value) return value.bytesValue;
    if ('geoPointValue' in value) return value.geoPointValue;
    if ('arrayValue' in value) return (value.arrayValue.values ?? []).map(decodeFirestoreValue);
    if ('mapValue' in value) {
        return Object.fromEntries(Object.entries(value.mapValue.fields ?? {}).map(([key, entry]) => [key, decodeFirestoreValue(entry)]));
    }
    return undefined;
}

export function projectFromDocument(document) {
    const project = {};
    for (const key of PROJECT_FIELDS) {
        const value = document.fields?.[key] && decodeFirestoreValue(document.fields[key]);
        if (value !== undefined) project[key] = value;
    }
    return normalizeProjectArrays({ ...project, docId: document.name.split('/').at(-1) });
}

/** Published, unarchived projects by `order`. Covers can be left out because they are large data URLs. */
export function publicProjectsQuery({ includeImages = true } = {}) {
    const fields = includeImages ? PROJECT_FIELDS : PROJECT_FIELDS.filter((field) => field !== 'image');
    return {
        select: { fields: fields.map((fieldPath) => ({ fieldPath })) },
        from: [{ collectionId: 'projects' }],
        where: {
            compositeFilter: {
                op: 'AND',
                filters: [
                    { fieldFilter: { field: { fieldPath: 'published' }, op: 'EQUAL', value: { booleanValue: true } } },
                    { fieldFilter: { field: { fieldPath: 'archived' }, op: 'EQUAL', value: { booleanValue: false } } },
                ],
            },
        },
        orderBy: [{ field: { fieldPath: 'order' }, direction: 'ASCENDING' }],
        limit: 1000,
    };
}

export function firestoreDocumentsUrl(projectId) {
    return `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`;
}
