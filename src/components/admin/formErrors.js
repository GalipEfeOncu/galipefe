const SECTIONS = {
    title: 'general', status: 'general', image: 'media', link: 'links', demoLink: 'links', id: 'advanced', translationKey: 'advanced',
};

/** Where the editor has to go so that the first invalid field is on screen. */
export function locateErrors(errors, locale) {
    const keys = Object.keys(errors);
    const section = SECTIONS[keys[0]] ?? 'content';
    const hiddenLanguage = { tr: /En$/, en: /Tr$/ }[locale];
    const isHidden = section === 'content' && hiddenLanguage && keys.some((key) => hiddenLanguage.test(key));
    return { section, locale: isHidden ? 'side' : locale };
}
