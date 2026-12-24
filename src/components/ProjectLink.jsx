import { Link, useNavigate } from 'react-router-dom';
import { nextRoute, runViewTransition } from '../utils/viewTransition';

const loadDetailPage = () => import('./ProjectDetail');
const CARDS = '.showcase-card, .proj-featured-card, .proj-grid-card';
const MAX_WAIT_MS = 400;

/** A link to a project page. From a card, the clicked cover grows into the cover of that page. */
export default function ProjectLink({ to, state, ...props }) {
    const navigate = useNavigate();

    const prefetch = () => { loadDetailPage().catch(() => {}); };

    const handleClick = async (event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        const cover = event.currentTarget.closest(CARDS)?.querySelector('img');
        const go = () => navigate(to, { state });

        // The browser freezes the page during the transition, so the code must be here before it starts.
        const isReady = await Promise.race([
            loadDetailPage().then(() => true, () => false),
            new Promise((resolve) => { setTimeout(resolve, MAX_WAIT_MS, false); }),
        ]);
        if (!isReady) {
            go();
            return;
        }

        if (cover) cover.style.viewTransitionName = 'project-cover';
        runViewTransition(cover ? 'project' : 'route', async () => {
            if (cover) cover.style.viewTransitionName = '';
            const arrival = nextRoute();
            go();
            await arrival;
            // The transition already fades the page in; its own entry animation would play twice.
            const page = document.querySelector('.page');
            if (page) page.style.animation = 'none';
        });
    };

    return <Link to={to} state={state} onClick={handleClick} onPointerEnter={prefetch} onFocus={prefetch} {...props} />;
}
