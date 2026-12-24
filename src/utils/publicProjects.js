import { firestoreDocumentsUrl, projectFromDocument, publicProjectsQuery } from './firestoreRest.js';
import { reuseProjectImages } from './projectImages.js';

async function requestJson(url, options, { fetchImpl, timeoutMs, retryDelayMs }) {
    for (let attempt = 0; ; attempt += 1) {
        const controller = new AbortController();
        // The timer also covers reading the body, not just waiting for the headers.
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        try {
            const response = await fetchImpl(url, { ...options, signal: controller.signal });
            if (!response.ok) throw new Error(`Firestore returned HTTP ${response.status}`);
            return await response.json();
        } catch (error) {
            const retryable = controller.signal.aborted || error instanceof TypeError;
            if (attempt > 0 || !retryable) {
                throw controller.signal.aborted ? new Error('Firestore request timed out', { cause: error }) : error;
            }
        } finally {
            clearTimeout(timer);
        }
        await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
    }
}

/** Read-only catalogue access over the Firestore REST API, so visitors do not download the Firebase SDK. */
export function createPublicProjectService({
    apiKey,
    projectId,
    fetchImpl = (...args) => fetch(...args),
    timeoutMs = 10000,
    retryDelayMs = 750,
}) {
    const documentsUrl = firestoreDocumentsUrl(projectId);
    const key = encodeURIComponent(apiKey ?? '');
    const requestSettings = { fetchImpl, timeoutMs, retryDelayMs };

    return {
        /**
         * Lists the public projects without downloading their covers. Covers in
         * known projects are reused; `pendingImages` names the documents whose
         * cover still has to be requested with getProjectImages(). The known
         * projects are read when the answer arrives, because covers can change
         * while the request is running.
         */
        async getProjects({ getKnownProjects = () => [] } = {}) {
            if (!apiKey || !projectId) return { ok: false, error: 'Firebase is not configured' };
            try {
                const rows = await requestJson(`${documentsUrl}:runQuery?key=${key}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ structuredQuery: publicProjectsQuery({ includeImages: false }) }),
                }, requestSettings);
                const projects = rows.filter((row) => row.document).map((row) => projectFromDocument(row.document));
                return { ok: true, ...reuseProjectImages(projects, getKnownProjects()) };
            } catch (error) {
                console.error('Error fetching public projects:', error);
                return { ok: false, error: error.message || 'Firestore projects could not be loaded' };
            }
        },

        /** Resolves to a Map of docId → image. Covers that could not be loaded are left out. */
        async getProjectImages(docIds) {
            const images = new Map();
            if (!apiKey || !projectId) return images;
            await Promise.all(docIds.map(async (docId) => {
                try {
                    const document = await requestJson(
                        `${documentsUrl}/projects/${encodeURIComponent(docId)}?mask.fieldPaths=image&key=${key}`,
                        {},
                        requestSettings,
                    );
                    images.set(docId, projectFromDocument(document).image);
                } catch (error) {
                    console.error(`Error fetching the cover of project ${docId}:`, error);
                }
            }));
            return images;
        },
    };
}
