let latest = null;

/**
 * Runs `update` inside a browser view transition. `kind` is set on <html> as
 * `data-transition` while it plays, so the stylesheet can animate each kind differently.
 * `onReady` can start script animations once the new page is on screen.
 * Without browser support or with reduced motion, only `update` runs.
 */
export function runViewTransition(kind, update, onReady) {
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
    transition.ready.then(onReady, () => {});
}

/** Returns an `onReady` that reveals the new page in a circle growing from the centre of `element`. */
export function circleFrom(element) {
    const { left, top, width, height } = element.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    return () => document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 550, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' },
    );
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
