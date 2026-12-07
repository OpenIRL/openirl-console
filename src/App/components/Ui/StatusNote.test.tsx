import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';

import StatusNote from './StatusNote';

describe('StatusNote', () => {
    it('shows a short status as text with an icon, not as a badge', () => {
        const {container} = render(
            <StatusNote icon="bi-exclamation-triangle" variant="warning" title="no audio arrives, for 1 min">
                No audio
            </StatusNote>
        );

        const note = screen.getByText('No audio');
        expect(note).toHaveClass('status-note', 'status-note-warning');
        expect(note).toHaveAttribute('title', 'no audio arrives, for 1 min');
        expect(note.querySelector('i.bi.bi-exclamation-triangle')).toHaveAttribute('aria-hidden', 'true');
        expect(container.querySelector('.badge')).toBeNull();
    });

    it('is muted by default', () => {
        render(<StatusNote icon="bi-clock">Outside its schedule</StatusNote>);

        expect(screen.getByText('Outside its schedule')).toHaveClass('status-note-muted');
    });
});
