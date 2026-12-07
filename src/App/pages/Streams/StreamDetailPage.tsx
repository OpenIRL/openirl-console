// Per-stream management subpage: live telemetry, publisher/player connection
// URLs (masked by default — stream keys are credentials) and stream settings.
// Bonded ingests (SRTLA) get a per-link breakdown. The URL carries the
// stream id, never the ingest key: keys are credentials. Old links with the
// key (keys may contain '/', hence the splat route) redirect to the id.
import type {FC} from 'react';
import {data, redirect, Link, useNavigation} from 'react-router';
import {Alert} from 'react-bootstrap';

import type {Route} from './+types/StreamDetailPage';
import {RelayApiError} from '~/api/index.server';
import {relayErrorMessage} from '~/api/relayErrors.server';
import {getStats, type StatsResult} from '~/api/services/stats.server';
import {deleteStream, getStream, listStreams, updateStream} from '~/api/services/streams.server';
import {streamUrls} from '~/api/services/streamUrls.server';
import {getSystem} from '~/api/services/system.server';
import StreamDetailHeader from '~/App/components/Streams/StreamDetailHeader';
import StreamLiveStats from '~/App/components/Streams/StreamLiveStats';
import StreamPlayers from '~/App/components/Streams/StreamPlayers';
import StreamPlayerSlot from '~/App/components/Streams/StreamPlayerSlot';
import Toast from '~/App/components/Ui/Toast';
import StreamPluginSlot from '~/App/components/Streams/StreamPluginSlot';
import StreamPublisher from '~/App/components/Streams/StreamPublisher';
import StreamSettings from '~/App/components/Streams/StreamSettings';
import {useRefreshCadence} from '~/hooks/useRefreshCadence';
import {installedPlugins} from '~/plugins/installed';
import {serverPlugins} from '~/plugins/installed.server';
import {activePluginIds, findIntent, streamDetailData} from '~/plugins/registry';
import {pick} from '~/utils/pick';
import {parseStreamId, streamPagePath} from '~/utils/streamPath';

export async function loader({params}: Route.LoaderArgs) {
    const segment = params['*'];
    if (!segment) {
        throw redirect('/streams');
    }
    const id = parseStreamId(segment);
    if (id === null) {
        const legacy = (await listStreams()).find((stream) => stream.ingest_key === segment);
        if (!legacy) {
            throw new Response('stream not found', {status: 404});
        }
        throw redirect(streamPagePath(legacy.id), 301);
    }

    let mapping;
    try {
        mapping = await getStream(id);
    } catch (error) {
        if (error instanceof RelayApiError && error.status === 404) {
            throw new Response('stream not found', {status: 404});
        }
        throw error;
    }

    // Stats live on the public surface, keyed by the player (egress) key; any
    // mapped key resolves to the same publisher — use the first.
    const statsKey = mapping.egress_keys[0];
    const [stats, system, urls] = await Promise.all([
        statsKey
            ? getStats(statsKey)
            : Promise.resolve<StatsResult>({state: 'unknown', message: 'no player key'}),
        getSystem().catch(() => null),
        streamUrls(mapping)
    ]);

    // Installed console plugins the relay has loaded, and their loader data.
    const active = activePluginIds(installedPlugins, system);
    const pluginData = await streamDetailData(serverPlugins, active, {streamId: mapping.id, ingestKey: mapping.ingest_key});

    // The player keys reach the page inside the URLs only; plugins get the
    // relay's id of each shown player's key, never the key.
    const shown = pick(mapping, ['id', 'ingest_key', 'name', 'players']);
    const playerKeyIds = urls.players.map(
        (player) => mapping.player_keys?.find((entry) => entry.key === player.egressKey)?.id ?? null
    );
    return {mapping: shown, stats, urls, playerKeyIds, plugins: {active, data: pluginData}};
}

