// One player extension point (status after the player's title, action next to
// its remove button, panel under its title) for every active plugin that fills it.
import type {FC} from 'react';

import type {StreamDetailContext} from '~/plugins/api';
import {clientPlugins} from '~/plugins/installedUi';

import {type PluginResult, resultFor} from './pluginResult';

type StreamPlayerSlotProps = {
    slot: 'playerStatus' | 'playerAction' | 'playerPanel';
    /** Ids of the active plugins. */
    active: string[];
    /** The plugins' loader data, by id. */
    data: Record<string, unknown>;
    context: StreamDetailContext;
    result?: PluginResult;
    playerIndex: number;
    playerKeyId: number | null;
};

const StreamPlayerSlot: FC<StreamPlayerSlotProps> = ({slot, active, data, context, result, playerIndex, playerKeyId}) => (
    <>
        {active.map((id) => {
            const Part = clientPlugins[id]?.streamDetail?.[slot];
            return Part ? (
                <Part
          key={id}
          {...context}
          data={data[id] ?? null}
          result={resultFor(id, result)}
          playerIndex={playerIndex}
          playerKeyId={playerKeyId}
                />
            ) : null;
        })}
    </>
);

export default StreamPlayerSlot;
