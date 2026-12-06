import {renderToString} from 'react-dom/server';
import {createRoutesStub} from 'react-router';
import {describe, expect, it} from 'vitest';

import Document from './Document';

describe('Document', () => {
    it('renders an English document around the page', () => {
        const Stub = createRoutesStub([
            {
                path: '/',
                Component: () => (
                    <Document>
                        <p>page content</p>
                    </Document>
                )
            }
        ]);

        const html = renderToString(<Stub />);

        expect(html).toMatch(/^<html lang="en"><head>.*<\/head><body><p>page content<\/p>/);
    });
});
