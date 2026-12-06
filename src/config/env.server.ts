// Server-only configuration. Secrets never reach the client bundle: this
// module is *.server.ts and is stripped from the browser build by React Router.

function required(name: string): string {
    const value = process.env[name];
    if (!value) {
        throw new Error(`Missing required environment variable ${name}`);
    }
    return value;
}

function optional(name: string, fallback: string): string {
    return process.env[name] || fallback;
}

export const env = {
    /** bcrypt hash of the single UI password. */
    get uiPasswordHash() {
        return required('UI_PASSWORD_HASH');
    },
    /** Secret for signing the session cookie. */
    get sessionSecret() {
        return required('SESSION_SECRET');
    },
    /** Relay MANAGEMENT listener (internal network only, e.g. http://relay:8081). */
    get relayApiUrl() {
        return optional('RELAY_API_URL', 'http://relay:8081').replace(/\/+$/, '');
    },
    /** Bearer key for the management API; server-side only. */
    get relayApiKey() {
        return required('RELAY_API_KEY');
    },
    /** Relay PUBLIC listener for /stats/* (e.g. http://relay:8080). */
    get relayStatsUrl() {
        return optional('RELAY_STATS_URL', 'http://relay:8080').replace(/\/+$/, '');
    },
    /**
   * Public base URL of the stats surface as reachable by viewers/tools
   * (e.g. https://stats.example.com). Empty hides the per-player stats links.
   */
    get relayStatsPublicUrl() {
        return optional('RELAY_STATS_PUBLIC_URL', '').replace(/\/+$/, '');
    },
    get isProduction() {
        return process.env.NODE_ENV === 'production';
    }
};
