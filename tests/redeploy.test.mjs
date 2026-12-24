import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import handler, { COOLDOWN_MS, hasAdminClaim, parseDeployHookUrl, readBearerToken } from '../api/redeploy.js';
import { requestRedeploy } from '../src/components/admin/redeploy.js';

const HOOK = 'https://api.vercel.com/v1/integrations/deploy/prj_secret/hookSecret';
const tokenFor = (claims) => `header.${Buffer.from(JSON.stringify(claims)).toString('base64url')}.signature`;
const TOKEN = tokenFor({ sub: 'admin-uid', admin: true });
const ADMIN = { localId: 'admin-uid' };

const jsonResponse = (status, body) => new Response(JSON.stringify(body), { status });

function createResponse() {
    return {
        headers: {},
        setHeader(name, value) { this.headers[name] = value; },
        status(code) { this.statusCode = code; return this; },
        json(body) { this.body = body; return this; },
    };
}

let calls;
let logs;
let clock = 1_000_000;

async function call({ method = 'POST', headers = { authorization: `Bearer ${TOKEN}` }, lookup = jsonResponse(200, { users: [ADMIN] }), hook = jsonResponse(201, {}) } = {}) {
    calls = [];
    globalThis.fetch = async (url, options) => {
        calls.push({ url: String(url), options });
        const result = String(url).startsWith('https://identitytoolkit.googleapis.com/') ? lookup : hook;
        if (result instanceof Error) throw result;
        return result;
    };
    const response = createResponse();
    await handler({ method, headers }, response);
    assert.equal(response.headers['Cache-Control'], 'no-store');
    assert.doesNotMatch(JSON.stringify([response.body, response.headers, logs]), /hookSecret|signature|test-key/);
    return response;
}

const originalFetch = globalThis.fetch;

test.beforeEach(() => {
    process.env.VITE_FIREBASE_API_KEY = 'test-key';
    process.env.VERCEL_DEPLOY_HOOK_URL = HOOK;
    logs = [];
    mock.method(console, 'error', (...args) => logs.push(args));
    clock += COOLDOWN_MS;
    mock.method(Date, 'now', () => clock);
});

test.afterEach(() => {
    mock.restoreAll();
    globalThis.fetch = originalFetch;
    delete process.env.VITE_FIREBASE_API_KEY;
    delete process.env.VERCEL_DEPLOY_HOOK_URL;
});

test('an active admin starts one deployment and then has to wait', async () => {
    const response = await call();
    assert.equal(response.statusCode, 202);
    assert.deepEqual(calls.map(({ url }) => url), ['https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=test-key', HOOK]);
    assert.equal(calls[0].options.headers.Referer, 'https://www.galipefeoncu.com/');
    assert.deepEqual(JSON.parse(calls[0].options.body), { idToken: TOKEN });

    const repeated = await call();
    assert.deepEqual([repeated.statusCode, repeated.body.error, repeated.headers['Retry-After']], [429, 'cooldown', '60']);
    assert.equal(calls.length, 1);
});

test('requests without a usable token are rejected before any upstream call', async () => {
    for (const authorization of [undefined, 'Basic abc', 'Bearer not-a-jwt', `Bearer a.b.${'c'.repeat(5000)}`]) {
        const response = await call({ headers: { authorization } });
        assert.deepEqual([response.statusCode, calls.length], [401, 0]);
    }
    assert.equal((await call({ method: 'GET' })).statusCode, 405);
    assert.equal((await call({ headers: { authorization: `Bearer ${TOKEN}`, 'content-length': '5000' } })).statusCode, 413);
});

test('only an enabled user with the admin claim reaches the deploy hook', async () => {
    const cases = [
        [jsonResponse(400, { error: { message: 'INVALID_ID_TOKEN' } }), 401],
        [jsonResponse(400, { error: { message: 'TOKEN_EXPIRED' } }), 401],
        [jsonResponse(400, { error: { message: 'USER_DISABLED' } }), 403],
        [jsonResponse(200, {}), 401],
        [jsonResponse(200, { users: [{}] }), 403],
        [jsonResponse(200, { users: [{ localId: 'someone-else' }] }), 403],
        [jsonResponse(200, { users: [{ ...ADMIN, disabled: true }] }), 403],
        [jsonResponse(403, { error: { message: 'Requests from referer are blocked.' } }), 502],
        [new Error('network'), 502],
    ];
    for (const [lookup, status] of cases) {
        assert.equal((await call({ lookup })).statusCode, status);
        assert.equal(calls.length, 1);
    }
    for (const claims of [{ sub: 'admin-uid' }, { sub: 'admin-uid', admin: 'true' }, { sub: 'admin-uid', admin: false }, null]) {
        const response = await call({ headers: { authorization: `Bearer ${tokenFor(claims)}` } });
        assert.deepEqual([response.statusCode, calls.length], [403, 1]);
    }
});

test('missing or foreign configuration returns 503 with a clear code', async () => {
    delete process.env.VERCEL_DEPLOY_HOOK_URL;
    assert.deepEqual((await call()).body, { error: 'deploy-hook-not-configured' });
    process.env.VERCEL_DEPLOY_HOOK_URL = 'https://evil.example/v1/integrations/deploy/x';
    const invalid = await call();
    assert.deepEqual([invalid.statusCode, invalid.body.error, calls.length], [503, 'deploy-hook-invalid', 1]);
    delete process.env.VITE_FIREBASE_API_KEY;
    assert.deepEqual((await call()).body, { error: 'auth-not-configured' });
});

test('a failed hook returns 502 without secrets and does not start the cooldown', async () => {
    for (const hook of [jsonResponse(500, {}), new Error(`failed ${HOOK}`)]) {
        const response = await call({ hook });
        assert.deepEqual([response.statusCode, response.body.error], [502, 'deploy-failed']);
    }
    assert.equal((await call()).statusCode, 202);
});

test('helpers accept only the intended formats', () => {
    assert.equal(readBearerToken(`Bearer ${TOKEN}`), TOKEN);
    assert.equal(parseDeployHookUrl(HOOK), HOOK);
    for (const url of [undefined, 'http://api.vercel.com/v1/integrations/deploy/a', 'https://api.vercel.com.evil.example/v1/integrations/deploy/a', 'https://api.vercel.com/v9/projects', 'https://user@api.vercel.com/v1/integrations/deploy/a']) {
        assert.equal(parseDeployHookUrl(url), null);
    }
    assert.equal(hasAdminClaim(TOKEN, ADMIN), true);
    assert.equal(hasAdminClaim('header.payload.signature', ADMIN), false);
    assert.equal(hasAdminClaim(TOKEN, {}), false);
});

test('the panel explains an unconfigured hook, a missing endpoint and lost connections', async () => {
    const user = { getIdToken: async () => TOKEN };
    const outcomes = [
        [() => jsonResponse(202, { ok: true }), true, /yenileniyor/],
        [() => jsonResponse(503, { error: 'deploy-hook-not-configured' }), false, /VERCEL_DEPLOY_HOOK_URL/],
        [() => new Response('<html>', { status: 404 }), false, /bu ortamda çalışmıyor/],
        [() => new Response('<html>', { status: 500 }), false, /hata 500/],
        [() => { throw new TypeError('offline'); }, false, /bilinmiyor/],
    ];
    for (const [reply, ok, message] of outcomes) {
        globalThis.fetch = async () => reply();
        const result = await requestRedeploy(user);
        assert.equal(result.ok, ok);
        assert.match(result.message, message);
    }
});
