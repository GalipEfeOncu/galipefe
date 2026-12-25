let latest = null;

/**
 * Runs `update` inside a browser view transition. `kind` is set on <html> as
 * `data-transition` while it plays, so the stylesheet can animate each kind differently.
 * Without browser support or with reduced motion, `update` simply runs.
 */
export function runViewTransition(kind, update) {
    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        update();
        return;
    }
    const root = document.documentElement;
    root.dataset.transition = kind;
    const transition = document.startViewTransition(update);
    latest = transition;
    const finish = () => { if (latest === transition) delete root.dataset.transition; };
    transition.finished.then(finish, finish);
    // A newer transition or a hidden tab skips the animation; the update itself still runs.
    transition.ready.catch(() => {});
}

let announce = () => {};

/** Resolves once the next route is on screen, or after a second if it never arrives. */
export function nextRoute() {
    return new Promise((resolve) => {
        announce = resolve;
        setTimeout(resolve, 1000);
    });
}

/** Called by the app after a route change has been rendered and scrolled into place. */
export function announceRoute() {
    announce();
}
