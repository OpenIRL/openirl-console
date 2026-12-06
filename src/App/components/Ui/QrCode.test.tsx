import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';

import QrCode from './QrCode';

const pathOf = (label: string) => screen.getByRole('img', {name: label}).querySelector('path')!.getAttribute('d');

describe('QrCode', () => {
    it('draws an accessible image with a four-module quiet zone', () => {
        render(<QrCode value="hello" label="Setup code" className="qr" />);

        const image = screen.getByRole('img', {name: 'Setup code'});
        // Version 1 (21 modules) plus 4 on every side.
        expect(image).toHaveAttribute('viewBox', '0 0 29 29');
        expect(image).toHaveClass('qr');
        expect(pathOf('Setup code')).toMatch(/^M4 4h1v1h-1z/);
    });

    it('encodes the value', () => {
        render(
            <>
                <QrCode value="srt://a" label="First" />
                <QrCode value="srt://b" label="Second" />
            </>
        );

        expect(pathOf('First')).not.toBe(pathOf('Second'));
    });
});
