// Rolling time-series panel, shared with plugins through ~/plugins/ui. No chart
// dependency. The SVG carries only the marks: it is stretched to the plot box
// and uses non-scaling strokes, while axis labels, crosshair and hover dots
// are HTML positioned in percent. Text therefore never scales with the plot
// and cannot be clipped by it, and the panel is right straight from the
// server render, at any width.
//
// Each measure gets its own panel (one y-scale per chart). The x axis is real
// time: samples are unix seconds, labels read "how long ago" against the
// relay's clock, and a pause in the samples breaks the line instead of being
// bridged.
import {type FC, useState} from 'react';

import {formatDuration} from '~/utils/format';

export interface ChartSeries {
    key: string;
    name: string;
    color: string;
    /** One value per entry of `times`; null where the series has no sample. */
    values: (number | null)[];
    /** Drawn, but kept out of legend and readout (a folded "other" series). */
    background?: boolean;
}

/** Round axis top just above the data and evenly spaced ticks from 0 (3 or 4 intervals). */
function niceScale(max: number): {top: number; ticks: number[]} {
    const target = Math.max(max, 1);
    const raw = target / 4;
    const mag = 10 ** Math.floor(Math.log10(raw));
    const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? mag * 10;
    const intervals = Math.max(1, Math.ceil(target / step - 1e-9));
    return {
        top: intervals * step,
        ticks: Array.from({length: intervals + 1}, (_, i) => i * step)
    };
}

const X_STEPS = [5, 10, 15, 30, 60, 120, 300, 600, 900, 1800, 3600, 7200, 14400, 21600, 43200, 86400];
const X_MAX_TICKS = 5;

/** Tick times at round "ago" values (now, -5m, -10m …) inside [start, end]. */
function xTicks(start: number, end: number, now: number): number[] {
    const span = Math.max(end - start, 1);
    const step = X_STEPS.find((s) => span / s <= X_MAX_TICKS) ?? 86400;
    const ticks: number[] = [];
    for (let ago = Math.ceil((now - end) / step) * step; now - ago >= start; ago += step) {
        ticks.push(now - ago);
    }
    return ticks;
}

function agoTick(secondsAgo: number): string {
    return secondsAgo <= 0 ? 'now' : `-${formatDuration(secondsAgo)}`;
}

function agoText(secondsAgo: number): string {
    return secondsAgo < 2 ? 'now' : `${formatDuration(secondsAgo)} ago`;
}

/** A sample is missing where the series has null or ends early. */
function hasValue(value: number | null | undefined): value is number {
    return value !== null && value !== undefined;
}

/** Runs of consecutive samples: a missing value or a pause starts a new run. */
function runs(times: number[], values: (number | null)[], gapSeconds: number): number[][] {
    const out: number[][] = [];
    let current: number[] = [];
    for (let i = 0; i < times.length; i++) {
        if (!hasValue(values[i])) {
            if (current.length > 0) {
                out.push(current);
            }
            current = [];
            continue;
        }
        if (current.length > 0 && times[i] - times[current[current.length - 1]] > gapSeconds) {
            out.push(current);
            current = [];
        }
        current.push(i);
    }
    if (current.length > 0) {
        out.push(current);
    }
    return out;
}

type TimeSeriesChartProps = {
    title: string;
    /** Sample times in unix seconds, ascending. */
    times: number[];
    /** The relay's clock; labels read relative to it. */
    now: number;
    /** A larger step between two samples is a pause, not a line. */
    gapSeconds: number;
    series: ChartSeries[];
    formatValue: (value: number) => string;
    formatTick: (value: number, axisMax: number) => string;
    /** Shown beside the legend (e.g. what the de-emphasised lines are). */
    note?: string;
};

