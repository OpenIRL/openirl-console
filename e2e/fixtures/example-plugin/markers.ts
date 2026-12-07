// A marker for the publisher and player extension points: it names the slot
// (and the player), so the e2e spec can find it where the page puts it.
import {createElement, type FC} from 'react';

import type {PlayerSlotProps, StreamDetailSlotProps} from '~/plugins/api';

import type {ExampleStreamData} from './types';

type MarkerProps = StreamDetailSlotProps<ExampleStreamData> & Partial<Pick<PlayerSlotProps<ExampleStreamData>, 'playerIndex'>>;

export const marker = (slot: string): FC<MarkerProps> => {
    const Marker: FC<MarkerProps> = ({playerIndex}) => createElement(
        'span',
        {className: 'small text-muted', 'data-testid': `example-${slot}`},
        playerIndex === undefined ? `Example ${slot}` : `Example ${slot} of player ${playerIndex + 1}`
    );
    Marker.displayName = `Example(${slot})`;
    return Marker;
};
