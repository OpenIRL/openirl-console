// Publisher apps with an import link, and what each import sets.
import type {UrlInfo} from '~/api/services/streamUrls.server';
import {
    LARIX_SRT_LATENCY_MS,
    larixDeepLink,
    MOBLIN_SRT_LATENCY_MS,
    MOBLIN_VIDEO_CODEC,
    moblinDeepLink,
    type StreamTarget
} from '~/utils/integrations';

export type EncoderApp = 'moblin' | 'irlpro';

interface EncoderAppInfo {
    title: string;
    platform: string;
    /** Publisher protocols the app can import. */
    protocols: string[];
    /** What the import sets besides name and URL, per protocol. */
    sets: (protocol: string) => string;
    /** What the import does inside the app and where the result lands. */
    hint: string;
    link: (target: StreamTarget) => string | null;
}

export const ENCODER_APPS: Record<EncoderApp, EncoderAppInfo> = {
    moblin: {
        title: 'Moblin',
        platform: 'iOS',
        // RIST included: Moblin passes the URL (with ?cname=) straight to librist.
        protocols: ['srt', 'srtla', 'rist'],
        sets: (protocol) => protocol === 'rist'
            ? `${MOBLIN_VIDEO_CODEC} · RIST keeps Moblin's defaults`
            : `SRT latency ${MOBLIN_SRT_LATENCY_MS} ms · adaptive bitrate on · ${MOBLIN_VIDEO_CODEC}`,
        hint:
      "Moblin's confirmation warns that settings will be replaced, but a stream import only adds " +
      'this stream under a unique name and changes nothing else; a stream of the same name gets ' +
      'its own replace prompt. The result lands under Settings → Streams.',
        link: moblinDeepLink
    },
    irlpro: {
        title: 'IRL Pro',
        platform: 'Android',
        protocols: ['srt', 'srtla'],
        sets: () => `SRT latency ${LARIX_SRT_LATENCY_MS} ms · caller mode · video + audio · replaces a connection of the same name`,
        hint: 'IRL Pro asks to import, then lists the connection under Settings → Connections.',
        link: larixDeepLink
    }
};

/** The publisher URLs an app can import, in the relay's protocol order. */
export function encoderTargets(app: EncoderApp, urls: UrlInfo[]): UrlInfo[] {
    return urls.filter((info) => ENCODER_APPS[app].protocols.includes(info.protocol));
}
