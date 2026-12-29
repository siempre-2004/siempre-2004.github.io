/** Pure helpers shared by UI and tests. Years are historical integers; no year 0. */
export function formatYear(year) {
  return year < 0 ? `公元前 ${Math.abs(year)}` : `公元 ${year}`;
}
export function nearestSnapshotIndex(snapshots, year) {
  if (!snapshots.length) return -1;
  return snapshots.reduce((best, item, i) => Math.abs(item.year - year) < Math.abs(snapshots[best].year - year) ? i : best, 0);
}
export function visibleEvents(events, {year, period = 'all', region = 'world'} = {}) {
  return events.filter(event => (region === 'world' || (region === 'china' ? (event.country==='china'||['tang-founded-618','northern-song-960','jingkang-1127'].includes(event.id)) : event.region === region)) && (period !== 'near' || (event.year <= year + 100 && (event.endYear ?? event.year) >= year - 100)));
}
export function colorFor(name = '') {
  const palette = ['#477b78','#95734e','#506e86','#8c7854','#4e8270','#8d6260','#5b718f','#a37356','#63815c','#7b8070','#537a82','#956d74'];
  let hash = 0;
  for (const char of String(name)) hash = ((hash << 5) - hash + char.charCodeAt(0)) | 0;
  return palette[(hash >>> 0) % palette.length];
}
export function parseViewHash(hash, snapshots) {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const year = Number(params.get('year'));
  const index = snapshots.findIndex(item => item.year === year);
  return {index: index >= 0 ? index : Math.max(0, snapshots.findIndex(item => item.year === 1200)), region: ['world', 'east-asia', 'europe', 'china'].includes(params.get('region')) ? params.get('region') : 'world', event: params.get('event') || null};
}
export function viewHash({year, region, event}) {
  const params = new URLSearchParams({year: String(year), region});
  if (event) params.set('event', event);
  return `#${params}`;
}
export function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
