// Categorical slots, validated as a set against the console panels (dark
// #121923, light #FFFFFF): lightness band, chroma floor, CVD separation,
// >= 3:1 contrast on both (dataviz six checks). Assigned in this fixed order, never cycled: a 9th series folds
// into a de-emphasised "other" instead of getting a generated hue.
export const CATEGORICAL_COLORS = [
    '#3987e5',
    '#d95926',
    '#199e70',
    '#c98500',
    '#d55181',
    '#008300',
    '#9085e9',
    '#e66767'
] as const;

export const SERIES_COLORS = {
    bitrate: '#3987e5',
    throughput: '#c98500',
    rtt: '#9085e9'
} as const;

export const DEEMPHASIS_COLOR = 'rgba(139, 150, 171, 0.5)';
