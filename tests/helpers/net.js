/**
 * Network probe for tests that depend on TradingView's public pine-facade API.
 * Offline or network-restricted environments (sandboxed CI, corporate proxies)
 * can't reach it — those tests should skip instead of failing.
 */

const PROBE_URL =
  'https://pine-facade.tradingview.com/pine-facade/translate_light?user_name=Guest&pine_id=00000000-0000-0000-0000-000000000000';

let cached;

export async function pineApiReachable() {
  if (cached !== undefined) return cached;
  try {
    const body = new URLSearchParams({ source: '//@version=6\nindicator("probe")\nplot(close)' });
    const res = await fetch(PROBE_URL, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
        'Referer': 'https://www.tradingview.com/',
      },
      body,
      signal: AbortSignal.timeout(10000),
    });
    // 200 = compiled, 400 = rejected input — both prove the API is reachable.
    // Anything else (403 from a blocking proxy, 5xx) means we can't test it.
    cached = res.ok || res.status === 400;
  } catch {
    cached = false;
  }
  return cached;
}

export const SKIP_REASON = 'pine-facade API unreachable (offline or blocked network)';
