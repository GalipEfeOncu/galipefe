import { Component } from 'react';
import { useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

function PageError() {
    const { t } = useLanguage();
    return (
        <div className="page not-found-page container" role="alert">
            <h1 className="page-title">{t('app.pageErrorTitle')}</h1>
            <p className="page-subtitle">{t('app.pageErrorDesc')}</p>
            <button className="btn primary" type="button" onClick={() => window.location.reload()}>{t('app.pageErrorReload')}</button>
        </div>
    );
}

class Boundary extends Component {
    state = { hasFailed: false };

    static getDerivedStateFromError() {
        return { hasFailed: true };
    }

    componentDidUpdate(previous) {
        // Another page may work, so navigating away tries again.
        if (this.state.hasFailed && previous.pathname !== this.props.pathname) this.setState({ hasFailed: false });
    }

    render() {
        return this.state.hasFailed ? <PageError /> : this.props.children;
    }
}

/** Keeps the header and footer on screen when a page fails to load or render. */
export default function PageErrorBoundary({ children }) {
    const { pathname } = useLocation();
    return <Boundary pathname={pathname}>{children}</Boundary>;
}
