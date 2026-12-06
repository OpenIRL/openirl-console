import {describe, expect, it} from 'vitest';

import {findServerLeaks} from './check-client-bundle.mjs';

const file = (text, path = 'build/client/assets/a.js') => ({path, text});

describe('findServerLeaks', () => {
    it('passes client code, also when it names a variable', () => {
        const leaks = findServerLeaks([file('fetch("/streams.data");h("code",{children:"RELAY_API_URL"});\n')]);

        expect(leaks).toEqual([]);
    });

    it('reports the values of the server configuration with file and line', () => {
        const leaks = findServerLeaks([file('a();\nconst k="sentinel-key",u="http://relay.test:8081";\n')], {
            values: ['sentinel-key', 'http://relay.test:8081', '']
        });

        expect(leaks).toEqual([
            {path: 'build/client/assets/a.js', line: 2, rule: 'server configuration value', match: 'sentinel-key'},
            {path: 'build/client/assets/a.js', line: 2, rule: 'server configuration value', match: 'http://relay.test:8081'}
        ]);
    });

    it('reports the default relay URLs', () => {
        const leaks = findServerLeaks([file('const a="http://relay:8081",b="http://relay:8080/stats";\n')]);

        expect(leaks.map((leak) => leak.match)).toEqual(['http://relay:8081', 'http://relay:8080']);
    });

    it('reports code of server modules and of bcrypt', () => {
        const leaks = findServerLeaks([
            file('throw Error("Missing required environment variable "+n)\n'),
            file('"relay responded with "+s.status\n'),
            file('throw Error("Missing salt rounds")\n')
        ]);

        expect(leaks.map((leak) => leak.rule)).toEqual(['server module code', 'server module code', 'server module code']);
    });

    it('reports source maps', () => {
        const leaks = findServerLeaks([
            file('{"version":3}', 'build/client/assets/a.js.map'),
            file('x();\n//# sourceMappingURL=a.js.map\n')
        ]);

        expect(leaks.map((leak) => leak.rule)).toEqual(['source map', 'source map']);
    });
});
