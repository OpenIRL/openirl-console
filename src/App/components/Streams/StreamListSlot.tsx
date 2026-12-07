// The plugins' status of one row of the stream list, after its live status.
import type {FC} from 'react';

import {clientPlugins} from '~/plugins/installedUi';

type StreamListSlotProps = {
    /** Ids of the active plugins. */
    active: string[];
    /** The plugins' list loader data, by id. */
    data: Record<string, unknown>;
    streamId: number;
    live: boolean;
};

const StreamListSlot: FC<StreamListSlotProps> = ({active, data, streamId, live}) => (
    <>
        {active.map((id) => {
            const Part = clientPlugins[id]?.streamList?.status;
            return Part ? (
                <Part key={id} streamId={streamId} live={live} data={data[id] ?? null} />
            ) : null;
        })}
    </>
);

export default StreamListSlot;
