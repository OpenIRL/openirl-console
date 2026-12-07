import {afterEach, describe, expect, it, vi} from 'vitest';

import {getStats} from './stats.server';

const answer = (body: unknown) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(body))));
};

afterEach(() => {
    vi.unstubAllGlobals();
});

describe('getStats', () => {
    it('returns the publisher fields the console shows, and only those', async () => {
        answer({
            status: 'ok',
            publisher: {
                dropped_pkts: 1,
                rtt: 20,
                buffer: 120,
                bitrate: 6000,
                throughput: 6100,
                uptime: 60,
                latency: 2000,
                remote_addr: '203.0.113.7:4000',
                peers: [{connection_id: 'a', bitrate: 3000, throughput: 3050, rtt: 30, jitter: 2, uptime: 60, remote_addr: '198.51.100.1'}]
            }
        });

        expect(await getStats('play_a')).toStrictEqual({
            state: 'live',
            publisher: {
                dropped_pkts: 1,
                rtt: 20,
                buffer: 120,
                bitrate: 6000,
                throughput: 6100,
                uptime: 60,
                latency: 2000,
                peers: [{connection_id: 'a', bitrate: 3000, throughput: 3050, rtt: 30, jitter: 2, uptime: 60}]
            }
        });
    });

    it('keeps the delivered share beside the link quality', async () => {
        answer({status: 'ok', publisher: {dropped_pkts: 0, rtt: 20, buffer: 120, bitrate: 6000, throughput: 6100, uptime: 60, latency: 2000, quality: 92.5, delivered: 100}});

        const result = await getStats('play_a');
        expect(result.state === 'live' && result.publisher).toMatchObject({quality: 92.5, delivered: 100});
    });

    it('reports an idle stream as offline', async () => {
        answer({status: 'ok'});

        expect(await getStats('play_a')).toEqual({state: 'offline'});
    });

    it("answers a relay error with an own text, never the relay's", async () => {
        answer({status: 'error', message: 'unknown key play_secret'});

        expect(await getStats('play_secret')).toEqual({state: 'unknown', message: 'not reported by the relay'});
    });

    it('reports an unreachable relay', async () => {
        vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('fetch failed')));

        expect(await getStats('play_a')).toEqual({state: 'unknown', message: 'relay unreachable'});
    });
});
