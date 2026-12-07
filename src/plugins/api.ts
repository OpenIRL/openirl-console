// The console plugin API (version 1). A plugin lives in its own directory,
// linked into src/plugins/installed/<dir>/ at build time, and consists of:
//
//   plugin.ts        default export {...} satisfies PluginManifest: plain
//                    data with type-only imports, as routes.ts reads it while
//                    the route config is built (no ~ alias there).
//   index.server.ts  default export defineServerPlugin({...}): server part
//                    (stream list and stream detail loader data, form
//                    intents). Optional.
//   index.ts         default export defineClientPlugin({...}): client part
//                    (stream list and stream detail components). Optional.
//   <Page>.tsx       route modules for the manifest's pages.
//
// Plugins import the console only through ~/plugins/api, ~/plugins/ui and
// ~/plugins/relayPlugin.server. A plugin is active while the relay reports its
// id as a loaded plugin; the license check stays in the relay.
import type {ComponentType} from 'react';

export const CONSOLE_PLUGIN_API_VERSION = 1;

/** A sidebar entry for a plugin page, shown while the plugin is active. */
export type PluginNav = {
    label: string;
    /** Bootstrap icon class, e.g. "bi-journal-text". */
    icon: string;
    /** Position among the plugin entries, ascending. */
    order: number;
};

/** A page below the protected layout. `file` is relative to the plugin directory. */
export type PluginPage = {
    path: string;
    file: string;
    nav?: PluginNav;
};

export type PluginManifest = {
    /** The relay plugin id, e.g. "openirl.example". */
    id: string;
    apiVersion: number;
    summary: string;
    pages?: PluginPage[];
};

/** What every stream detail extension gets to know about the page. */
export type StreamDetailContext = {
    /** The relay's stream id; link to the stream detail page with streamPagePath(id). */
    streamId: number;
    ingestKey: string;
    live: boolean;
    /** A navigation or form submission is in flight. */
    busy: boolean;
    /** The URL that stream detail forms must post to (intents land in the page action). */
    selfAction: string;
};

/**
 * The stream a server part works on. Call the relay with the id
 * (`/streams/${streamId}` in the plugin's namespace): keys are credentials and
 * stay out of paths. The key is there for request bodies.
 */
export type StreamRef = {streamId: number; ingestKey: string};

/**
 * What an intent may hand back. Without `error` the submission succeeded;
 * with it, `error` shows as the page's error alert and the answer carries
 * `status` (default 400). Either way `data` reaches the plugin's own stream
 * detail components as `result` (entered values, the field in error, …).
 */
export type IntentResult = {
    error?: string;
    status?: number;
    data?: unknown;
    /** A short confirmation ("Saved."), shown as a toast that goes away on its own. */
    notice?: string;
};

export type StreamDetailServer<Data> = {
    /** Extra data for the stream detail page; a rejection degrades to `null`. */
    loader?: (args: StreamRef) => Promise<Data>;
    /**
   * Form intents (`<input name="intent" value="…">`) the page action hands to
   * the plugin. A thrown RelayApiError shows as the page's error alert.
   */
    intents?: Record<string, (args: StreamRef & {form: FormData}) => Promise<IntentResult | void>>;
};

export type StreamListServer<ListData> = {
    /** Data for the whole stream list, read once per list load; a rejection degrades to `null`. */
    loader?: () => Promise<ListData>;
};

export type ServerPlugin<Data = unknown, ListData = unknown> = {
    streamDetail?: StreamDetailServer<Data>;
    streamList?: StreamListServer<ListData>;
};

export type StreamDetailSlotProps<Data> = StreamDetailContext & {
    /** The server part's loader data, or null without a loader or when it failed. */
    data: Data | null;
    /** The `data` of this plugin's intent in the submission just made, else null. */
    result: unknown;
};

/** A player of the stream: its place on the page and its key's id (never the key). */
export type PlayerSlotProps<Data> = StreamDetailSlotProps<Data> & {
    /** 0-based, as the page lists the players ("Player 1" is 0). */
    playerIndex: number;
    /** The relay's id of the player key; null if the relay did not name it. */
    playerKeyId: number | null;
};

/** One row of the stream list. */
export type StreamListSlotProps<ListData> = {
    streamId: number;
    live: boolean;
    /** The server part's list loader data, or null without a loader or when it failed. */
    data: ListData | null;
};

export type ClientPlugin<Data = unknown, ListData = unknown> = {
    streamDetail?: {
    /** A card below the live statistics. */
        section?: ComponentType<StreamDetailSlotProps<Data>>;
        /** A control in the header row of the live statistics card. */
        liveStatsAction?: ComponentType<StreamDetailSlotProps<Data>>;
        /**
         * Content in the live statistics card, under its tiles (e.g. what a
         * plugin measures in the live stream). Starts with its own margin;
         * renders nothing while it has nothing to show.
         */
        liveStatsPanel?: ComponentType<StreamDetailSlotProps<Data>>;
        /** Short status (pills) next to the stream's name and live status. */
        headerStatus?: ComponentType<StreamDetailSlotProps<Data>>;
        /** A control in the header row of the publisher card. */
        publisherAction?: ComponentType<StreamDetailSlotProps<Data>>;
        /** Content in the publisher card, under its title (e.g. the editor its action opens). */
        publisherPanel?: ComponentType<StreamDetailSlotProps<Data>>;
        /** Short status next to each player's title. */
        playerStatus?: ComponentType<PlayerSlotProps<Data>>;
        /** A control next to each player's remove button. */
        playerAction?: ComponentType<PlayerSlotProps<Data>>;
        /** Content in each player's block, under its title (e.g. the editor its action opens). */
        playerPanel?: ComponentType<PlayerSlotProps<Data>>;
    };
    streamList?: {
        /** Short status (pills) in the Status column, after the live status. */
        status?: ComponentType<StreamListSlotProps<ListData>>;
    };
};

/** The stream detail page of a stream. Link by id, never by key: keys are credentials. */
// Relative: routes.ts loads this module without the ~ alias.
export {streamPagePath} from '../utils/streamPath';

export const defineServerPlugin = <Data, ListData = unknown>(
    plugin: ServerPlugin<Data, ListData>
): ServerPlugin<Data, ListData> => plugin;

export const defineClientPlugin = <Data, ListData = unknown>(
    plugin: ClientPlugin<Data, ListData>
): ClientPlugin<Data, ListData> => plugin;
