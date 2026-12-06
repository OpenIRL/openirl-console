import {describe, expect, it} from 'vitest';

import {loader} from './home.resource';

describe('home', () => {
    it('opens the stream overview', () => {
        const result = loader();

        expect(result.status).toBe(302);
        expect(result.headers.get('Location')).toBe('/streams');
    });
});
