function getLocalizedField(project, lang, field) {
    const localizedField = lang === 'tr' ? `${field}Tr` : `${field}En`;
    const otherLocalizedField = lang === 'tr' ? `${field}En` : `${field}Tr`;
    return project[localizedField] ?? project[field] ?? project[otherLocalizedField];
}

/** An empty list falls back to the other language; the older shared list is used only when neither exists. */
function getLearnings(project, lang) {
    const { learningsTr, learningsEn } = project;
    const lists = lang === 'tr' ? [learningsTr, learningsEn] : [learningsEn, learningsTr];
    const localized = lists.find((list) => Array.isArray(list) && list.length > 0);
    if (localized) return localized;
    return learningsTr === undefined && learningsEn === undefined && Array.isArray(project.learnings) ? project.learnings : [];
}

export function getProjectContent(project, lang) {

    return {
        subtitle: getLocalizedField(project, lang, 'subtitle') ?? '',
        description: getLocalizedField(project, lang, 'description') ?? '',
        role: getLocalizedField(project, lang, 'role') ?? '',
        outcome: getLocalizedField(project, lang, 'outcome') ?? '',
        learnings: getLearnings(project, lang).filter((item) => typeof item === 'string'),
    };
}
