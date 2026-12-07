// Stream overview: one row per stream, status via the console's LED
// language. Stream keys never appear here — management (and reveal-on-
// demand) lives on the per-stream subpage. Active plugins add their status
// per stream (streamList slot). The list refreshes every 5 s to keep
// live/viewer state current.
import {data, useNavigate, useRevalidator} from 'react-router';
import {type FC, useEffect, useState} from 'react';
import {Button} from 'react-bootstrap';

import type {Route} from './+types/StreamsPage';
import {RelayApiError} from '~/api/index.server';
import {relayErrorMessage} from '~/api/relayErrors.server';
import {createStream, listStreams} from '~/api/services/streams.server';
import {getSystem} from '~/api/services/system.server';
import AddStreamDialog from '~/App/components/Streams/AddStreamDialog';
import StreamListSlot from '~/App/components/Streams/StreamListSlot';
import StreamsTable, {type StreamRow} from '~/App/components/Streams/StreamsTable';
import {installedPlugins} from '~/plugins/installed';
import {serverPlugins} from '~/plugins/installed.server';
import {activePluginIds, streamListData} from '~/plugins/registry';
import {streamPagePath} from '~/utils/streamPath';

export async function loader() {
    const [streams, system] = await Promise.all([listStreams(), getSystem().catch(() => null)]);
    const active = activePluginIds(installedPlugins, system);
    const pluginData = await streamListData(serverPlugins, active);
    return {
        streams: streams.map((stream): StreamRow => ({
            id: stream.id,
            name: stream.name,
            live: stream.live,
            players: stream.players,
            player_keys: stream.egress_keys.length,
            created_at: stream.created_at
        })),
        plugins: {active, data: pluginData}
    };
}

export async function action({request}: Route.ActionArgs) {
    const form = await request.formData();
    if (form.get('intent') !== 'create') {
        return data({error: 'unknown intent'}, {status: 400});
    }

    const name = String(form.get('name') ?? '').trim();
    if (!name) {
        return data({error: 'Name is required.'}, {status: 400});
    }

    try {
        const ingestKey = String(form.get('ingest_key') ?? '').trim();
        const egressKey = String(form.get('egress_key') ?? '').trim();
        const created = await createStream({
            name,
            ...(ingestKey ? {ingest_key: ingestKey} : {}),
            ...(egressKey ? {egress_keys: [egressKey]} : {})
        });
        return {ok: true, created: created.id};
    } catch (error) {
        if (error instanceof RelayApiError) {
            return data({error: relayErrorMessage(error)}, {status: error.status});
        }
        throw error;
    }
}

const StreamsPage: FC<Route.ComponentProps> = ({loaderData}) => {
    const {streams, plugins} = loaderData;
    const navigate = useNavigate();
    const revalidator = useRevalidator();
    const [addDialogOpen, setAddDialogOpen] = useState(false);

    useEffect(() => {
        const timer = setInterval(() => {
            if (revalidator.state === 'idle') {
                revalidator.revalidate();
            }
        }, 5000);
        return () => clearInterval(timer);
    }, [revalidator]);

    return (
        <>
            <div className="page-head">
                <h1>Streams</h1>
                <Button variant="primary" onClick={() => setAddDialogOpen(true)}>
                    <i className="bi bi-plus-lg me-2"></i>
                    Add stream
                </Button>
            </div>

            <StreamsTable
        streams={streams}
        onAdd={() => setAddDialogOpen(true)}
        onOpen={(id) => navigate(streamPagePath(id))}
        status={(stream) => (
            <StreamListSlot active={plugins.active} data={plugins.data} streamId={stream.id} live={stream.live} />
        )}
            />

            <AddStreamDialog open={addDialogOpen} onClose={() => setAddDialogOpen(false)} />
        </>
    );
};

export default StreamsPage;