export async function action({request, params}: Route.ActionArgs) {
    const segment = params['*'];
    if (!segment) {
        throw redirect('/streams');
    }
    const id = parseStreamId(segment);
    if (id === null) {
        return data({error: 'stream not found'}, {status: 404});
    }
    const form = await request.formData();
    const intent = form.get('intent');

    try {
        if (intent === 'delete') {
            await deleteStream(id);
            return redirect('/streams');
        }
        if (intent === 'rename') {
            const name = String(form.get('name') ?? '').trim();
            if (!name) {
                return data({error: 'Name is required.'}, {status: 400});
            }
            await updateStream(id, {name});
            return {ok: true};
        }
        if (intent === 'add-egress') {
            const custom = String(form.get('egress_key') ?? '').trim();
            const current = await getStream(id);
            // "" in the replacement set makes the relay generate a fresh
            // play_<hex32>; a custom key is passed through as-is.
            await updateStream(id, {egress_keys: [...current.egress_keys, custom]});
            return {ok: true};
        }
        if (intent === 'remove-egress') {
            const doomed = String(form.get('egress_key'));
            const current = await getStream(id);
            await updateStream(id, {
                egress_keys: current.egress_keys.filter((key) => key !== doomed)
            });
            return {ok: true};
        }
        const pluginIntent = typeof intent === 'string' ? findIntent(serverPlugins, intent) : null;
        if (pluginIntent) {
            const {ingest_key: ingestKey} = await getStream(id);
            const result = await pluginIntent.handler({streamId: id, ingestKey, form});
            const plugin = {id: pluginIntent.pluginId, data: result?.data ?? null};
            if (result?.error) {
                return data({error: result.error, plugin}, {status: result.status ?? 400});
            }
            // A fresh id shows the toast again for the same notice twice in a row.
            const notice = result?.notice ? {text: result.notice, id: crypto.randomUUID()} : undefined;
            return {ok: true, plugin, notice};
        }
    } catch (error) {
        if (error instanceof RelayApiError) {
            return data({error: relayErrorMessage(error)}, {status: error.status});
        }
        throw error;
    }
    return data({error: 'unknown intent'}, {status: 400});
}

const StreamDetailPage: FC<Route.ComponentProps> = ({loaderData, actionData}) => {
    const {mapping, stats, urls, playerKeyIds, plugins} = loaderData;
    const navigation = useNavigation();
    const busy = navigation.state !== 'idle';
    const {refreshSeconds, setRefreshSeconds, seconds} = useRefreshCadence();

    const live = stats.state === 'live';
    // Splat routes resolve a Form's default action to the path WITHOUT the
    // splat remainder (/streams instead of /streams/<id>) — always target
    // this stream's URL explicitly.
    const selfAction = streamPagePath(mapping.id);
    const pluginContext = {streamId: mapping.id, ingestKey: mapping.ingest_key, live, busy, selfAction};
    // What a plugin intent of the submission just made handed back to its components.
    const result = actionData && 'plugin' in actionData ? actionData.plugin : null;
    const slot = {active: plugins.active, data: plugins.data, context: pluginContext, result};

    return (
        <>
            <span className="crumb">
                <Link to="/streams">
                    <i className="bi bi-chevron-left me-1"></i>Streams
                </Link>
            </span>

            <StreamDetailHeader
        name={mapping.name}
        live={live}
        players={mapping.players}
        refreshSeconds={refreshSeconds}
        setRefreshSeconds={setRefreshSeconds}
        seconds={seconds}
        status={<StreamPluginSlot slot="headerStatus" {...slot} />}
            />

            {actionData && 'error' in actionData && actionData.error ? (
                <Alert variant="danger">{actionData.error}</Alert>
            ) : null}
            {actionData && 'notice' in actionData && actionData.notice ? (
                <Toast key={actionData.notice.id} message={actionData.notice.text} />
            ) : null}

            <StreamLiveStats
        stats={stats}
        actions={
            <StreamPluginSlot slot="liveStatsAction" {...slot} />
        }
        panel={<StreamPluginSlot slot="liveStatsPanel" {...slot} />}
            />

            <StreamPluginSlot slot="section" {...slot} />

            <StreamPublisher
        publisherUrls={urls.publisher}
        ingestKey={mapping.ingest_key}
        streamName={mapping.name}
        action={<StreamPluginSlot slot="publisherAction" {...slot} />}
        panel={<StreamPluginSlot slot="publisherPanel" {...slot} />}
            />

            <StreamPlayers
        players={urls.players}
        busy={busy}
        selfAction={selfAction}
        streamName={mapping.name}
        playerStatus={(index) => (
            <StreamPlayerSlot slot="playerStatus" {...slot} playerIndex={index} playerKeyId={playerKeyIds[index] ?? null} />
        )}
        playerAction={(index) => (
            <StreamPlayerSlot slot="playerAction" {...slot} playerIndex={index} playerKeyId={playerKeyIds[index] ?? null} />
        )}
        playerPanel={(index) => (
            <StreamPlayerSlot slot="playerPanel" {...slot} playerIndex={index} playerKeyId={playerKeyIds[index] ?? null} />
        )}
            />

            <StreamSettings name={mapping.name} busy={busy} selfAction={selfAction} />
        </>
    );
};

export default StreamDetailPage;
