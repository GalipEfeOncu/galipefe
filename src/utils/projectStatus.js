// The values are stored in Firestore and must match the list in firestore.rules.
const STATUS_VIEWS = {
    Live: { className: 'live', labelKey: 'projects.filters.live' },
    Completed: { className: 'completed', labelKey: 'projects.filters.completed' },
    'Work in Progress': { className: 'wip', labelKey: 'projects.filters.wip' },
    Discontinued: { className: 'disc', labelKey: 'projects.filters.discontinued' },
};

export const PROJECT_STATUSES = Object.keys(STATUS_VIEWS);

export const projectStatusView = (status) => STATUS_VIEWS[status] ?? STATUS_VIEWS['Work in Progress'];
