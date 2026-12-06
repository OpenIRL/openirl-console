// Renders one stream detail extension point for every active plugin that
// fills it, in installation order. Renders nothing without such plugins.
import type {FC} from 'react';

import type {StreamDetailContext} from '~/plugins/api';
import {clientPlugins} from '~/plugins/installedUi';

type StreamPluginSlotProps = {
    slot: 'section' | 'liveStatsAction';
    /** Ids of the active plugins. */
    active: string[];
    /** The plugins' loader data, by id. */
    data: Record<string, unknown>;
    context: StreamDetailContext;
};

const StreamPluginSlot: FC<StreamPluginSlotProps> = ({slot, active, data, context}) => (
    <>
        {active.map((id) => {
            const Part = clientPlugins[id]?.streamDetail?.[slot];
            return Part ? (
                <Part key={id} {...context} data={data[id] ?? null} />
            ) : null;
        })}
    </>
);

export default StreamPluginSlot;
