// App integrations: deep links and config snippets that hand a stream's
// connection settings to the tools IRL streamers actually use — Moblin and
// IRL Pro on the sending side, OBS and NOALBS on the receiving side. Pure
// functions over URLs the page already holds (keys included), client-safe:
// nothing here talks to the relay.

export interface StreamTarget {
    /** Display name inside the app (e.g. "Main feed (SRTLA)"). */
    name: string;
    /** Full publisher URL including the key, as built by streamUrls.server.ts. */
    url: string;
    /** Adapter protocol of that URL ("srt" | "srtla" | "rist" …). */
    protocol: string;
}

/** `srt://host:port?streamid=KEY` → endpoint + stream id (SRT / SRTLA URLs). */
export function splitStreamId(url: string): {base: string; streamId: string} | null {
    const match = /^([a-z]+:\/\/[^?]+)\?streamid=(.+)$/.exec(url);
    if (!match) {
        return null;
    }
    return {base: match[1], streamId: match[2]};
}

// ---- Moblin (iOS) ------------------------------------------------------------
// `moblin://?<json>`. Moblin takes the percent-DECODED query and JSON-decodes
// it (MoblinSettingsUrl.swift): latency and adaptive bitrate live under
// `srt`, the codec under `video`; unknown keys are silently dropped. The
// import ADDS a stream (unique name; a same-name stream triggers its own
// replace prompt) and touches nothing else, whatever the generic
// confirmation says. RIST works too: Moblin hands the URL, `?cname=`
// included, straight to librist — also on bonded links.

export const MOBLIN_SRT_LATENCY_MS = 3000;
export const MOBLIN_VIDEO_CODEC = 'H.265/HEVC';

// Keep the JSON readable and the QR code small, as Moblin's own examples do:
// percent-encode only what a URL query cannot carry verbatim (spaces, `#`,
// `%`, `&`, non-ASCII, …). The `u` flag hands whole code points to the
// callback, so names with emoji encode instead of throwing.
function encodeMoblinQuery(json: string): string {
    return json.replace(/[^A-Za-z0-9\-._~!$'()*+,;=:@/?[\]{}"]/gu, (ch) => encodeURIComponent(ch));
}

export function moblinDeepLink(target: StreamTarget): string {
    const usesSrt = target.protocol === 'srt' || target.protocol === 'srtla';
    const settings = {
        streams: [
            {
                name: target.name,
                url: target.url,
                video: {codec: MOBLIN_VIDEO_CODEC},
                ...(usesSrt ? {srt: {latency: MOBLIN_SRT_LATENCY_MS, adaptiveBitrateEnabled: true}} : {})
            }
        ]
    };
    return `moblin://?${encodeMoblinQuery(JSON.stringify(settings))}`;
}

// ---- IRL Pro (Android) -------------------------------------------------------
// IRL Pro imports Larix Grove links (`larix://set/v1?conn[][…]=…`): the SRT
// endpoint goes into conn[][url], the stream id separately into
// conn[][srtstreamid]. Scanned with the camera app, not from inside IRL Pro.

export const LARIX_SRT_LATENCY_MS = 3000;

export function larixDeepLink(target: StreamTarget): string | null {
    const parts = splitStreamId(target.url);
    if (!parts) {
        return null;
    }
    const params: [string, string][] = [
        ['conn[][url]', parts.base],
        ['conn[][name]', target.name],
        ['conn[][overwrite]', 'on'],
        ['conn[][mode]', 'va'], // video + audio
        ['conn[][srtmode]', 'c'], // caller
        ['conn[][srtlatency]', String(LARIX_SRT_LATENCY_MS)],
        ['conn[][srtmaxbw]', '0'],
        ['conn[][srtstreamid]', parts.streamId]
    ];
    const query = params
        .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
        .join('&');
    return `larix://set/v1?${query}`;
}

// ---- BELABOX -------------------------------------------------------------------
// belaUI has no import of any kind (no URL scheme, QR or file); its settings
// page takes the SRTLA receiver as separate fields, so we hand them over
// one by one. BELABOX speaks SRTLA only.

export const BELABOX_SRT_LATENCY_MS = 3000;

export interface BelaboxFields {
    address: string;
    port: string;
    streamId: string;
}

/** `srtla://host:port?streamid=KEY` → belaUI's three receiver fields. */
export function belaboxFields(url: string): BelaboxFields | null {
    const parts = splitStreamId(url);
    if (!parts) {
        return null;
    }
    const match = /^srtla:\/\/(.+):(\d+)$/.exec(parts.base);
    if (!match) {
        return null;
    }
    return {address: match[1], port: match[2], streamId: parts.streamId};
}

// ---- NOALBS -------------------------------------------------------------------
// One entry for `switcher.streamServers[]` in NOALBS' config.json. The
// "OpenIRL" server type polls the relay's per-player stats endpoint.

export const NOALBS_MIN_VERSION = '2.14.0';

export function noalbsStreamServer(statsUrl: string, name: string): string {
    return JSON.stringify(
        {streamServer: {type: 'OpenIRL', statsUrl}, name, priority: 0, enabled: true},
        null,
        2
    );
}

// ---- OBS Studio ------------------------------------------------------------------
// OBS has no URL scheme, and an imported scene collection can't be merged
// into the one a streamer already uses — so the hand-over is the Media
// Source dialog, field by field. The values mirror what works for IRL
// feeds: network input, mpegts, 1 s reconnect, 1 MB network buffer, close
// when inactive. Hardware decoding stays off: on macOS it breaks the feed.

/** Media Source fields besides Input (which is the play URL, a credential). */
export function obsMediaSourceFields(protocol: string): {field: string; value: string}[] {
    return [
        {field: 'Local File', value: 'unchecked'},
        // SRT carries MPEG-TS; naming the format skips ffmpeg's probing. RTMP
        // (FLV) is detected fine on its own.
        {field: 'Input Format', value: protocol === 'srt' ? 'mpegts' : '(leave empty)'},
        {field: 'Reconnect Delay', value: '1 s'},
        {field: 'Network Buffering', value: '1 MB'},
        {field: 'Use hardware decoding when available', value: 'unchecked'},
        {field: 'Close file when inactive', value: 'checked'}
    ];
}

/** Display name for a stream inside an app; falls back when unnamed. */
export function appStreamName(streamName: string, protocol?: string): string {
    const base = streamName.trim() || 'OpenIRL stream';
    return protocol ? `${base} (${protocol.toUpperCase()})` : base;
}
