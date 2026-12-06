import '@testing-library/jest-dom/vitest';
import {cleanup} from '@testing-library/react';
import {afterAll, afterEach} from 'vitest';

afterEach(() => cleanup());

// jsdom fires no transitionend, so React Bootstrap ends a dialog's transition
// on a timer: 5 ms (jsdom reports a duration of 0s, plus dom-helpers' padding).
// Unmounting an open dialog in cleanup() sets such timers. Let them fire before
// the file's environment is torn down; a timer that fires afterwards fails the
// whole run ("document is not defined" in dom-helpers). Timers that expire
// earlier run first, so waiting longer than 5 ms suffices.
afterAll(async () => {
    await new Promise((resolve) => {
        setTimeout(resolve, 10);
    });
});
