#!/usr/bin/env node
// Links console plugins into src/plugins/installed/ for the next build or dev
// server, replacing the links that are there. Without arguments it removes
// them all, which gives the public, plugin-free console.
//
//   node scripts/link-plugins.mjs [<plugin dir> ...]
//
// A plugin dir holds plugin.ts, or plugin.js when compiled (see
// src/plugins/api.ts). A dir named "src"
// is linked under its parent's name (packages/feature-x/src → feature-x).
import {existsSync, lstatSync, mkdirSync, readdirSync, rmSync, symlinkSync} from 'node:fs';
import {basename, dirname, join, relative, resolve} from 'node:path';
import process from 'node:process';

const installed = resolve(import.meta.dirname, '../src/plugins/installed');
mkdirSync(installed, {recursive: true});

for (const entry of readdirSync(installed)) {
    const path = join(installed, entry);
    if (!lstatSync(path).isSymbolicLink()) {
        console.error(`${relative(process.cwd(), path)} is not a link; remove it by hand.`);
        process.exit(1);
    }
    rmSync(path);
}

for (const arg of process.argv.slice(2)) {
    const dir = resolve(arg);
    if (!existsSync(join(dir, 'plugin.ts')) && !existsSync(join(dir, 'plugin.js'))) {
        console.error(`${arg} has no plugin.ts or plugin.js.`);
        process.exit(1);
    }
    const name = basename(dir) === 'src' ? basename(dirname(dir)) : basename(dir);
    symlinkSync(relative(installed, dir), join(installed, name), 'dir');
    console.log(`linked ${name} -> ${relative(process.cwd(), dir)}`);
}
