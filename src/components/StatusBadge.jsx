import { useLanguage } from '../context/LanguageContext';
import { projectStatusView } from '../utils/projectStatus';

export default function StatusBadge({ status }) {
    const { t } = useLanguage();
    const { className, labelKey } = projectStatusView(status);
    return (
        <span className={`status ${className}`}>
            <span className="led" />
            {t(labelKey)}
        </span>
    );
}
