// Production server for the React Router build. `trust proxy` makes the request URL
// carry the scheme and host the browser used behind the TLS proxy.
import path from 'node:path';
import process from 'node:process';
import url from 'node:url';

import {createRequestHandler} from '@react-router/express';
import compression from 'compression';
import express from 'express';

import {requestLog} from './server/requestLog.mjs';
import {trustProxySetting} from './server/trustedProxies.mjs';

const buildPath = path.resolve(process.argv[2] ?? 'build/server/index.js');
const build = await import(url.pathToFileURL(buildPath).href);
const clientDir = path.resolve(path.dirname(buildPath), '..', 'client');

const app = express();
app.disable('x-powered-by');
// X-Forwarded-* count only from trusted proxies, see server/trustedProxies.mjs.
let trustProxy;
try {
    trustProxy = trustProxySetting(process.env.TRUSTED_PROXIES);
} catch (error) {
    console.error(`[console] ${error.message}`);
    process.exit(1);
}
app.set('trust proxy', trustProxy);
app.use(compression());
app.use('/assets', express.static(path.join(clientDir, 'assets'), {immutable: true, maxAge: '1y'}));
app.use(express.static(clientDir));
app.use(express.static('public', {maxAge: '1h'}));
app.use(requestLog());
// The login rate limit keys on this address. Always overwrite what the client
// sent; req.ip skips only the trusted proxies above.
app.use((req, _res, next) => {
    req.headers['x-openirl-client-address'] = req.ip ?? '';
    next();
});
app.all('*splat', createRequestHandler({build, mode: process.env.NODE_ENV}));

const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST;
const onListen = () => console.log(`[console] listening on ${host ?? '0.0.0.0'}:${port}`);
if (host) {
    app.listen(port, host, onListen);
} else {
    app.listen(port, onListen);
}
