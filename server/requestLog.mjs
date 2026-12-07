// The access log, in the format of morgan's "tiny" but without the query
// string and with old key-style stream paths redacted. Stream pages are
// addressed by id; a link from before carries the ingest key, a credential,
// which must not end up in the log. The query goes as well: it can carry a
// path (/login?to=…, /__manifest?p=…).
import morgan from 'morgan';

// Route matching ignores case, so the redaction does too.
const STREAM_PATH = /^\/streams\/(.+?)(\.data)?$/i;
const STREAM_ID = /^[1-9]\d{0,14}$/;

/** The path of a request URL as the log shows it. */
export function loggedPath(url) {
    const path = (url ?? '').split('?')[0];
    const match = STREAM_PATH.exec(path);
    if (match && !STREAM_ID.test(match[1])) {
        return `/streams/[redacted]${match[2] ?? ''}`;
    }
    return path;
}

export const requestLog = () => morgan((tokens, req, res) => [
    tokens.method(req, res),
    loggedPath(tokens.url(req, res)),
    tokens.status(req, res),
    tokens.res(req, res, 'content-length'),
    '-',
    tokens['response-time'](req, res),
    'ms'
].join(' '));
