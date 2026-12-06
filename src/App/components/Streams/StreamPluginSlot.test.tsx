import {render, screen} from '@testing-library/react';
import {describe, expect, it, vi} from 'vitest';

import type {StreamDetailSlotProps} from '~/plugins/api';

import StreamPluginSlot from './StreamPluginSlot';

vi.mock('~/plugins/installedUi', () => ({
    clientPlugins: {
        'test.section': {
            streamDetail: {
                section: ({ingestKey, data}: StreamDetailSlotProps<{note: string}>) => (
                    <p>
                        section of {ingestKey}: {data?.note ?? 'no data'}
                    </p>
                )
            }
        },
        'test.action': {
            streamDetail: {liveStatsAction: () => (
                <button type="button">Kick</button>
            )}
        }
    }
}));

const context = {streamId: 1, ingestKey: 'live_a', live: true, busy: false, selfAction: '/streams/1'};

describe('StreamPluginSlot', () => {
    it('renders the slot of every active plugin with its data', () => {
        render(
            <StreamPluginSlot
        slot="section"
        active={['test.section', 'test.action']}
        data={{'test.section': {note: 'hello'}}}
        context={context}
            />
        );

        expect(screen.getByText('section of live_a: hello')).toBeInTheDocument();
        expect(screen.queryByRole('button', {name: 'Kick'})).toBeNull();
    });

    it('passes null without loader data', () => {
        render(<StreamPluginSlot slot="section" active={['test.section']} data={{}} context={context} />);

        expect(screen.getByText('section of live_a: no data')).toBeInTheDocument();
    });

    it('renders nothing for inactive or unknown plugins', () => {
        const {container} = render(
            <StreamPluginSlot slot="liveStatsAction" active={['test.unknown']} data={{}} context={context} />
        );

        expect(container).toBeEmptyDOMElement();
    });

    it('renders the live stats actions', () => {
        render(<StreamPluginSlot slot="liveStatsAction" active={['test.action']} data={{}} context={context} />);

        expect(screen.getByRole('button', {name: 'Kick'})).toBeInTheDocument();
    });
});
