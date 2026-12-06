import '@fontsource-variable/dm-sans';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource-variable/space-grotesk';
import bootstrapStyles from 'bootstrap/dist/css/bootstrap.min.css?url';
import bootstrapIcons from 'bootstrap-icons/font/bootstrap-icons.css?url';

import appStyles from '~/App/styles/app.css?url';

import type {Route} from './+types/root';

export {default} from '~/App';
export {default as ErrorBoundary} from '~/App/components/Layout/ErrorPage';
export {default as Layout} from '~/App/components/Layout/Document';

export const links: Route.LinksFunction = () => [
    {rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml'},
    {rel: 'stylesheet', href: bootstrapStyles},
    {rel: 'stylesheet', href: bootstrapIcons},
    {rel: 'stylesheet', href: appStyles}
];

export const meta: Route.MetaFunction = () => [
    {title: 'OpenIRL Console'},
    {name: 'viewport', content: 'width=device-width, initial-scale=1'},
    {charSet: 'utf-8'}
];

// Defence-in-depth headers. The React Router hydration script is inline, hence
// 'unsafe-inline' for scripts; styles need it too (server-rendered React
// style attributes, e.g. react-bootstrap's progress bar width).
export const headers: Route.HeadersFunction = () => ({
    'Content-Security-Policy':
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; " +
    "img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'",
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'same-origin'
});
