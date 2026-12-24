import { useState, useEffect, useCallback, useRef, useSyncExternalStore } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { getProjectContent } from '../utils/projectContent';
import { readCachedProjects, writeCachedProjects } from '../utils/projectCache';
import { CATEGORY_KEYS, DEFAULT_FILTERS, filterByCategory, readFilters, selectProjects, writeFilters } from '../utils/projectFilters';
import { applyProjectImages } from '../utils/projectImages';
import { projectPath } from '../utils/projectSlug';
import { publicProjectService } from '../services/publicProjectService';
import useSEO from '../hooks/useSEO';
import { PROJECT_STATUSES, projectStatusView } from '../utils/projectStatus';
import Icon from './Icon';
import ProjectLink from './ProjectLink';
import StatusBadge from './StatusBadge';

const subscribeToNothing = () => () => {};

function ProjectImage({ project, className, loading = 'lazy', onLoadError }) {
    const [failedImage, setFailedImage] = useState(null);
    if (project.image && project.image !== failedImage) {
        return (
            <img
                src={project.image}
                alt={project.title}
                onError={() => { setFailedImage(project.image); onLoadError(project); }}
                className={className}
                loading={loading}
                decoding="async"
            />
        );
    }
    return (
        <div className="proj-img-fallback">
            [{project.icon || '◇'} {project.title}]
        </div>
    );
}

