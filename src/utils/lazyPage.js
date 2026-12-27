import { lazy } from 'react';

const RELOAD_KEY = 'galipefe_page_reload';
const RELOAD_PAUSE_MS = 60_000;

/** Reloads the page unless that was just tried, so a file that stays missing cannot cause a loop. */
function reloadOnce() {
    if (!navigator.onLine) return false; // The browser's offline page would replace the site.
    try {
        const last = Number(window.sessionStorage.getItem(RELOAD_KEY));
        if (Date.now() - last < RELOAD_PAUSE_MS) return false;
        window.sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
    } catch {
        return false;
    }
    window.location.reload();
    return true;
}

/**
 * React.lazy for pages. A new deployment removes the files that an open tab still points to, so a
 * page that cannot be loaded reloads the address once to get the current files.
 */
export function lazyPage(load) {
    return lazy(() => load().catch((error) => {
        if (typeof window !== 'undefined' && reloadOnce()) return new Promise(() => {}); // Keeps the loader until the reload.
        throw error;
    }));
}
