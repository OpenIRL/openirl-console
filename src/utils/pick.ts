// Loaders pass on what a page shows and nothing else: the relay may answer with
// more than the console displays, and everything a loader returns reaches the
// browser.

/** The given keys of an object; keys it lacks stay absent. */
export function pick<T extends object, K extends keyof T>(source: T, keys: readonly K[]): Pick<T, K> {
    const picked = {} as Pick<T, K>;
    for (const key of keys) {
        if (source[key] !== undefined) {
            picked[key] = source[key];
        }
    }
    return picked;
}
