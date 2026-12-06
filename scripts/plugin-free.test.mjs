import {describe, expect, it} from 'vitest';

import {findPluginTraces} from './plugin-free.mjs';

const file = (text, path = 'src/a.ts') => ({path, text});

describe('findPluginTraces', () => {
    it('passes generic plugin code', () => {
        const traces = findPluginTraces([
            file('// openirl.feature.<name> → <name>, served under /api/v1/plugins/<name>/\n'),
            // eslint-disable-next-line no-template-curly-in-string -- source text under test
            file('const url = `/api/v1/plugins/${pluginNamespace(id)}${path}`;\n'),
            file('fetch("/api/v1/plugins/example/streams/x");\n', 'e2e/example-plugin.spec.ts')
        ]);

        expect(traces).toEqual([]);
    });

    it('reports a feature plugin id with file and line', () => {
        const traces = findPluginTraces([file('const a = 1;\nconst id = "openirl.feature.something";\n')]);

        expect(traces).toEqual([
            {path: 'src/a.ts', line: 2, rule: 'feature plugin id', match: 'openirl.feature.something'}
        ]);
    });

    it("reports a plugin route other than the example plugin's", () => {
        const traces = findPluginTraces([file('get("/api/v1/plugins/something/export");\n')]);

        expect(traces.map((trace) => trace.match)).toEqual(['/api/v1/plugins/something']);
    });

    it('reports the extra forbidden names as whole words', () => {
        const traces = findPluginTraces([file('type A = SomePayload;\ntype B = SomePayloadish;\n')], {
            forbid: ['SomePayload']
        });

        expect(traces).toEqual([{path: 'src/a.ts', line: 1, rule: 'forbidden name', match: 'SomePayload'}]);
    });
});
