import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { screenshotPath } from '../data/screenshots';
import Icon from './Icon';

const SWIPE_PX = 40;

function useSwipe(onSwipe) {
    const start = useRef(null);
    const swiped = useRef(false);
    return {
        // A swipe that ends on the image can also fire a click; that click must not open the large view.
        wasSwipe: () => swiped.current,
        handlers: {
            onPointerDown: (event) => { swiped.current = false; start.current = event.pointerType === 'mouse' ? null : event.clientX; },
            onPointerUp: (event) => {
                if (start.current === null) return;
                const distance = event.clientX - start.current;
                start.current = null;
                if (Math.abs(distance) < SWIPE_PX) return;
                swiped.current = true;
                onSwipe(distance < 0 ? 1 : -1);
            },
            onPointerCancel: () => { start.current = null; },
        },
    };
}

function Slides({ slides, view, onCoverError }) {
    return slides.map((slide, index) => {
        const role = index === view.index ? 'current' : index === view.previous ? 'leaving' : 'waiting';
        return (
            <img
                key={index}
                src={slide.src}
                alt={index === view.index ? slide.alt : ''}
                className={`gallery-slide ${role}`}
                decoding="async"
                fetchPriority={index === 0 ? undefined : 'low'}
                draggable="false"
                onError={slide.isCover ? onCoverError : undefined}
            />
        );
    });
}

function Bar({ slides, view, onStep, rotation = '', onRotate }) {
    const { t } = useLanguage();
    return (
        <div className="gallery-bar">
            <button type="button" className="gallery-arrow" onClick={() => onStep(-1)} aria-label={t('gallery.previous')}>
                <Icon name="arrow-left" />
            </button>
            <div className="gallery-info">
                {/* The active dot fills up while the gallery rotates; the end of that animation is the timer. */}
                <span className={`gallery-dots ${rotation}`} aria-hidden="true" onAnimationEnd={onRotate}>
                    {slides.map((slide, index) => <span key={index} className={index === view.index ? 'active' : undefined} />)}
                </span>
                <span className="gallery-caption" aria-live={rotation ? 'off' : 'polite'}>
                    {slides[view.index].isCover ? t('gallery.label') : slides[view.index].alt} · {view.index + 1}/{slides.length}
                </span>
            </div>
            <button type="button" className="gallery-arrow" onClick={() => onStep(1)} aria-label={t('gallery.next')}>
                <Icon name="arrow-right" />
            </button>
        </div>
    );
}

function LargeView({ slides, view, onStep, onClose }) {
    const { t } = useLanguage();
    const dialogRef = useRef(null);
    const [openedWith] = useState(view);
    const { handlers } = useSwipe(onStep);

    useEffect(() => {
        if (!dialogRef.current.open) dialogRef.current.showModal();
    }, []);

    const close = () => dialogRef.current.close();

    return (
        <dialog
            ref={dialogRef}
            className="gallery-dialog"
            aria-label={t('gallery.label')}
            onClose={onClose}
            onClick={(event) => { if (event.target === event.currentTarget) close(); }}
        >
            <button type="button" className="gallery-arrow gallery-close" onClick={close} aria-label={t('modal.close')}>
                <Icon name="close" />
            </button>
            <div className="gallery-large-stage" data-direction={view === openedWith ? undefined : view.direction} {...handlers}>
                <Slides slides={slides} view={view} />
            </div>
            <Bar slides={slides} view={view} onStep={onStep} />
        </dialog>
    );
}

/** The cover, if there is one, with the project's screenshots behind it. Shows each one once by itself, until the visitor takes over. */
export default function ProjectGallery({ title, cover, slug, screenshots, onCoverError }) {
    const { lang, t } = useLanguage();
    const [view, setView] = useState({ index: 0, previous: null, direction: undefined });
    const [isRotating, setIsRotating] = useState(true);
    const [isPaused, setIsPaused] = useState(false);
    const [isLarge, setIsLarge] = useState(false);
    const slides = [
        ...(cover ? [{ src: cover, alt: title, isCover: true }] : []),
        ...screenshots.map((text, index) => ({ src: `${import.meta.env.BASE_URL}${screenshotPath(slug, index)}`, alt: text[lang] })),
    ];

    const move = (offset) => setView(({ index }) => ({
        index: (index + offset + slides.length) % slides.length,
        previous: index,
        direction: offset > 0 ? 'next' : 'previous',
    }));
    const step = (offset) => { setIsRotating(false); move(offset); };
    const rotate = () => {
        if (view.index === slides.length - 1) setIsRotating(false);
        move(1);
    };
    const { handlers, wasSwipe } = useSwipe(step);

    // Keys pressed in the large view arrive here too.
    const handleKey = (event) => {
        if (event.key === 'ArrowLeft') step(-1);
        if (event.key === 'ArrowRight') step(1);
    };

    return (
        <div
            className="project-gallery"
            role="group"
            aria-label={t('gallery.label')}
            onKeyDown={handleKey}
            onPointerEnter={(event) => setIsPaused(event.pointerType === 'mouse')}
            onPointerLeave={() => setIsPaused(false)}
            onFocus={() => setIsPaused(true)}
            onBlur={() => setIsPaused(false)}
        >
            <button
                type="button"
                className="project-detail-image gallery-stage"
                data-direction={view.direction}
                aria-label={t('gallery.enlarge').replace('{title}', slides[view.index].alt)}
                onClick={() => { if (!wasSwipe()) { setIsRotating(false); setIsLarge(true); } }}
                {...handlers}
            >
                <Slides slides={slides} view={view} onCoverError={onCoverError} />
            </button>
            <Bar
                slides={slides}
                view={view}
                onStep={step}
                rotation={isRotating ? `rotating ${isPaused ? 'paused' : ''}` : ''}
                onRotate={rotate}
            />
            {isLarge && <LargeView slides={slides} view={view} onStep={step} onClose={() => setIsLarge(false)} />}
        </div>
    );
}
