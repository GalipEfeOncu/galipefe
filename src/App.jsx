import { useState, useEffect, useLayoutEffect, Suspense, useRef, useSyncExternalStore } from 'react';
import { Routes, Route, useLocation, useNavigationType } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import Icon from './components/Icon';
import PageErrorBoundary from './components/PageErrorBoundary';
import { useLanguage } from './context/LanguageContext';
import { lazyPage } from './utils/lazyPage';
import { restoreScroll, savedScroll, saveScroll, takeOverScrollRestoration } from './utils/scrollMemory';
import { announceRoute, circleFrom, runViewTransition } from './utils/viewTransition';

const About = lazyPage(() => import('./components/About'));
const Projects = lazyPage(() => import('./components/Projects'));
const Contact = lazyPage(() => import('./components/Contact'));
const TypingTest = lazyPage(() => import('./components/TypingTest'));
const Admin = lazyPage(() => import('./components/Admin'));
const NotFound = lazyPage(() => import('./components/NotFound'));
const ProjectDetail = lazyPage(() => import('./components/ProjectDetail'));

let themeWithoutStorage = null;

function getPreferredTheme() {
    if (typeof window === 'undefined') return 'dark';

    try {
        const saved = window.localStorage.getItem('site_theme');
        if (saved === 'dark' || saved === 'light') return saved;
    } catch {
        if (themeWithoutStorage) return themeWithoutStorage;
    }

    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

function subscribeToTheme(onChange) {
    window.addEventListener('storage', onChange);
    window.addEventListener('portfolio-theme-change', onChange);
    const media = window.matchMedia('(prefers-color-scheme: light)');
    media.addEventListener('change', onChange);
    return () => {
        window.removeEventListener('storage', onChange);
        window.removeEventListener('portfolio-theme-change', onChange);
        media.removeEventListener('change', onChange);
    };
}

function saveTheme(nextTheme) {
    try {
        window.localStorage.setItem('site_theme', nextTheme);
        themeWithoutStorage = null;
    } catch {
        themeWithoutStorage = nextTheme;
    }
    document.documentElement.setAttribute('data-theme', nextTheme);
    window.dispatchEvent(new Event('portfolio-theme-change'));
}

function PageLoader() {
    const { t } = useLanguage();
    return (
        <div className="page-loader" role="status" aria-live="polite">
            <span className="page-loader-spinner" aria-hidden="true" />
            <span>{t('app.loadingPage')}</span>
        </div>
    );
}

const HASH_TARGET_TIMEOUT_MS = 10000;

function findHashTarget(hash) {
    const id = hash.slice(1);
    try {
        return document.getElementById(decodeURIComponent(id));
    } catch {
        return document.getElementById(id);
    }
}

function scrollToTarget(target) {
    const headerBottom = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
        top: window.scrollY + target.getBoundingClientRect().top - headerBottom - 24,
        behavior: reduceMotion ? 'auto' : 'smooth',
    });
    target.focus({ preventScroll: true });
    if (document.activeElement !== target) {
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
    }
}

