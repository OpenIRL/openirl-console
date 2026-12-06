// Cookie session + login guard: a single password checked
// against a bcrypt hash from the environment, then a signed, httpOnly
// session cookie. The relay API key never touches the browser.
import {createHmac, randomUUID} from 'node:crypto';

import {createCookieSessionStorage, redirect} from 'react-router';
import bcrypt from 'bcryptjs';

import {env} from '~/config/env.server';

// Enforced on the server: the cookie's maxAge only tells the browser.
const MAX_SESSION_MS = 12 * 60 * 60 * 1000;
const CLOCK_SKEW_MS = 60 * 1000;

const storage = createCookieSessionStorage({
    cookie: {
        name: '__openirl_session',
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: env.isProduction,
        secrets: [env.sessionSecret],
        maxAge: MAX_SESSION_MS / 1000
    }
});

// --- in-memory login rate limit --------------------------------------------
// Per client address, plus a global cap on failed attempts as a backstop: if
// the proxy setting is wrong, the address may be one the client chose.
const attempts = new Map<string, {count: number; resetAt: number}>();
const MAX_ATTEMPTS = 5;
const GLOBAL_MAX_FAILURES = 100;
const WINDOW_MS = 15 * 60 * 1000;
const GLOBAL = '\0global';

/**
 * Set by server.mjs to the address Express derived with `trust proxy`: the
 * client a trusted reverse proxy saw, or the peer itself. It replaces any
 * value the client sent. Missing in the dev server, where every client then
 * shares one limit.
 */
export const CLIENT_ADDRESS_HEADER = 'X-OpenIRL-Client-Address';

export function clientAddress(request: Request): string {
    return request.headers.get(CLIENT_ADDRESS_HEADER) || 'unknown';
}

function failures(key: string, now: number): number {
    const entry = attempts.get(key);
    return entry && now <= entry.resetAt ? entry.count : 0;
}

export function loginRateLimited(request: Request): boolean {
    const now = Date.now();
    return failures(clientAddress(request), now) >= MAX_ATTEMPTS ||
        failures(GLOBAL, now) >= GLOBAL_MAX_FAILURES;
}

function countFailure(key: string, now: number) {
    const entry = attempts.get(key);
    if (!entry || now > entry.resetAt) {
        attempts.set(key, {count: 1, resetAt: now + WINDOW_MS});
    } else {
        entry.count += 1;
    }
}

function recordLoginFailure(request: Request) {
    const now = Date.now();
    countFailure(clientAddress(request), now);
    countFailure(GLOBAL, now);
    for (const [key, entry] of attempts) {
        if (now > entry.resetAt) {
            attempts.delete(key);
        }
    }
}

// --- login / logout ----------------------------------------------------------

export async function verifyPassword(request: Request, password: string): Promise<boolean> {
    // eslint-disable-next-line import-x/no-named-as-default-member -- bcryptjs is CommonJS; Node sees no named exports
    const ok = await bcrypt.compare(password, env.uiPasswordHash);
    if (!ok) {
        recordLoginFailure(request);
    } else {
        attempts.delete(clientAddress(request));
    }
    return ok;
}

// --- sessions ---------------------------------------------------------------
// The cookie carries a random id, its start time and a fingerprint of the
// password hash. Logout revokes the id here, so a copy of the cookie stops
// working too. The list is kept in memory until the session would have expired
// anyway; a restart forgets it, and the 12-hour limit still applies.
const revoked = new Map<string, number>();

/** Changes when the password does, which ends every session. */
function passwordFingerprint(): string {
    return createHmac('sha256', env.sessionSecret).update(env.uiPasswordHash)
        .digest('base64url');
}

export async function createUserSession(redirectTo: string): Promise<Response> {
    const session = await storage.getSession();
    session.set('authenticated', true);
    session.set('id', randomUUID());
    session.set('since', new Date().toISOString());
    session.set('password', passwordFingerprint());
    return redirect(redirectTo, {
        headers: {'Set-Cookie': await storage.commitSession(session)}
    });
}

type Valid = {id: string; since: string; start: number};

function validSession(values: {get: (key: string) => unknown}): Valid | null {
    const id = values.get('id');
    const since = values.get('since');
    if (values.get('authenticated') !== true || typeof id !== 'string' || typeof since !== 'string') {
        return null;
    }
    const start = Date.parse(since);
    const now = Date.now();
    if (Number.isNaN(start) || start > now + CLOCK_SKEW_MS || now - start > MAX_SESSION_MS) {
        return null;
    }
    if (revoked.has(id) || values.get('password') !== passwordFingerprint()) {
        return null;
    }
    return {id, since, start};
}

export async function logout(request: Request): Promise<Response> {
    const session = await storage.getSession(request.headers.get('Cookie'));
    const valid = validSession(session);
    if (valid) {
        const now = Date.now();
        for (const [id, expiresAt] of revoked) {
            if (now > expiresAt) {
                revoked.delete(id);
            }
        }
        revoked.set(valid.id, valid.start + MAX_SESSION_MS + CLOCK_SKEW_MS);
    }
    return redirect('/login', {
        headers: {'Set-Cookie': await storage.destroySession(session)}
    });
}

/** The signed-in session, or null. */
export async function readSession(request: Request): Promise<{since: string} | null> {
    const session = await storage.getSession(request.headers.get('Cookie'));
    const valid = validSession(session);
    return valid ? {since: valid.since} : null;
}

/** Where an unauthenticated request goes: /login, carrying the page it asked for. */
export function loginRedirect(url: URL): Response {
    return redirect(url.pathname === '/' ? '/login' : `/login?to=${encodeURIComponent(url.pathname)}`);
}
