import {describe, expect, it} from 'vitest';

import {links, meta} from './root';

describe('root', () => {
    it('names the console OpenIRL Console', () => {
        expect(meta({} as never)).toContainEqual({title: 'OpenIRL Console'});
    });

    it('links the openirl mark as the favicon', () => {
        expect(links()).toContainEqual({rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml'});
    });
});
