// Requests go directly from the service worker to Roblox.

/**
 * @typedef {{remaining:number|null, resetSeconds:number|null, limit:string|null}} RateLimitInfo
 * @typedef {{status:number, ok:boolean, csrfToken:string|null, retryAfter:string|null,
 *            rateLimit:RateLimitInfo|null, text:string}
 *           | {networkError:string}} TransportResponse
 */

/**
 * Roblox sends one x-ratelimit-* header per bucket, and fetch joins duplicates
 * into a single comma-separated string. Values may also carry IETF policy syntax
 * ("1000;w=1" = 1000 per 1s window). A real 429 response looks like:
 *
 *   x-ratelimit-limit:     1000, 1000;w=1, 1000;w=1, 70000
 *   x-ratelimit-remaining: 999, 70000
 *   x-ratelimit-reset:     1, 0
 *
 * Only three things are worth extracting: the tightest remaining budget, the
 * longest reset, and the raw limit text for the log.
 */
export function parseRateLimit(headers) {
	const limit = headers.get('x-ratelimit-limit');
	const remainingRaw = headers.get('x-ratelimit-remaining');
	const resetRaw = headers.get('x-ratelimit-reset');
	if (!limit && !remainingRaw && !resetRaw) return null;

	// "999, 70000" -> [999, 70000]; "1000;w=1" -> [1000]; missing -> [].
	// The empty-string filter matters: Number('') is 0, so without it an absent
	// header would read as a real budget of zero rather than "unknown".
	const numbers = (value) =>
		String(value || '')
			.split(',')
			.map((part) => part.trim().split(';')[0].trim())
			.filter((part) => part !== '')
			.map(Number)
			.filter((n) => Number.isFinite(n));

	const remaining = numbers(remainingRaw);
	const reset = numbers(resetRaw);
	return {
		// The bucket closest to empty is the one that will reject us.
		remaining: remaining.length ? Math.min(...remaining) : null,
		// The longest window is the safest thing to wait out.
		resetSeconds: reset.length ? Math.max(...reset) : null,
		limit: limit || null,
	};
}

export async function send(request) {
	try {
		const res = await fetch(request.url, {
			method: request.method || 'GET',
			headers: request.headers || {},
			body: request.body ?? null,
			mode: 'cors',
			credentials: 'include',
			signal: request.signal,
		});
		return {
			status: res.status,
			ok: res.ok,
			csrfToken: res.headers.get('x-csrf-token'),
			retryAfter: res.headers.get('retry-after'),
			rateLimit: parseRateLimit(res.headers),
			text: await res.text(),
		};
	} catch (err) {
		return { networkError: String(err?.message || err) };
	}
}