export default function Projects({ initialProjects }) {
    const { t, lang } = useLanguage();
    const navigate = useNavigate();
    const { search } = useLocation();
    // The static HTML knows no query string, so the filters apply only after hydration.
    const isHydrated = useSyncExternalStore(subscribeToNothing, () => true, () => false);
    const filters = isHydrated ? readFilters(search) : DEFAULT_FILTERS;
    const setFilter = (change) => {
        // The address is already current when a second click arrives before the re-render.
        const current = window.location.search;
        navigate({ search: writeFilters(current, { ...readFilters(current), ...change }).toString() }, { replace: true });
    };
    const [isPanelOpen, setIsPanelOpen] = useState(false);
    const [projectList, setProjectList] = useState(() => Array.isArray(initialProjects) ? initialProjects : []);
    const [loading, setLoading] = useState(() => !Array.isArray(initialProjects));
    const [loadError, setLoadError] = useState(false);
    const [showStaleNotice, setShowStaleNotice] = useState(false);
    const isMounted = useRef(false);
    const projectListRef = useRef(projectList);
    const recoveredImagesRef = useRef(new Set());

    const showProjects = useCallback((projects) => {
        projectListRef.current = projects;
        writeCachedProjects(projects);
        if (isMounted.current) setProjectList(projects);
    }, []);

    const loadImages = useCallback(async (docIds) => {
        const images = await publicProjectService.getProjectImages(docIds);
        if (images.size > 0) showProjects(applyProjectImages(projectListRef.current, images));
    }, [showProjects]);

    // A remembered cover can point at a build file that a later deployment removed.
    const recoverImage = useCallback((project) => {
        if (!project.docId || project.image.startsWith('data:') || recoveredImagesRef.current.has(project.docId)) return;
        recoveredImagesRef.current.add(project.docId);
        loadImages([project.docId]);
    }, [loadImages]);

    useSEO({ titleKey: 'projects.title', descriptionKey: 'seo.projectsDesc' });

    const loadProjects = useCallback(async () => {
        if (isMounted.current) {
            setLoadError(false);
            setShowStaleNotice(false);
        }
        try {
            const result = await publicProjectService.getProjects({
                getKnownProjects: () => [...projectListRef.current, ...readCachedProjects()],
            });
            if (!isMounted.current) return;
            if (result.ok) {
                showProjects(result.projects);
                if (result.pendingImages.length > 0) loadImages(result.pendingImages);
            } else {
                setLoadError(true);
                setShowStaleNotice(projectListRef.current.length > 0);
            }
        } catch {
            if (isMounted.current) {
                setLoadError(true);
                setShowStaleNotice(projectListRef.current.length > 0);
            }
        } finally {
            if (isMounted.current) setLoading(false);
        }
    }, [loadImages, showProjects]);

    useEffect(() => {
        isMounted.current = true;
        if (!Array.isArray(initialProjects)) {
            const cachedProjects = readCachedProjects();
            if (cachedProjects.length > 0) {
                projectListRef.current = cachedProjects;
                setProjectList(cachedProjects);
                setLoading(false);
            }
        }
        loadProjects();
        return () => { isMounted.current = false; };
    }, [initialProjects, loadProjects]); // Firestore remains the canonical public project source.

    const categorizedList = filterByCategory(projectList, filters.category);
    const statusOptions = [
        { key: 'All', label: t('projects.filters.all'), count: categorizedList.length },
        ...PROJECT_STATUSES.map((status) => ({
            key: status,
            label: t(projectStatusView(status).labelKey),
            count: categorizedList.filter((project) => project.status === status).length,
        })),
    ];
    const list = selectProjects(projectList, filters, lang);
    // Only the untouched catalogue has a highlight; the first result of a filter is not one.
    const isUnfiltered = Object.keys(DEFAULT_FILTERS).every((field) => filters[field] === DEFAULT_FILTERS[field]);
    const featured = isUnfiltered ? list[0] : null;
    const rest = featured ? list.slice(1) : list;
    const featuredContent = featured && getProjectContent(featured, lang);
    const panelFilterCount = ['status', 'sort'].filter((field) => filters[field] !== DEFAULT_FILTERS[field]).length;
    const linkState = (project) => ({ project, listSearch: search });

    return (
        <div className="page projects-page-container container">
            <div className="page-header">
                <h1 className="page-title">{t('projects.title')}</h1>
                <p className="page-subtitle">{t('projects.subtitle')}</p>
            </div>

            <div className="projects-filters">
                <div className="projects-category-filters" role="group" aria-label={t('projects.categoryLabel')}>
                    {['All', ...CATEGORY_KEYS].map((category) => (
                        <button
                            key={category}
                            type="button"
                            onClick={() => setFilter({ category })}
                            className={`projects-filter-btn ${filters.category === category ? 'active' : ''}`}
                            aria-pressed={filters.category === category}
                        >
                            {t(category === 'All' ? 'projects.category.all' : `projects.category.${category}`)}
                        </button>
                    ))}
                </div>
                <button
                    type="button"
                    className={`projects-filter-btn projects-filter-toggle ${isPanelOpen || panelFilterCount > 0 ? 'active' : ''}`}
                    onClick={() => setIsPanelOpen((open) => !open)}
                    aria-expanded={isPanelOpen}
                    aria-controls="projects-filter-panel"
                >
                    <Icon name="filter" size={15} />
                    {t('projects.filterToggle')}
                    {panelFilterCount > 0 && <span className="projects-filter-count">{panelFilterCount}</span>}
                </button>
                <div id="projects-filter-panel" className={`projects-filter-panel ${isPanelOpen ? 'open' : ''}`}>
                    <div className="projects-status-filters" role="group" aria-label={t('projects.statusLabel')}>
                        {statusOptions.map(({ key, label, count }) => (
                            <button
                                key={key}
                                type="button"
                                onClick={() => setFilter({ status: key })}
                                className={`projects-filter-btn ${filters.status === key ? 'active' : ''}`}
                                aria-pressed={filters.status === key}
                            >
                                {label}
                                <span className="projects-filter-count">{count}</span>
                            </button>
                        ))}
                    </div>
                    <label className="projects-sort-control">
                        <span>{t('projects.sortLabel')}</span>
                        <select value={filters.sort} onChange={(event) => setFilter({ sort: event.target.value })}>
                            <option value="featured">{t('projects.sort.featured')}</option>
                            <option value="titleAsc">{t('projects.sort.titleAsc')}</option>
                            <option value="titleDesc">{t('projects.sort.titleDesc')}</option>
                        </select>
                    </label>
                </div>
            </div>

            {showStaleNotice && (
                <div className="projects-stale-notice" role="status">
                    <span>{t('projects.staleNotice')}</span>
                    <button className="btn ghost" type="button" onClick={() => { setLoading(true); loadProjects(); }}>{t('projects.retry')}</button>
                </div>
            )}

            {loading ? (
                <div className="projects-skeleton" role="status" aria-live="polite">
                    <span className="sr-only">{t('projects.loading')}</span>
                    <span className="projects-skeleton-featured" />
                    <span className="projects-skeleton-grid"><span /><span /><span /></span>
                </div>
            ) : loadError && list.length === 0 ? (
                <div className="projects-empty" role="alert">
                    <div className="projects-empty-icon">!</div>
                    <div className="projects-empty-title">{t('projects.loadErrorTitle')}</div>
                    <div className="projects-empty-desc">{t('projects.loadErrorDesc')}</div>
                    <button className="btn" type="button" onClick={() => { setLoading(true); loadProjects(); }}>{t('projects.retry')}</button>
                </div>
            ) : list.length === 0 ? (
                <div className="projects-empty">
                    <div className="projects-empty-icon"><Icon name="search" size={36} /></div>
                    <div className="projects-empty-title">{t('projects.emptyStateTitle')}</div>
                    <div className="projects-empty-desc">{t('projects.emptyStateDesc')}</div>
                </div>
            ) : (
                <>
                    {featured && (
                        <article className="proj-featured-card" aria-labelledby="featured-title">
                            <div className="proj-featured-left-col">
                                <div className="proj-featured-heading">
                                    <span className="proj-featured-label"><Icon name="star" size={12} /> {t('projects.featuredLabel')}</span>
                                    <div className="proj-featured-title-row">
                                        <h2 id="featured-title" className="proj-featured-title">
                                            <ProjectLink to={projectPath(featured)} state={linkState(featured)} className="card-link">{featured.title}</ProjectLink>
                                        </h2>
                                        <StatusBadge status={featured.status} />
                                    </div>
                                    <p className="proj-featured-subtitle">{featuredContent.subtitle}</p>
                                </div>

                                <div className="proj-featured-img-wrap">
                                    <ProjectImage
                                        project={featured}
                                        className="proj-featured-img"
                                        loading="eager"
                                        onLoadError={recoverImage}
                                    />
                                </div>

                                <div className="proj-featured-footer">
                                    {featured.demoLink && (
                                        <a href={featured.demoLink} target="_blank" rel="noopener noreferrer" className="btn primary">
                                            {t('modal.liveDemo')} <Icon name="external" />
                                        </a>
                                    )}
                                    <ProjectLink
                                        to={projectPath(featured)}
                                        state={linkState(featured)}
                                        className={`btn ${featured.demoLink ? '' : 'primary'}`}
                                        aria-label={`${t('projects.viewDetails')}: ${featured.title}`}
                                    >
                                        {t('projects.viewDetails')} <Icon name="arrow-right" />
                                    </ProjectLink>
                                    {featured.link && (
                                        <a href={featured.link} target="_blank" rel="noopener noreferrer" className="btn ghost">
                                            <Icon name="repo" /> {t('modal.repo')}
                                        </a>
                                    )}
                                </div>
                            </div>

                            <div className="proj-featured-right-col">
                                <p className="proj-featured-desc">{featuredContent.description}</p>

                                <div className="proj-featured-tags">
                                    {featured.tags.map(tag => (
                                        <span key={tag} className="tag">{tag}</span>
                                    ))}
                                </div>

                                {(featuredContent.role || featuredContent.outcome) && (
                                    <div className="project-case-summary">
                                        {featuredContent.role && (
                                            <div>
                                                <span>{t('modal.role')}</span>
                                                <p>{featuredContent.role}</p>
                                            </div>
                                        )}
                                        {featuredContent.outcome && (
                                            <div>
                                                <span>{t('modal.outcome')}</span>
                                                <p>{featuredContent.outcome}</p>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {featuredContent.learnings.length > 0 && (
                                    <div className="proj-featured-learnings-box">
                                        <span className="proj-featured-learnings-title">{t('modal.keyTakeaways')}</span>
                                        {featuredContent.learnings.slice(0, 3).map((l, i) => (
                                            <div key={i} className="proj-featured-learning-item">
                                                <span className="proj-featured-learning-num">{String(i + 1).padStart(2, '0')}</span>
                                                <span>{l}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </article>
                    )}

                    <div className="projects-grid">
                        {rest.map(p => (
                            <article key={p.docId ?? p.id} className="proj-grid-card">
                                <div className="proj-grid-img-wrap">
                                    <ProjectImage project={p} className="proj-grid-img" onLoadError={recoverImage} />
                                </div>
                                <div className="proj-grid-body">
                                    <div className="proj-grid-header">
                                        <h2 className="proj-grid-title">
                                            <ProjectLink to={projectPath(p)} state={linkState(p)} className="card-link">{p.title}</ProjectLink>
                                        </h2>
                                        {p.icon && <span className="proj-grid-icon" aria-hidden="true">{p.icon}</span>}
                                    </div>
                                    <p className="proj-grid-subtitle">{getProjectContent(p, lang).subtitle}</p>
                                    <div className="proj-grid-tags">
                                        {p.tags.slice(0, 3).map(tag => (
                                            <span key={tag} className="tag">{tag}</span>
                                        ))}
                                    </div>
                                    <div className="proj-grid-footer">
                                        <StatusBadge status={p.status} />
                                        <span className="proj-grid-details" aria-hidden="true">
                                            {t('projects.viewDetails')} <Icon name="arrow-right" size={14} />
                                        </span>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}
