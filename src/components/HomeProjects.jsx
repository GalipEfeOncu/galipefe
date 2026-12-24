import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { getProjectContent } from '../utils/projectContent';
import { projectPath } from '../utils/projectSlug';
import Icon from './Icon';
import ProjectLink from './ProjectLink';
import StatusBadge from './StatusBadge';

// Build-time cards carry only a summary, which must not reach the detail page as a full project.
const linkState = (project) => (project.tags ? { project } : undefined);

function Cover({ project, className, onLoadError, ...imageProps }) {
    const [failedImage, setFailedImage] = useState(null);
    if (!project.image || project.image === failedImage) {
        return <span className="home-cover-fallback" aria-hidden="true">{project.title}</span>;
    }
    return (
        <img
            src={project.image}
            alt=""
            className={className}
            decoding="async"
            onError={() => { setFailedImage(project.image); onLoadError(project); }}
            {...imageProps}
        />
    );
}

export function ShowcaseProject({ project, onImageError }) {
    const { t, lang } = useLanguage();
    return (
        <article className="showcase-card" aria-labelledby="showcase-title">
            <ProjectLink to={projectPath(project)} state={linkState(project)} className="showcase-cover" tabIndex={-1} aria-hidden="true">
                <Cover project={project} className="showcase-img" onLoadError={onImageError} />
            </ProjectLink>
            <div className="showcase-body">
                <div className="showcase-top">
                    <span className="showcase-eyebrow">{t('home.showcase')}</span>
                    <StatusBadge status={project.status} />
                </div>
                <h3 id="showcase-title" className="showcase-title">{project.title}</h3>
                <p className="showcase-subtitle">{getProjectContent(project, lang).subtitle}</p>
                <div className="showcase-actions">
                    {project.demoLink && (
                        <a href={project.demoLink} target="_blank" rel="noopener noreferrer" className="btn primary">
                            {t('home.tryLive')} <Icon name="external" />
                        </a>
                    )}
                    <ProjectLink to={projectPath(project)} state={linkState(project)} className="btn">
                        {t('projects.viewDetails')} <Icon name="arrow-right" />
                    </ProjectLink>
                </div>
            </div>
        </article>
    );
}

/** Lists the showcase project too: CSS shows its card only where the hero card is hidden. */
export function SelectedProjects({ projects, onImageError }) {
    const { t, lang } = useLanguage();
    return (
        <div className="home-projects">
            <div className="home-projects-heading">
                <h3 className="about-bio-heading">{t('home.selectedProjects')}</h3>
                <Link to="/projects" className="home-projects-all">{t('home.allProjects')} <Icon name="arrow-right" /></Link>
            </div>
            <div className="projects-grid">
                {projects.map((project) => (
                    <ProjectLink
                        key={project.docId ?? project.id}
                        to={projectPath(project)}
                        state={linkState(project)}
                        className="proj-grid-card"
                    >
                        <span className="proj-grid-img-wrap">
                            <Cover project={project} className="proj-grid-img" onLoadError={onImageError} loading="lazy" />
                        </span>
                        <span className="proj-grid-body">
                            <strong className="proj-grid-title">{project.title}</strong>
                            <span className="proj-grid-subtitle">{getProjectContent(project, lang).subtitle}</span>
                            <span className="proj-grid-footer"><StatusBadge status={project.status} /></span>
                        </span>
                    </ProjectLink>
                ))}
            </div>
        </div>
    );
}
