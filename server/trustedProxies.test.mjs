// @vitest-environment node
import express from 'express';
import {describe, expect, it} from 'vitest';

import {trustProxySetting} from './trustedProxies.mjs';

/** Whether Express takes X-Forwarded-* from a peer at this address. */
const trusts = (env, address) => {
    const app = express();
    app.set('trust proxy', trustProxySetting(env));
    return app.get('trust proxy fn')(address, 0);
};

describe('trustProxySetting', () => {
    it.each([
        ['loopback', '127.0.0.1'],
        ['loopback over IPv6', '::1'],
        ['a Docker network', '172.18.0.2'],
        ['a private network', '10.0.0.5'],
        ['a home network', '192.168.1.10'],
        ['an IPv4-mapped private address', '::ffff:172.18.0.2'],
        ['link-local', '169.254.1.1']
    ])('trusts a proxy on %s without a setting', (_, address) => {
        expect(trusts(undefined, address)).toBe(true);
    });

    it.each([
        ['a public address', '203.0.113.20'],
        ['a public IPv6 address', '2001:db8::20'],
        ['a Tailscale address', '100.100.1.2']
    ])('does not trust %s without a setting', (_, address) => {
        expect(trusts(undefined, address)).toBe(false);
    });

    it('trusts the listed addresses and networks as well', () => {
        const env = ' 203.0.113.20 , 100.64.0.0/10,2001:db8:1::/48 ';

        expect(trusts(env, '203.0.113.20')).toBe(true);
        expect(trusts(env, '100.100.1.2')).toBe(true);
        expect(trusts(env, '2001:db8:1::7')).toBe(true);
        expect(trusts(env, '172.18.0.2')).toBe(true);
        expect(trusts(env, '203.0.113.21')).toBe(false);
        expect(trusts(env, '2001:db8:2::7')).toBe(false);
    });

    it('treats an empty list like no setting', () => {
        expect(trusts(' , ', '203.0.113.20')).toBe(false);
        expect(trusts(' , ', '10.0.0.5')).toBe(true);
    });

    it.each([
        'proxy.example',
        '203.0.113.256',
        '203.0.113.0/33',
        '2001:db8::/129',
        '203.0.113.0/',
        '203.0.113.0/8x',
        '203.0.113.0/-1'
    ])('rejects %s with a message that names it', (entry) => {
        expect(() => trustProxySetting(`10.0.0.1, ${entry}`)).toThrow(`TRUSTED_PROXIES: "${entry}"`);
    });
});
