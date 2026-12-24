import { Buffer } from 'node:buffer';
import process from 'node:process';

const LOOKUP_URL = 'https://identitytoolkit.googleapis.com/v1/accounts:lookup';
const SITE_REFERER = 'https://www.galipefeoncu.com/';
const MAX_TOKEN_LENGTH = 4096;
const MAX_BODY_BYTES = 1024;
const UPSTREAM_TIMEOUT_MS = 8000;
export const COOLDOWN_MS = 60_000;

let lastTriggeredAt = -Infinity;

export const config = { api: { bodyParser: false } };

export function readBearerToken(header) {
    if (typeof header !== 'string' || header.length > MAX_TOKEN_LENGTH + 7) return null;
    return header.match(/^Bearer ([\w-]+\.[\w-]+\.[\w-]+)$/i)?.[1] ?? null;
}

export function parseDeployHookUrl(value) {
    try {
        const url = new URL(value);
        const isVercelHook = url.origin === 'https://api.vercel.com'
            && !url.username && !url.password
            && url.pathname.startsWith('/v1/integrations/deploy/');
        return isVercelHook ? url.href : null;
    } catch {
        return null;
    }
}

/**
 * Reads the same `admin` claim that firestore.rules checks. This only decodes
 * the token: call it after Google has verified that token for `user`.
 */
export function hasAdminClaim(verifiedToken, user) {
    try {
        const claims = JSON.parse(Buffer.from(verifiedToken.split('.')[1], 'base64url').toString('utf8'));
        return claims?.admin === true && Boolean(user?.localId) && claims.sub === user.localId;
    } catch {
        return false;
    }
}

const fail = (status, code) => ({ status, code });

// Google validates the token's signature, expiry and project, so a successful
// lookup proves who is calling. Returns null when that caller is an active admin.
async function rejectNonAdmin(token, apiKey) {
    let lookup;
    let body;
    try {
        lookup = await fetch(`${LOOKUP_URL}?key=${encodeURIComponent(apiKey)}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Referer: SITE_REFERER },
            body: JSON.stringify({ idToken: token }),
            signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
        });
        body = await lookup.json();
    } catch {
        return fail(502, 'auth-unavailable');
    }

    if (!lookup.ok) {
        const reason = String(body?.error?.message ?? '');
        if (reason.startsWith('USER_DISABLED')) return fail(403, 'forbidden');
        if (/^(INVALID_ID_TOKEN|TOKEN_EXPIRED|USER_NOT_FOUND)/.test(reason)) return fail(401, 'unauthenticated');
        return fail(502, 'auth-unavailable');
    }

    const user = body?.users?.[0];
    if (!user) return fail(401, 'unauthenticated');
    return user.disabled === true || !hasAdminClaim(token, user) ? fail(403, 'forbidden') : null;
}

async function triggerDeployment(hookUrl) {
    try {
        const hook = await fetch(hookUrl, {
            method: 'POST',
            redirect: 'error',
            signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
        });
        return hook.ok;
    } catch {
        // The error can contain the secret hook URL, so it is never logged.
        return false;
    }
}

export default async function handler(request, response) {
    response.setHeader('Cache-Control', 'no-store');
    const reject = ({ status, code }) => response.status(status).json({ error: code });

    if (request.method !== 'POST') {
        response.setHeader('Allow', 'POST');
        return reject(fail(405, 'method-not-allowed'));
    }
    // The endpoint takes no input besides the token.
    if (Number(request.headers['content-length'] ?? 0) > MAX_BODY_BYTES) return reject(fail(413, 'body-too-large'));

    const token = readBearerToken(request.headers.authorization);
    if (!token) return reject(fail(401, 'unauthenticated'));

    const apiKey = process.env.VITE_FIREBASE_API_KEY;
    if (!apiKey) return reject(fail(503, 'auth-not-configured'));

    const rejection = await rejectNonAdmin(token, apiKey);
    if (rejection) return reject(rejection);

    if (!process.env.VERCEL_DEPLOY_HOOK_URL) return reject(fail(503, 'deploy-hook-not-configured'));
    const hookUrl = parseDeployHookUrl(process.env.VERCEL_DEPLOY_HOOK_URL.trim());
    if (!hookUrl) return reject(fail(503, 'deploy-hook-invalid'));

    const remaining = lastTriggeredAt + COOLDOWN_MS - Date.now();
    if (remaining > 0) {
        response.setHeader('Retry-After', String(Math.ceil(remaining / 1000)));
        return reject(fail(429, 'cooldown'));
    }

    // Reserved before the request so that parallel clicks cannot start two builds.
    lastTriggeredAt = Date.now();
    if (!await triggerDeployment(hookUrl)) {
        lastTriggeredAt = -Infinity;
        console.error('[redeploy] deploy hook request failed');
        return reject(fail(502, 'deploy-failed'));
    }
    return response.status(202).json({ ok: true });
}
