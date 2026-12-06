#!/usr/bin/env node
// Keeps the server out of the browser build: no value of the server's
// configuration, no default relay URL, no code of a *.server module and no
// source map in build/client/. React Router already refuses *.server imports
// in client code; this checks the output, plugins included.
//
//   node scripts/check-client-bundle.mjs [<dir>]   (default: build/client)
//
// The configuration values are the server variables set while this runs: CI
// builds and checks with marker values, so a value the build inlined shows up.
// Naming a variable (the UI's setup hints) is fine. Exits 1 and lists every
// leak.
import {readdirSync, readFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import process from 'node:process';
import {fileURLToPath} from 'node:url';

const SERVER_VARIABLES = [
    'UI_PASSWORD_HASH',
    'SESSION_SECRET',
    'RELAY_API_URL',
    'RELAY_API_KEY',
    'RELAY_STATS_URL',
    'RELAY_STATS_PUBLIC_URL'
];

// Strings only the server code holds: src/config/env.server.ts,
// src/api/index.server.ts and bcryptjs (src/auth/session.server.ts).
const SERVER_MODULE_STRINGS = ['Missing required environment variable', 'relay responded with', 'Missing salt rounds'];

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * The server leaks in the given files of a client build.
 * @param {{ path: string, text: string }[]} files
 * @param {{ values?: string[] }} [options] values of the server configuration
 * @returns {{ path: string, line: number, rule: string, match: string }[]}
 */
export function findServerLeaks(files, {values = []} = {}) {
    const configured = values.filter(Boolean);
    const rules = [
        ...(configured.length
            ? [{rule: 'server configuration value', pattern: new RegExp(configured.map(escape).join('|'), 'g')}]
            : []),
        {rule: 'default relay URL', pattern: /http:\/\/relay:808[01]/g},
        {rule: 'server module code', pattern: new RegExp(SERVER_MODULE_STRINGS.map(escape).join('|'), 'g')},
        {rule: 'source map', pattern: /sourceMappingURL=\S+/g}
    ];
    const leaks = [];
    for (const {path, text} of files) {
        if (path.endsWith('.map')) {
            leaks.push({path, line: 1, rule: 'source map', match: path});
            continue;
        }
        text.split('\n').forEach((content, index) => {
            for (const {rule, pattern} of rules) {
                for (const match of content.matchAll(pattern)) {
                    leaks.push({path, line: index + 1, rule, match: match[0]});
                }
            }
        });
    }
    return leaks;
}

function filesIn(dir) {
    return readdirSync(dir, {recursive: true, withFileTypes: true})
        .filter((entry) => entry.isFile())
        .map((entry) => join(entry.parentPath, entry.name))
        .map((path) => ({path, text: readFileSync(path, 'utf8')}))
        // Fonts and other binaries: nothing of the server can hide there.
        .filter(({path, text}) => path.endsWith('.map') || !text.includes('\0'));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const dir = process.argv[2] ?? 'build/client';
    const values = SERVER_VARIABLES.map((name) => process.env[name] ?? '');
    const leaks = findServerLeaks(filesIn(dir), {values});
    for (const leak of leaks) {
        console.error(`${leak.path}:${leak.line}: ${leak.rule}: ${leak.match}`);
    }
    if (leaks.length) {
        console.error(`\n${leaks.length} server leak(s) in ${dir}: this belongs in a *.server module or a loader.`);
        process.exit(1);
    }
    console.log(`No server code, configuration or source map in ${dir}.`);
}
