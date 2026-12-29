/** Merge curated source extracts without interpolation, filling, or geographic allocation. */
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const inputs = ['data/indicators-historical.json', 'data/indicators-modern.json'];
const sources = new Map();
const records = new Map();
const coverageNotes = new Set();
const inputFiles = [];
for (const path of inputs) {
  const text = await readFile(new URL(path, root), 'utf8');
  const data = JSON.parse(text);
  inputFiles.push({path, sha256: createHash('sha256').update(text).digest('hex')});
  for (const source of data.sources) {
    assert.ok(source.id && source.title && source.url && source.license);
    if (sources.has(source.id)) assert.deepEqual(sources.get(source.id), source, `Conflicting source ${source.id}`);
    sources.set(source.id, source);
  }
  for (const observation of data.observations) {
    const key = `${observation.regionId}/${observation.indicatorId}/${observation.year}`;
    assert.ok(Number.isInteger(observation.year) && observation.year !== 0);
    assert.ok(Number.isFinite(observation.value) && observation.value >= 0, `Invalid value ${key}`);
    assert.ok(!records.has(key), `Duplicate observation ${key}: choose an explicit series before merging`);
    records.set(key, observation);
  }
  for (const note of data.coverageNotes || []) coverageNotes.add(note);
}
const regions = [
  {id: 'world', label: '世界', description: '来源发布的全球汇总；早期为历史重建，不是同时代普查。'},
  {id: 'east-asia', label: '东亚', description: '现代农业采用 FAO Eastern Asia 汇总。没有完整同口径数据时显示缺失，不以中国数值代替东亚。'},
  {id: 'europe', label: '欧洲', description: '各来源的欧洲汇总范围可能不同。FAO 农业序列在 1992 年存在原苏联地区统计口径变化，不能只按曲线跳变判断真实增长。'},
  {id: 'china', label: '中国地区', description: '按数据源的 China 地理统计范围记录；现代数据为大陆统计口径。历史估计不是当时某个王朝疆域的总量。'},
];
const indicators = [
  {id: 'population', label: '人口', unit: 'persons', description: '历史重建或联合国人口估计；保留来源和方法分段，不等同于逐年普查。'},
  {id: 'cropland_area', label: '农作物用地', unit: 'ha', description: '含永久作物。Cropland：可耕地与永久作物用地，不含牧场；并非狭义耕地，也不是收获面积或粮食产量。'},
  {id: 'cereal_production', label: '谷物产量', unit: 'tonnes', description: 'FAO primary cereals：小麦、稻谷、玉米等谷物，稻米按稻谷计；不等于包含豆薯等的全部粮食，也不等于可供食用量。'},
];
const units = new Map(indicators.map(indicator => [indicator.id, indicator.unit]));
const regionIds = new Set(regions.map(region => region.id));
const observations = [...records.values()].sort((a,b) => a.regionId.localeCompare(b.regionId) || a.indicatorId.localeCompare(b.indicatorId) || a.year-b.year);
const ids = new Set();
for (const row of observations) {
  assert.ok(row.id && !ids.has(row.id)); ids.add(row.id);
  assert.ok(regionIds.has(row.regionId));
  assert.equal(row.unit, units.get(row.indicatorId));
  assert.ok(sources.has(row.sourceId), `Unknown source ${row.sourceId}`);
  assert.ok(row.spatialScope && row.notes && row.status);
}
const coverage = regions.flatMap(region => indicators.map(indicator => {
  const selected = observations.filter(row => row.regionId === region.id && row.indicatorId === indicator.id);
  return {regionId: region.id, indicatorId: indicator.id, count: selected.length,
    firstYear: selected[0]?.year ?? null, lastYear: selected.at(-1)?.year ?? null,
    years: selected.map(row => row.year)};
}));
const output = {schemaVersion: 1, version: '0.2.0', updatedAt: '2026-12-27',
  regions, indicators, sources: [...sources.values()], observations,
  timelineYears: [1950, 1961, 1980, 2000, 2020, 2024],
  coverage, coverageNotes: [...coverageNotes], inputFiles,
  method: 'Exact source rows only. No interpolation, filling, spatial allocation, or derived per-capita estimates. Missingness is resolved for the selected year and region at display time.'};
const target = new URL('data/indicators.json', root);
await writeFile(target, JSON.stringify(output) + '\n');
console.log(`Merged ${observations.length} observations and ${sources.size} sources into ${fileURLToPath(target)}`);
for (const item of coverage) console.log(`${item.regionId} / ${item.indicatorId}: ${item.count} records (${item.firstYear ?? 'missing'}–${item.lastYear ?? 'missing'})`);
