// The `data` a plugin intent returned in the submission just made, with the
// plugin's id; each plugin's components see only their own.
export type PluginResult = {id: string; data: unknown} | null | undefined;

export const resultFor = (id: string, result: PluginResult): unknown => result && result.id === id ? result.data ?? null : null;
