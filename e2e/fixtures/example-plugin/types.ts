/** Stream detail data of the example plugin. */
export type ExampleStreamData = {pings: number};

/** Stream list data of the example plugin: pings per stream id. */
export type ExampleListData = {pings: Record<string, number>};

/** What the ping intent hands back to the plugin's components. */
export type ExamplePingResult = {pinged: number};
