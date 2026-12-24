import { createPublicProjectService } from '../utils/publicProjects.js';

export const publicProjectService = createPublicProjectService({
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
});
