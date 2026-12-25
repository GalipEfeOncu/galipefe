const SETTLE_MS = 3000;
const USER_EVENTS = ['wheel', 'touchstart', 'pointerdown', 'keydown'];

// Page address (path and query) → last scroll position. Lives until the next full page load.
const positions = new Map();
let held = null; // { top: the wanted position, reached: what the page allowed so far }

const hasMoved = () => Math.abs(window.scrollY - held.reached) > 2;

export function savedScroll(page) {
    return positions.get(page);
}

/** Leaving before a position could be restored keeps that position, not the point reached so far. */
export function saveScroll(page) {
    positions.set(page, held && !hasMoved() ? held.top : window.scrollY);
}

/**
 * Scrolls to `top` at once and holds it while the page settles: lists and images arrive later, so
 * the page can be too short at first or shift. Ends when the user or anything else scrolls, or
 * after a few seconds. Returns a function that lets go.
 */
export function restoreScroll(top) {
    const apply = () => {
        window.scrollTo({ top, behavior: 'instant' });
        held = { top, reached: window.scrollY };
    };
    if (top === 0) {
        window.scrollTo({ top, behavior: 'instant' });
        return () => {};
    }
    apply();

    const letGoIfMoved = () => {
        const bottom = document.documentElement.scrollHeight - window.innerHeight;
        // A page that got shorter also moves the position, but only to its bottom.
        if (hasMoved() && window.scrollY < bottom - 2) letGo();
    };
    const observer = new ResizeObserver(apply);
    const timer = window.setTimeout(letGo, SETTLE_MS);
    function letGo() {
        held = null;
        document.body.style.overflowAnchor = '';
        observer.disconnect();
        window.clearTimeout(timer);
        window.removeEventListener('scroll', letGoIfMoved);
        USER_EVENTS.forEach((type) => window.removeEventListener(type, letGo, true));
    }
    // Scroll anchoring would follow content that moves while the page is still incomplete.
    document.body.style.overflowAnchor = 'none';
    observer.observe(document.body);
    window.addEventListener('scroll', letGoIfMoved, { passive: true });
    USER_EVENTS.forEach((type) => window.addEventListener(type, letGo, { capture: true, passive: true }));
    return letGo;
}

/**
 * On back/forward the browser would scroll the old page before the new one is rendered, so its
 * own restoration is switched off. It stays on for reloads and for returning from another site.
 */
export function takeOverScrollRestoration() {
    const takeOver = () => { window.history.scrollRestoration = 'manual'; };
    const handBack = () => { window.history.scrollRestoration = 'auto'; };
    // `pageshow` follows `load`, when the browser has finished restoring. A slow file can delay
    // both, so the press or key that starts a navigation counts too.
    const events = ['pageshow', 'pointerdown', 'keydown'];
    if (document.readyState === 'complete') takeOver();
    events.forEach((type) => window.addEventListener(type, takeOver, true));
    window.addEventListener('pagehide', handBack);
    return () => {
        handBack();
        events.forEach((type) => window.removeEventListener(type, takeOver, true));
        window.removeEventListener('pagehide', handBack);
    };
}
