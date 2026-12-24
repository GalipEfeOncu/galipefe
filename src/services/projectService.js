import { collection, getDocs, doc, setDoc, deleteDoc, writeBatch, query, orderBy, where, serverTimestamp, runTransaction } from 'firebase/firestore/lite';
import { db, isFirebaseConfigured } from '../config/firebase';
import { mergeProjectIdentities, nextAvailableIdFrom } from '../utils/projectIdentity';
import { normalizeProjectArrays } from '../utils/projectData';

const COLLECTION_NAME = 'projects';
const READ_TIMEOUT_MS = 15_000;
const WRITE_TIMEOUT_MS = 60_000;
const documentIdFor = (project) => String(project.docId ?? project.id);

// Old records hold `null` in empty text fields. The rules check the whole merged
// record and accept only strings, so every update has to repair those fields.
const OPTIONAL_TEXT_FIELDS = ['icon', 'image', 'link', 'demoLink'];
const repairedTextFields = (project) => Object.fromEntries(
    OPTIONAL_TEXT_FIELDS.filter((field) => project[field] === null).map((field) => [field, '']),
);

const withTimeout = (promise, ms, code, message) => {
    let timer;
    const limit = new Promise((_, reject) => {
        timer = setTimeout(() => reject(Object.assign(new Error(message), { code })), ms);
    });
    return Promise.race([promise, limit]).finally(() => clearTimeout(timer));
};

const withReadTimeout = (promise) => withTimeout(promise, READ_TIMEOUT_MS, 'project/read-timeout',
    'Firestore zamanında yanıt vermedi. İnternet bağlantısını kontrol edip yeniden deneyin.');

// A timer cannot cancel a write that is already on its way, so running out of
// time means "result unknown", never "failed".
const withWriteTimeout = (promise) => withTimeout(promise, WRITE_TIMEOUT_MS, 'project/write-unknown',
    'Firestore zamanında yanıt vermedi.');

