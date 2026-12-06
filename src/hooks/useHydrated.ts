// False while the server renders and while the browser hydrates that markup,
// true from the render after. Output that depends on the browser — its locale,
// its time zone — renders only once this is true, so the hydrating render
// matches the server's markup.
import {useSyncExternalStore} from 'react';

const subscribe = () => () => {};
const inBrowser = () => true;
const onServer = () => false;

export function useHydrated(): boolean {
    return useSyncExternalStore(subscribe, inBrowser, onServer);
}
