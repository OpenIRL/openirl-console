import {RouterContextProvider} from 'react-router';

/** Builds the arguments React Router passes to a loader or an action. */
export const routeArgs = <P extends Record<string, string>>(
    path: string,
    params: P,
    init: RequestInit = {},
    context = new RouterContextProvider()
) => {
    const url = new URL(path, 'http://localhost');
    return {request: new Request(url, init), url, pattern: '', params, context};
};
