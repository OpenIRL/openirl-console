import type {FC} from 'react';
import {data, Form as RemixForm, useNavigation, useSearchParams} from 'react-router';
import {Alert, Button, Card, Form} from 'react-bootstrap';

import type {Route} from './+types/LoginPage';
import Wordmark from '~/App/components/Brand/Wordmark';
import {createUserSession, loginRateLimited, verifyPassword} from '~/auth/session.server';

const INTERNAL = 'http://console.invalid';

/**
 * The target as a path on this console, or /streams. The URL parser reads it
 * as a browser does — a backslash or a stripped tab after the first slash makes
 * `//host` — so whatever stays on this origin is safe to send back.
 */
function internalPath(to: string): string {
    if (!to.startsWith('/')) {
        return '/streams';
    }
    const url = new URL(to, INTERNAL);
    return url.origin === INTERNAL ? `${url.pathname}${url.search}${url.hash}` : '/streams';
}

export async function action({request}: Route.ActionArgs) {
    if (loginRateLimited(request)) {
        return data({error: 'Too many attempts — try again in a few minutes.'}, {status: 429});
    }
    const form = await request.formData();
    const password = String(form.get('password') ?? '');
    const redirectTo = internalPath(String(form.get('to') ?? '/streams'));

    if (!password || !(await verifyPassword(request, password))) {
        return data({error: 'Wrong password.'}, {status: 401});
    }
    return createUserSession(redirectTo);
}

const LoginPage: FC<Route.ComponentProps> = ({actionData}) => {
    const [params] = useSearchParams();
    const navigation = useNavigation();

    return (
        <div className="login-wrap">
            <Card className="login-card">
                <Card.Body className="p-4">
                    <h1 className="login-brand">
                        <Wordmark />
                        {' '}
                        <span className="brand-product">Console</span>
                    </h1>
                    <p className="text-muted mb-4">Sign in to manage your relay.</p>
                    <RemixForm method="post">
                        <input type="hidden" name="to" value={params.get('to') ?? '/streams'} />
                        <Form.Group className="mb-3">
                            <Form.Label htmlFor="password">Password</Form.Label>
                            <Form.Control
                id="password"
                type="password"
                name="password"
                autoComplete="current-password"
                autoFocus={true}
                required={true}
                            />
                        </Form.Group>
                        {actionData?.error ? <Alert variant="danger">{actionData.error}</Alert> : null}
                        <div className="d-grid">
                            <Button type="submit" variant="primary" disabled={navigation.state !== 'idle'}>
                                {navigation.state !== 'idle' ? 'Signing in…' : 'Sign in'}
                            </Button>
                        </div>
                    </RemixForm>
                </Card.Body>
            </Card>
        </div>
    );
};

export default LoginPage;
