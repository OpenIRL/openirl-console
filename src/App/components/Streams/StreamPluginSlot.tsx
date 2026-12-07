// Renders one stream detail extension point for every active plugin that
// fills it, in installation order. Renders nothing without such plugins.
// Players and list rows have their own: StreamPlayerSlot, StreamListSlot.
import type {FC} from 'react';

import type {StreamDetailContext} from '~/plugins/api';
import {clientPlugins} from '~/plugins/installedUi';

import {type PluginResult, resultFor} from './pluginResult';

type StreamPluginSlotProps = {
    slot: 'section' | 'liveStatsAction' | 'liveStatsPanel' | 'headerStatus' | 'publisherAction' | 'publisherPanel';
    /** Ids of the active plugins. */
    active: string[];
    /** The plugins' loader data, by id. */
    data: Record<string, unknown>;
    context: StreamDetailContext;
    result?: PluginResult;
};

const StreamPluginSlot: FC<StreamPluginSlotProps> = ({slot, active, data, context, result}) => (
    <>
        {active.map((id) => {
            const Part = clientPlugins[id]?.streamDetail?.[slot];
            return Part ? (
                <Part key={id} {...context} data={data[id] ?? null} result={resultFor(id, result)} />
            ) : null;
        })}
    </>
);

export default StreamPluginSlot;