const TimeSeriesChart: FC<TimeSeriesChartProps> = ({
    title,
    times,
    now,
    gapSeconds,
    series,
    formatValue,
    formatTick,
    note
}) => {
    const [hoverIndex, setHoverIndex] = useState<number | null>(null);

    const count = times.length;
    if (count === 0) {
        return null;
    }

    const tStart = times[0];
    const tLast = times[count - 1];
    // While the publisher is live the axis ends at "now"; for an ended stream
    // it ends at the last sample, so the plot is not mostly empty space.
    const tEnd = now - tLast <= gapSeconds ? Math.max(now, tLast) : tLast;
    const span = Math.max(tEnd - tStart, 1);
    const xPct = (t: number) => ((t - tStart) / span) * 100;

    const yMax = Math.max(0, ...series.flatMap((s) => s.values.map((v) => v ?? 0)));
    const {top, ticks} = niceScale(yMax);
    const yPct = (v: number) => 100 - (v / top) * 100;

    const named = series.filter((s) => !s.background);
    const active = hoverIndex === null ? count - 1 : Math.min(hoverIndex, count - 1);
    const hovering = hoverIndex !== null;

    const nearestIndex = (clientX: number, rect: DOMRect) => {
        const t = tStart + ((clientX - rect.left) / Math.max(rect.width, 1)) * span;
        let best = 0;
        let bestDist = Infinity;
        for (let i = 0; i < count; i++) {
            const dist = Math.abs(times[i] - t);
            if (dist < bestDist) {
                bestDist = dist;
                best = i;
            }
        }
        return best;
    };

    const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        const from = hoverIndex ?? count - 1;
        let next: number | null;
        if (event.key === 'ArrowLeft') {
            next = Math.max(from - 1, 0);
        } else if (event.key === 'ArrowRight') {
            next = Math.min(from + 1, count - 1);
        } else if (event.key === 'Home') {
            next = 0;
        } else if (event.key === 'End') {
            next = count - 1;
        } else if (event.key === 'Escape') {
            next = null;
        } else {
            return;
        }
        event.preventDefault();
        setHoverIndex(next);
    };

    return (
        <div className="history-panel">
            <div className="d-flex justify-content-between align-items-baseline flex-wrap gap-2">
                <div className="history-title">{title}</div>
                {named.length > 1 || note ? (
                    <div className="history-legend">
                        {named.length > 1
                            ? named.map((s) => (
                                <span key={s.key}>
                                    <span className="swatch" style={{background: s.color}} />
                                    {s.name}
                                </span>
                            ))
                            : null}
                        {note ? <span className="text-muted">{note}</span> : null}
                    </div>
                ) : null}
            </div>

            <div className="history-chart">
                <div className="history-yaxis" aria-hidden="true">
                    {ticks.map((tick) => (
                        <span key={tick}>{formatTick(tick, top)}</span>
                    ))}
                </div>

                <div
          className="history-plot"
          role="group"
          tabIndex={0}
          aria-label={`${title}. Use the arrow keys to read values.`}
          onPointerMove={(event) => setHoverIndex(nearestIndex(event.clientX, event.currentTarget.getBoundingClientRect()))
          }
          onPointerLeave={() => setHoverIndex(null)}
          onBlur={() => setHoverIndex(null)}
          onKeyDown={onKeyDown}
                >
                    <svg className="history-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                        {ticks.map((tick) => (
                            <line key={tick} className="history-grid" x1={0} x2={100} y1={yPct(tick)} y2={yPct(tick)} />
                        ))}
                        {series.map((s) => runs(times, s.values, gapSeconds).map((run) => {
                            // A lone sample still gets a mark: a zero-length round-capped line.
                            const indices = run.length === 1 ? [run[0], run[0]] : run;
                            return (
                                <polyline
                    key={`${s.key}:${run[0]}`}
                    className="history-line"
                    stroke={s.color}
                    points={indices
                        .map((i) => `${xPct(times[i]).toFixed(2)},${yPct(s.values[i] ?? 0).toFixed(2)}`)
                        .join(' ')}
                                />
                            );
                        })
                        )}
                    </svg>

                    {hovering ? (
                        <>
                            <div className="history-crosshair" style={{left: `${xPct(times[active])}%`}} />
                            {named.map((s) => {
                                const value = s.values[active];
                                return hasValue(value) ? (
                                    <div
                    key={s.key}
                    className="history-dot"
                    style={{
                        left: `${xPct(times[active])}%`,
                        top: `${yPct(value)}%`,
                        background: s.color
                    }}
                                    />
                                ) : null;
                            })}
                        </>
                    ) : null}
                </div>

                <div className="history-xaxis" aria-hidden="true">
                    {xTicks(tStart, tEnd, now).map((t, _, all) => {
                        const pct = xPct(t);
                        // A tick hugging the left edge cannot be centred on its position
                        // and would crowd its neighbour on a narrow plot: drop it (unless
                        // it is the only one). The right edge keeps its label ("now"),
                        // pulled inside the plot.
                        if (pct < 4 && all.length > 1) {
                            return null;
                        }
                        const shift = pct > 96 ? '-100%' : pct < 4 ? '0' : '-50%';
                        return (
                            <span key={t} style={{left: `${pct}%`, transform: `translateX(${shift})`}}>
                                {agoTick(now - t)}
                            </span>
                        );
                    })}
                </div>
            </div>

            <div className="history-readout" aria-live={hovering ? 'polite' : 'off'}>
                <span className="text-muted">{agoText(now - times[active])}</span>
                {named.map((s) => {
                    const value = s.values[active];
                    return hasValue(value) ? (
                        <span key={s.key}>
                            <span className="swatch" style={{background: s.color}} />
                            <strong>{formatValue(value)}</strong> {s.name}
                        </span>
                    ) : null;
                })}
            </div>
        </div>
    );
};

export default TimeSeriesChart;
