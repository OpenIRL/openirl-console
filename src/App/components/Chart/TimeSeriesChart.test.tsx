import {act, render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it} from 'vitest';

import TimeSeriesChart, {type ChartSeries} from './TimeSeriesChart';

const NOW = 1_000;

const chart = (props: Partial<Parameters<typeof TimeSeriesChart>[0]> = {}) => (
    <TimeSeriesChart
    title="Bitrate"
    times={[NOW - 2, NOW - 1, NOW]}
    now={NOW}
    gapSeconds={4}
    series={[{key: 'bitrate', name: 'bitrate', color: '#111', values: [1, 2, 3]}]}
    formatValue={(value) => `${value} Mbit/s`}
    formatTick={(value) => `${value}M`}
    {...props}
    />
);

const lines = (container: HTMLElement) => container.querySelectorAll('polyline.history-line');

describe('TimeSeriesChart', () => {
    it('renders nothing without samples', () => {
        const {container} = render(chart({times: [], series: []}));

        expect(container).toBeEmptyDOMElement();
    });

    it('shows the title, round y ticks and the latest value without hovering', () => {
        render(chart());

        expect(screen.getByText('Bitrate', {selector: '.history-title'})).toBeInTheDocument();
        expect([...document.querySelectorAll('.history-yaxis span')].map((tick) => tick.textContent)).toEqual([
            '0M',
            '1M',
            '2M',
            '3M'
        ]);
        expect(screen.getByText('3 Mbit/s')).toBeInTheDocument();
        expect(screen.getByText('now', {selector: '.history-readout span'})).toBeInTheDocument();
    });

    it('has no legend for a single series', () => {
        const {container} = render(chart());

        expect(container.querySelector('.history-legend')).toBeNull();
    });

    it('lists named series in the legend, background series not', () => {
        const series: ChartSeries[] = [
            {key: 'a', name: 'link a', color: '#111', values: [1, 1, 1]},
            {key: 'b', name: 'link b', color: '#222', values: [2, 2, 2]},
            {key: 'rest', name: 'others', color: '#999', values: [3, 3, 3], background: true}
        ];
        const {container} = render(chart({series, note: 'grey: other links'}));

        const legend = container.querySelector('.history-legend')!;
        expect(legend).toHaveTextContent('link a');
        expect(legend).toHaveTextContent('link b');
        expect(legend).not.toHaveTextContent('others');
        expect(legend).toHaveTextContent('grey: other links');
        expect(lines(container)).toHaveLength(3);
    });

    it('breaks the line at a pause and at a missing value', () => {
        const times = [NOW - 20, NOW - 19, NOW - 10, NOW - 9, NOW - 8];
        const series = [{key: 'a', name: 'a', color: '#111', values: [1, 1, 1, null, 1]}];

        const {container} = render(chart({times, series}));

        // [-20, -19] | pause | [-10] | missing | [-8]
        expect(lines(container)).toHaveLength(3);
    });

    it('steps through the samples with the arrow keys and shows a crosshair', async () => {
        const user = userEvent.setup();
        const {container} = render(chart());

        act(() => screen.getByRole('group', {name: 'Bitrate. Use the arrow keys to read values.'}).focus());
        await user.keyboard('{ArrowLeft}');

        expect(screen.getByText('2 Mbit/s')).toBeInTheDocument();
        expect(container.querySelector('.history-crosshair')).not.toBeNull();

        await user.keyboard('{Home}');
        expect(screen.getByText('1 Mbit/s')).toBeInTheDocument();
        expect(screen.getByText('2s ago', {exact: false})).toBeInTheDocument();

        await user.keyboard('{Escape}');
        expect(screen.getByText('3 Mbit/s')).toBeInTheDocument();
        expect(container.querySelector('.history-crosshair')).toBeNull();
    });

    it('labels the x axis back from now, dropping a label that would hug the left edge', () => {
        const times = Array.from({length: 61}, (_, index) => NOW - 60 + index);
        const series = [{key: 'a', name: 'a', color: '#111', values: times.map(() => 1)}];

        const {container} = render(chart({times, series}));

        const labels = [...container.querySelectorAll('.history-xaxis span')].map((label) => label.textContent);
        // Ticks every 15 s; the one at -60s sits on the left edge.
        expect(labels).toEqual(['now', '-15s', '-30s', '-45s']);
    });
});
