/**
 * Network availability probes for tests that hit live external APIs.
 *
 * Some environments (CI sandboxes, proxied containers) block outbound
 * traffic to tradingview.com — those tests should skip, not fail.
 */

const PINE_FACADE_URL =
  'https://pine-facade.tradingview.com/pine-facade/translate_light?user_name=Guest&pine_id=00000000-0000-0000-0000-000000000000';

/**
 * Returns false-y if the TradingView Pine compile API is unreachable
 * (offline, DNS failure, or blocked by a network policy/proxy),
 * true if a probe compile request succeeds.
 */
export async function pineApiReachable() {
  try {
    const formData = new URLSearchParams();
    formData.append('source', '//@version=6\nindicator("probe")\nplot(close)');
    const response = await fetch(PINE_FACADE_URL, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
        'Referer': 'https://www.tradingview.com/',
      },
      body: formData,
      signal: AbortSignal.timeout(10000),
    });
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Skip message for node:test `{ skip }` options: false when the API is
 * reachable, otherwise a human-readable reason.
 */
export async function pineApiSkipReason() {
  return (await pineApiReachable())
    ? false
    : 'TradingView Pine API unreachable (offline or blocked by network policy)';
}
