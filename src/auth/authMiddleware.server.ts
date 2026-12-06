// Session guard for every route below the protected layout: unauthenticated
// requests (documents, data requests and form posts alike) go to /login before
// any loader or action runs. `url` is normalized, without the `.data` suffix.
import type {MiddlewareFunction} from 'react-router';

import {loginRedirect, readSession} from '~/auth/session.server';
import {sessionContext} from '~/auth/sessionContext';

export const authMiddleware: MiddlewareFunction<Response> = async ({request, url, context}) => {
    const session = await readSession(request);
    if (!session) {
        throw loginRedirect(url);
    }
    context.set(sessionContext, session);
};