/** Must stay before <main>: its cleanup reads the scroll position while the old page is still in place. */
function ScrollManager() {
    const { pathname, search, hash, key } = useLocation();
    const navigationType = useNavigationType();
    const page = pathname + search;
    const saved = savedScroll(page);
    const shownPageRef = useRef(null);
    const restoredKeyRef = useRef(null);

    useEffect(takeOverScrollRestoration, []);

    useLayoutEffect(() => {
        const isFirstPage = shownPageRef.current === null || shownPageRef.current === page; // StrictMode runs it twice
        shownPageRef.current = page;
        let letGo;
        // The browser places the first page itself. Only the project filters navigate with replace.
        if (!isFirstPage && navigationType !== 'REPLACE') {
            const isBackOrForward = navigationType === 'POP';
            const isOpenedProject = !isBackOrForward && pathname.startsWith('/projects/');
            const isRestored = saved !== undefined && !isOpenedProject && (isBackOrForward || hash.length < 2);
            restoredKeyRef.current = isRestored ? key : null;
            letGo = restoreScroll(isRestored ? saved : 0);
        }
        return () => {
            saveScroll(page);
            letGo?.();
        };
        // Runs once per page; the other values describe the navigation that opened it.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page]);

    useEffect(() => {
        announceRoute();
        const frame = window.requestAnimationFrame(() => {
            document.getElementById('main-content')?.focus({ preventScroll: true });
        });
        return () => window.cancelAnimationFrame(frame);
    }, [pathname]);

    // `key` changes on every navigation, so following the same hash link again scrolls again.
    useEffect(() => {
        // Going back to a hash address continues where the page was left, as browsers do.
        if (hash.length < 2 || restoredKeyRef.current === key) return undefined;

        // The target belongs to a lazy page, so wait for it, but not forever.
        let observer;
        let timer;
        const stopWaiting = () => {
            observer?.disconnect();
            window.clearTimeout(timer);
        };
        const tryScroll = () => {
            const target = findHashTarget(hash);
            if (!target) return false;
            stopWaiting();
            scrollToTarget(target);
            return true;
        };
        const frame = window.requestAnimationFrame(() => {
            if (tryScroll()) return;
            observer = new MutationObserver(tryScroll);
            observer.observe(document.getElementById('main-content'), { childList: true, subtree: true });
            timer = window.setTimeout(stopWaiting, HASH_TARGET_TIMEOUT_MS);
        });
        return () => {
            window.cancelAnimationFrame(frame);
            stopWaiting();
        };
    }, [pathname, hash, key]);

    return null;
}

function App({ prerenderData }) {
    const { t } = useLanguage();
    const theme = useSyncExternalStore(subscribeToTheme, getPreferredTheme, () => 'dark');

    useEffect(() => {
        if (getPreferredTheme() === theme) document.documentElement.setAttribute('data-theme', theme);
    }, [theme]);

    // The update runs after the press, so it reads the theme then; `theme` may be stale by that time.
    const toggleTheme = (event) => runViewTransition(
        'theme',
        () => saveTheme(getPreferredTheme() === 'dark' ? 'light' : 'dark'),
        circleFrom(event.currentTarget),
    );

    const [showScrollTop, setShowScrollTop] = useState(false);
    const tickingRef = useRef(false);

    useEffect(() => {
        const handleScroll = () => {
            if (!tickingRef.current) {
                tickingRef.current = true;
                requestAnimationFrame(() => {
                    const shouldShow = window.scrollY > 400;
                    setShowScrollTop(prev => prev !== shouldShow ? shouldShow : prev);
                    tickingRef.current = false;
                });
            }
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const scrollToTop = () => {
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    };

    return (
        <>
            <ScrollManager />
            <a
                href="#main-content"
                className="skip-link"
                onClick={(e) => {
                    e.preventDefault();
                    const main = document.getElementById('main-content');
                    if (main) { main.focus(); main.scrollIntoView(); }
                }}
            >{t('app.skipToContent')}</a>
            <Header theme={theme} toggleTheme={toggleTheme} />
            <main id="main-content" tabIndex="-1">
                <PageErrorBoundary>
                    <Suspense fallback={<PageLoader />}>
                        <Routes>
                            <Route path="/" element={<About initialAge={prerenderData?.age} initialProjects={prerenderData?.homeProjects} />} />
                            <Route path="/projects" element={<Projects initialProjects={prerenderData?.projects} />} />
                            <Route path="/projects/:slug" element={<ProjectDetail initialProject={prerenderData?.project} initialNeighbors={prerenderData?.neighbors} />} />
                            <Route path="/contact" element={<Contact />} />
                            <Route path="/typing-test" element={<TypingTest />} />
                            <Route path="/admin" element={<Admin />} />
                            <Route path="*" element={<NotFound />} />
                        </Routes>
                    </Suspense>
                </PageErrorBoundary>
            </main>
            <Footer year={prerenderData?.year} />
            <button
                onClick={scrollToTop}
                className="scroll-to-top"
                aria-label={t('app.scrollToTop')}
                aria-hidden={!showScrollTop}
                tabIndex={showScrollTop ? 0 : -1}
                style={{
                    position: 'fixed',
                    bottom: 24,
                    right: 24,
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    background: 'var(--panel)',
                    border: '1px solid var(--border)',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                    color: 'var(--accent)',
                    fontSize: 18,
                    cursor: 'pointer',
                    display: 'grid',
                    placeItems: 'center',
                    zIndex: 90,
                    opacity: showScrollTop ? 1 : 0,
                    pointerEvents: showScrollTop ? 'auto' : 'none',
                    transform: showScrollTop ? 'translateY(0)' : 'translateY(8px)',
                }}
            >
                <Icon name="arrow-up" size={18} />
            </button>
        </>
    );
}

export default App;
