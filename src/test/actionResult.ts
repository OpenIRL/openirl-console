// Reads what a loader or action returned: a data() result carries its body
// and status; a plain object is a 200 body.
type DataResult = {data: unknown; init: {status?: number} | null};

const isData = (result: unknown): result is DataResult => typeof result === 'object' && result !== null && 'data' in result && 'init' in result;

export const statusOf = (result: unknown) => (isData(result) ? (result.init?.status ?? 200) : 200);

export const bodyOf = (result: unknown) => (isData(result) ? result.data : result);

/** Runs a loader or action that is expected to throw a Response (redirect or error). */
export async function thrownResponse(run: () => Promise<unknown>): Promise<Response> {
    try {
        await run();
    } catch (thrown) {
        if (thrown instanceof Response) {
            return thrown;
        }
        throw thrown;
    }
    throw new Error('expected a thrown Response');
}
