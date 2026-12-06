// Cookie session + login guard: a single password checked
// against a bcrypt hash from the environment, then a signed, httpOnly
// session cookie. The relay API key never touches the browser.
import {createCookieSessionStorage, redirect} from 'react-router';
import bcrypt from 'bcryptjs';

import {env} from '~/config/env.server';

const storage = createCookieSessionStorage({
    cookie: {
        name: '__openirl_session',
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: env.isProduction,
        secrets: [env.sessionSecret],
        maxAge: 60 * 60 * 12 // 12 h
    }
});

// --- tiny in-memory login rate limit (per client address) -------------------
const attempts = new Map<string, {count: number; resetAt: number}>();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

// The proxy appends the peer it saw; earlier entries come from the client.
export function clientAddress(request: Request): string {
    return (
        request.headers.get('X-Forwarded-For')?.split(',')
            .at(-1)
            ?.trim() ||
        request.headers.get('X-Real-IP') ||
        'unknown'
    );
}

export function loginRateLimited(request: Request): boolean {
    const key = clientAddress(request);
    const now = Date.now();
    const entry = attempts.get(key);
    if (!entry || now > entry.resetAt) {
        return false;
    }
    return entry.count >= MAX_ATTEMPTS;
}

function recordLoginFailure(request: Request) {
    const key = clientAddress(request);
    const now = Date.now();
    const entry = attempts.get(key);
    if (!entry || now > entry.resetAt) {
        attempts.set(key, {count: 1, resetAt: now + WINDOW_MS});
    } else {
        entry.count += 1;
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

export async function createUserSession(redirectTo: string): Promise<Response> {
    const session = await storage.getSession();
    session.set('authenticated', true);
    session.set('since', new Date().toISOString());
    return redirect(redirectTo, {
        headers: {'Set-Cookie': await storage.commitSession(session)}
    });
}

export async function logout(request: Request): Promise<Response> {
    const session = await storage.getSession(request.headers.get('Cookie'));
    return redirect('/login', {
        headers: {'Set-Cookie': await storage.destroySession(session)}
    });
}

/** The signed-in session, or null. */
export async function readSession(request: Request): Promise<{since: string} | null> {
    const session = await storage.getSession(request.headers.get('Cookie'));
    return session.get('authenticated') === true ? {since: session.get('since')} : null;
}

/** Where an unauthenticated request goes: /login, carrying the page it asked for. */
export function loginRedirect(url: URL): Response {
    return redirect(url.pathname === '/' ? '/login' : `/login?to=${encodeURIComponent(url.pathname)}`);
}
