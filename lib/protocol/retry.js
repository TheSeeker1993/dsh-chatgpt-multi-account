const BACKOFF_MS = [250, 500, 1000];
/** HTTP delay-seconds or HTTP-date. Never pass an overflowing delay to setTimeout. */
export function retryAfterMs(value, now = Date.now()) {
    if (typeof value !== 'string' || value.length > 128)
        return 0;
    const text = value.trim();
    const ms = /^\d+$/.test(text) ? Number(text) * 1000 : /GMT$/i.test(text) ? Date.parse(text) - now : 0;
    return Number.isFinite(ms) ? Math.min(2_147_483_647, Math.max(0, ms)) : 0;
}
function delay(ms, signal) {
    return new Promise((resolve, reject) => {
        if (signal?.aborted) {
            reject(new Error('aborted'));
            return;
        }
        const timer = setTimeout(() => {
            signal?.removeEventListener('abort', onAbort);
            resolve();
        }, ms);
        const onAbort = () => {
            clearTimeout(timer);
            reject(new Error('aborted'));
        };
        signal?.addEventListener('abort', onAbort, { once: true });
    });
}
/** Retry only what the caller calls transient. Everything else surfaces immediately. */
export async function withRetry(run, retryable, signal) {
    let last;
    for (let attempt = 0; attempt <= BACKOFF_MS.length; attempt += 1) {
        try {
            return await run();
        }
        catch (error) {
            last = error;
            const wait = BACKOFF_MS[attempt];
            if (!retryable(error) || wait === undefined)
                throw error;
            await delay(wait, signal);
        }
    }
    throw last;
}
