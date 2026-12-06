// Production server for the React Router build. `trust proxy` makes the request URL
// carry the scheme and host the browser used behind the TLS proxy.
import path from 'node:path';
import process from 'node:process';
import url from 'node:url';

import {createRequestHandler} from '@react-router/express';
import compression from 'compression';
import express from 'express';
import morgan from 'morgan';

const buildPath = path.resolve(process.argv[2] ?? 'build/server/index.js');
const build = await import(url.pathToFileURL(buildPath).href);
const clientDir = path.resolve(path.dirname(buildPath), '..', 'client');

const app = express();
app.disable('x-powered-by');
// X-Forwarded-* count only when the connection comes from a loopback, link-local
// or private address: a reverse proxy on the same host or network (Traefik,
// nginx, Coolify). A browser that connects directly from the internet cannot
// choose its address or scheme with these headers.
app.set('trust proxy', 'loopback, linklocal, uniquelocal');
app.use(compression());
app.use('/assets', express.static(path.join(clientDir, 'assets'), {immutable: true, maxAge: '1y'}));
app.use(express.static(clientDir));
app.use(express.static('public', {maxAge: '1h'}));
app.use(morgan('tiny'));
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