export const projectService = {
    /**
     * Fetches all projects from Firestore, ordered by the 'order' field ascending.
     * Returns an explicit result so an empty collection is never confused with a failed request.
     */
    async getProjects({ admin = false, includeArchived = false } = {}) {
        if (!isFirebaseConfigured || !db) return { ok: false, error: 'Firebase is not configured' };
        try {
            const projectsRef = collection(db, COLLECTION_NAME);
            const constraints = [];
            if (!admin) {
                constraints.push(
                    where('published', '==', true),
                    where('archived', '==', false),
                    orderBy('order', 'asc'),
                );
            }
            const q = query(projectsRef, ...constraints);
            const querySnapshot = await withReadTimeout(getDocs(q));
            
            const projectsList = [];
            querySnapshot.forEach((doc) => {
                projectsList.push(normalizeProjectArrays({ ...doc.data(), docId: doc.id }));
            });
            if (admin) projectsList.sort((first, second) => (first.order ?? 0) - (second.order ?? 0));
            return {
                ok: true,
                projects: admin && !includeArchived
                    ? projectsList.filter((project) => project.archived !== true)
                    : projectsList,
            };
        } catch (error) {
            console.error('Error fetching projects from Firestore:', error);
            const unreachable = ['unknown', 'unavailable'].includes(error.code);
            return {
                ok: false,
                error: unreachable
                    ? 'Firestore’a ulaşılamadı. İnternet bağlantısını kontrol edip yeniden deneyin.'
                    : error.message || 'Firestore projects could not be loaded',
            };
        }
    },

    /**
     * Saves a project. The Firestore document ID is the immutable record
     * identity; the user-facing `id` field is never used to choose a document.
     */
    async saveProject(project, existingDocId) {
        if (!isFirebaseConfigured || !db) throw new Error('Firebase is not configured');

        // Old records use numeric document IDs. New records receive a generated
        // Firestore ID, so a form value can never redirect an update to another record.
        const docId = existingDocId ?? project.docId ?? doc(collection(db, COLLECTION_NAME)).id;
        const docRef = doc(db, COLLECTION_NAME, docId);
        
        try {
            const data = { ...project, ...repairedTextFields(project) };
            delete data.docId;
            await withWriteTimeout(setDoc(docRef, { ...data, updatedAt: serverTimestamp() }, { merge: true }));
            return { ...data, docId };
        } catch (error) {
            console.error('Error saving project to Firestore:', error);
            throw error;
        }
    },

    /** Document ID for one new-project editor session; retries must reuse it. */
    newProjectDocId() {
        return doc(collection(db, COLLECTION_NAME)).id;
    },

    async ensureProjectIdentityAllocator(knownProjects = []) {
        const identitiesRef = doc(db, 'systemMetadata', 'project-identities');
        return runTransaction(db, async (transaction) => {
            const snapshot = await transaction.get(identitiesRef);
            if (snapshot.exists()) return snapshot.data();

            const identities = mergeProjectIdentities(null, knownProjects);
            if (identities.usedIds.length > 5000 || identities.usedTranslationKeys.length > 5000) {
                throw new Error('The existing project catalogue is too large to initialize the identity allocator.');
            }
            transaction.set(identitiesRef, {
                ...identities,
                updatedAt: serverTimestamp(),
            });
            return identities;
        });
    },

    /**
     * Creates a project and reserves its public numeric ID and translation key
     * in the same Firestore transaction, so concurrent admin tabs cannot reuse
     * either identity. The allocator is initialized from the complete admin
     * catalogue in a separate transaction the first time it is needed.
     *
     * `project.docId` makes retries idempotent: when an earlier attempt already
     * created that document, its identity is kept and the content is updated
     * instead of allocating a second project.
     */
    async createProject(project, knownProjects = []) {
        if (!isFirebaseConfigured || !db) throw new Error('Firebase is not configured');

        const projectRef = doc(db, COLLECTION_NAME, project.docId ?? this.newProjectDocId());
        const identitiesRef = doc(db, 'systemMetadata', 'project-identities');

        try {
            return await withWriteTimeout(this.ensureProjectIdentityAllocator(knownProjects).then(() => runTransaction(db, async (transaction) => {
                const [projectSnapshot, identitiesSnapshot] = await Promise.all([
                    transaction.get(projectRef),
                    transaction.get(identitiesRef),
                ]);

                if (projectSnapshot.exists()) {
                    const { id, translationKey, order } = projectSnapshot.data();
                    const data = { ...project, id, translationKey, order, updatedAt: serverTimestamp() };
                    delete data.docId;
                    transaction.set(projectRef, data, { merge: true });
                    return { ...data, docId: projectRef.id };
                }
                if (!identitiesSnapshot.exists()) throw new Error('Project identity allocator is unavailable.');

                const identities = mergeProjectIdentities(identitiesSnapshot.data());
                const id = nextAvailableIdFrom(identities.usedIds);
                const requestedKey = String(project.translationKey ?? '').trim();
                const isGeneratedKey = requestedKey === `proj_${project.id}`;
                const translationKey = isGeneratedKey ? `proj_${id}` : requestedKey;

                if (!translationKey) throw new Error('translationKey is required.');
                if (identities.usedTranslationKeys.includes(translationKey)) {
                    const error = new Error('translationKey already exists');
                    error.code = 'project/translation-key-already-exists';
                    throw error;
                }

                const data = { ...project, id, translationKey, updatedAt: serverTimestamp() };
                delete data.docId;

                transaction.set(identitiesRef, {
                    usedIds: [...identities.usedIds, id],
                    usedTranslationKeys: [...identities.usedTranslationKeys, translationKey],
                    updatedAt: serverTimestamp(),
                    lastProjectDocId: projectRef.id,
                    lastAllocatedId: id,
                    lastTranslationKey: translationKey,
                });
                transaction.set(projectRef, data);

                return { ...data, docId: projectRef.id };
            })));
        } catch (error) {
            console.error('Error creating project in Firestore:', error);
            throw error;
        }
    },

    /**
     * Deletes a project by ID.
     */
    async deleteProject(project) {
        if (!isFirebaseConfigured || !db) throw new Error('Firebase is not configured');

        const docRef = doc(db, COLLECTION_NAME, documentIdFor(project));
        try {
            await withWriteTimeout(deleteDoc(docRef));
        } catch (error) {
            console.error('Error deleting project from Firestore:', error);
            throw error;
        }
    },

    async setArchived(project, archived) {
        if (!isFirebaseConfigured || !db) throw new Error('Firebase is not configured');
        const docRef = doc(db, COLLECTION_NAME, documentIdFor(project));
        await withWriteTimeout(setDoc(docRef, { ...repairedTextFields(project), archived, updatedAt: serverTimestamp() }, { merge: true }));
    },

    /**
     * Updates the ordering indices of multiple projects using a write batch and
     * returns the records as saved, so later edits do not write old positions back.
     */
    async updateProjectsOrder(projectsList) {
        if (!isFirebaseConfigured || !db) throw new Error('Firebase is not configured');
        
        try {
            const batch = writeBatch(db);
            const saved = projectsList.map((project, index) => {
                const changes = { ...repairedTextFields(project), order: index };
                batch.update(doc(db, COLLECTION_NAME, documentIdFor(project)), changes);
                return { ...project, ...changes };
            });
            await withWriteTimeout(batch.commit());
            return saved;
        } catch (error) {
            console.error('Error updating projects order in Firestore:', error);
            throw error;
        }
    }
};
