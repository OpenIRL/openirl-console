import {render, screen} from '@testing-library/react';
import {describe, expect, it, vi} from 'vitest';

import type {StreamDetailSlotProps} from '~/plugins/api';

import StreamListSlot from './StreamListSlot';
import StreamPlayerSlot from './StreamPlayerSlot';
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
            streamDetail: {
                liveStatsAction: () => (
                    <button type="button">Kick</button>
                ),
                liveStatsPanel: ({live}: StreamDetailSlotProps<unknown>) => (
                    <p>panel {live ? 'live' : 'offline'}</p>
                )
            }
        },
        'test.status': {
            streamDetail: {
                headerStatus: ({data, result}: StreamDetailSlotProps<{state: string}>) => (
                    <span>
                        state {data?.state ?? 'none'}, result {String((result as {row?: number} | null)?.row ?? 'none')}
                    </span>
                ),
                playerStatus: ({playerIndex, playerKeyId}: StreamDetailSlotProps<unknown> & {playerIndex: number; playerKeyId: number | null}) => (
                    <span>
                        player {playerIndex} key {String(playerKeyId)}
                    </span>
                ),
                playerAction: ({playerIndex}: {playerIndex: number}) => (
                    <button type="button">Action {playerIndex}</button>
                ),
                playerPanel: ({playerIndex}: {playerIndex: number}) => (
                    <p>Panel {playerIndex}</p>
                ),
                publisherAction: () => (
                    <button type="button">Publisher action</button>
                ),
                publisherPanel: ({streamId}: {streamId: number}) => (
                    <p>Publisher panel {streamId}</p>
                )
            },
            streamList: {
                status: ({streamId, live, data}: {streamId: number; live: boolean; data: {off: number[]} | null}) => data?.off.includes(streamId) ? (
                    <span>off {live ? 'live' : 'idle'}</span>
                ) : null
            }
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

    it('renders the live stats panels with the stream context', () => {
        render(
            <StreamPluginSlot slot="liveStatsPanel" active={['test.action']} data={{}} context={{...context, live: false}} />
        );

        expect(screen.getByText('panel offline')).toBeInTheDocument();
    });

    it('hands each plugin the result of its own intent only', () => {
        render(
            <StreamPluginSlot
        slot="headerStatus"
        active={['test.status']}
        data={{'test.status': {state: 'disabled'}}}
        context={context}
        result={{id: 'test.status', data: {row: 2}}}
            />
        );

        expect(screen.getByText('state disabled, result 2')).toBeInTheDocument();
    });

    it("gives no result to the components of another plugin's intent", () => {
        render(
            <StreamPluginSlot
        slot="headerStatus"
        active={['test.status']}
        data={{}}
        context={context}
        result={{id: 'test.section', data: {row: 2}}}
            />
        );

        expect(screen.getByText('state none, result none')).toBeInTheDocument();
    });
});

describe('StreamPluginSlot in the publisher card', () => {
    it('renders the publisher action and panel', () => {
        render(
            <>
                <StreamPluginSlot slot="publisherAction" active={['test.status']} data={{}} context={context} />
                <StreamPluginSlot slot="publisherPanel" active={['test.status']} data={{}} context={context} />
            </>
        );

        expect(screen.getByRole('button', {name: 'Publisher action'})).toBeInTheDocument();
        expect(screen.getByText('Publisher panel 1')).toBeInTheDocument();
    });
});

describe('StreamPlayerSlot', () => {
    it('renders the player action and panel of every active plugin', () => {
        render(
            <>
                <StreamPlayerSlot slot="playerAction" active={['test.status']} data={{}} context={context} playerIndex={0} playerKeyId={20} />
                <StreamPlayerSlot slot="playerPanel" active={['test.status']} data={{}} context={context} playerIndex={0} playerKeyId={20} />
            </>
        );

        expect(screen.getByRole('button', {name: 'Action 0'})).toBeInTheDocument();
        expect(screen.getByText('Panel 0')).toBeInTheDocument();
        expect(screen.queryByText(/player 0 key/)).toBeNull();
    });

    it('renders the player status of every active plugin with the key id', () => {
        render(
            <StreamPlayerSlot
        slot="playerStatus"
        active={['test.status', 'test.section']}
        data={{}}
        context={context}
        playerIndex={1}
        playerKeyId={21}
            />
        );

        expect(screen.getByText('player 1 key 21')).toBeInTheDocument();
    });
});

describe('StreamListSlot', () => {
    it('renders the list status of every active plugin for one stream', () => {
        render(<StreamListSlot active={['test.status']} data={{'test.status': {off: [4]}}} streamId={4} live={true} />);

        expect(screen.getByText('off live')).toBeInTheDocument();
    });

    it('passes null without list data', () => {
        const {container} = render(<StreamListSlot active={['test.status']} data={{}} streamId={4} live={false} />);

        expect(container).toBeEmptyDOMElement();
    });
});
