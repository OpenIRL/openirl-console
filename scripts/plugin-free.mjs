#!/usr/bin/env node
// Keeps the public console free of plugin specifics: no feature plugin id and
// no plugin route other than the example plugin's in the tracked files of
// src/ and e2e/. Generic code ("openirl.feature.<name>",
// "/api/v1/plugins/${…}") passes.
//
//   node scripts/plugin-free.mjs [--forbid Name,Other]
//
// --forbid adds whole-word names to reject (e.g. payload types), so a
// repository that knows the plugins can run the same check without the
// public one listing them. Exits 1 and lists every trace.
import {execFileSync} from 'node:child_process';
import process from 'node:process';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';

const ALLOWED_PLUGIN_NAMES = new Set(['example']);

const escape = (word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * The plugin traces in the given files.
 * @param {{ path: string, text: string }[]} files
 * @param {{ forbid?: string[] }} [options]
 * @returns {{ path: string, line: number, rule: string, match: string }[]}
 */
export function findPluginTraces(files, {forbid = []} = {}) {
    const rules = [
        {rule: 'feature plugin id', pattern: /openirl\.feature\.[a-z0-9_]+/g},
        {
            rule: 'plugin route',
            pattern: /\/api\/v1\/plugins\/([a-z0-9_][a-z0-9_.-]*)/g,
            allow: (match) => ALLOWED_PLUGIN_NAMES.has(match[1])
        },
        ...forbid.map((word) => ({rule: 'forbidden name', pattern: new RegExp(`\\b${escape(word)}\\b`, 'g')}))
    ];
    const traces = [];
    for (const {path, text} of files) {
        text.split('\n').forEach((content, index) => {
            for (const {rule, pattern, allow} of rules) {
                for (const match of content.matchAll(pattern)) {
                    if (!allow?.(match)) {
                        traces.push({path, line: index + 1, rule, match: match[0]});
                    }
                }
            }
        });
    }
    return traces;
}

function trackedFiles() {
    return execFileSync('git', ['ls-files', '-z', 'src', 'e2e'], {encoding: 'utf8'})
        .split('\0')
        .filter(Boolean)
        .map((path) => ({path, text: readFileSync(path, 'utf8')}))
        .filter(({text}) => !text.includes('\0'));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const at = process.argv.indexOf('--forbid');
    const forbid = at === -1 ? [] : (process.argv[at + 1] ?? '').split(',').filter(Boolean);
    const traces = findPluginTraces(trackedFiles(), {forbid});
    for (const trace of traces) {
        console.error(`${trace.path}:${trace.line}: ${trace.rule}: ${trace.match}`);
    }
    if (traces.length) {
        console.error(`\n${traces.length} plugin trace(s): plugin code belongs in a console plugin, not in this repository.`);
        process.exit(1);
    }
    console.log('No plugin traces in src/ and e2e/.');
}
