// Guards that stop a local re-run from erasing what is already published.
//
// 2026-12-20: company-brain on the Mac had no trend notes for 2026-11-15..12-12
// (those days were collected elsewhere and never landed in the brain). sync-news
// rebuilds news.json only from notes on disk, so a full sync silently dropped 26
// published days (~1,500 items, 1,270 detail pages). The same morning Yahoo
// returned 429 and collect-market wrote a file with every group but `indices`
// empty, which would have blanked the site's market tables. Both failures were
// silent, so both guards live in code instead of in a runbook line.

/**
 * Days already in the published news.json that have no trend note on this
 * machine. They are carried over as published instead of being dropped.
 * @param {{date: string}[] | null | undefined} prevDays days from the current src/data/news.json
 * @param {Set<string>} noteDates dates that have a trend note on disk
 */
export function carriedDays(prevDays, noteDates) {
  return (prevDays ?? []).filter((d) => d && typeof d.date === "string" && !noteDates.has(d.date));
}

/**
 * Fill rows the new market run could not fetch with the previous run's rows.
 * Each carried row keeps its own `date`, so the page still shows how old it is.
 * Rows that the new run did fetch always win.
 * @param {Record<string, any[]> | null | undefined} nextGroups
 * @param {Record<string, any[]> | null | undefined} prevGroups
 * @returns {{groups: Record<string, any[]>, carried: number}}
 */
export function mergeMarketGroups(nextGroups, prevGroups) {
  const groups = {};
  let carried = 0;
  const names = new Set([...Object.keys(prevGroups ?? {}), ...Object.keys(nextGroups ?? {})]);
  for (const g of names) {
    const fresh = Array.isArray(nextGroups?.[g]) ? nextGroups[g] : [];
    const old = Array.isArray(prevGroups?.[g]) ? prevGroups[g] : [];
    const have = new Set(fresh.map((r) => r?.name));
    const out = [...fresh];
    for (const r of old) {
      if (r && !have.has(r.name)) {
        out.push(r);
        carried++;
      }
    }
    // Keep the roster order of the previous file when it is known.
    const order = new Map(old.map((r, i) => [r?.name, i]));
    out.sort((a, b) => (order.get(a.name) ?? 1e9) - (order.get(b.name) ?? 1e9));
    groups[g] = out;
  }
  return { groups, carried };
}
