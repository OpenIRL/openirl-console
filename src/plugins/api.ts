// The console plugin API (version 1). A plugin lives in its own directory,
// linked into src/plugins/installed/<dir>/ at build time, and consists of:
//
//   plugin.ts        default export {...} satisfies PluginManifest: plain
//                    data with type-only imports, as routes.ts reads it while
//                    the route config is built (no ~ alias there).
//   index.server.ts  default export defineServerPlugin({...}): server part
//                    (stream detail loader data and form intents). Optional.
//   index.ts         default export defineClientPlugin({...}): client part
//                    (stream detail components). Optional.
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

export type StreamDetailServer<Data> = {
    /** Extra data for the stream detail page; a rejection degrades to `null`. */
    loader?: (args: StreamRef) => Promise<Data>;
    /**
   * Form intents (`<input name="intent" value="…">`) the page action hands to
   * the plugin. A thrown RelayApiError shows as the page's error alert.
   */
    intents?: Record<string, (args: StreamRef & {form: FormData}) => Promise<void>>;
};

export type ServerPlugin<Data = unknown> = {
    streamDetail?: StreamDetailServer<Data>;
};

export type StreamDetailSlotProps<Data> = StreamDetailContext & {
    /** The server part's loader data, or null without a loader or when it failed. */
    data: Data | null;
};

export type ClientPlugin<Data = unknown> = {
    streamDetail?: {
    /** A card below the live statistics. */
        section?: ComponentType<StreamDetailSlotProps<Data>>;
        /** A control in the header row of the live statistics card. */
        liveStatsAction?: ComponentType<StreamDetailSlotProps<Data>>;
    };
};

/** The stream detail page of a stream. Link by id, never by key: keys are credentials. */
// Relative: routes.ts loads this module without the ~ alias.
export {streamPagePath} from '../utils/streamPath';

export const defineServerPlugin = <Data>(plugin: ServerPlugin<Data>): ServerPlugin<Data> => plugin;

export const defineClientPlugin = <Data>(plugin: ClientPlugin<Data>): ClientPlugin<Data> => plugin;
