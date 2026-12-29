import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = path => readFile(resolve(root, path), 'utf8');
const json = async path => JSON.parse(await read(path));
const manifest = await json('data/snapshots.json');
assert.ok(manifest.source.license && manifest.source.url.startsWith('https://'));
assert.match(manifest.source.commit, /^[a-f0-9]{40}$/);
const seen = new Set();
let features = 0;
function coordinates(points) {
  assert.ok(Array.isArray(points) && points.length, 'Empty geometry');
  if (typeof points[0] === 'number') {
    assert.ok(points.length >= 2 && points.every(Number.isFinite));
    assert.ok(Math.abs(points[0]) <= 180.001 && Math.abs(points[1]) <= 90, 'Invalid lon/lat');
  } else points.forEach(coordinates);
}
function polygon(rings) {
  rings.forEach(ring => {
    assert.ok(ring.length >= 4, 'Ring must contain four coordinates');
    assert.deepEqual(ring[0], ring.at(-1), 'Polygon ring must be closed');
  });
}
for (const snapshot of manifest.snapshots) {
  assert.ok(Number.isInteger(snapshot.year) && snapshot.year !== 0 && !seen.has(snapshot.year));
  seen.add(snapshot.year);
  assert.match(snapshot.file, /^data\/borders\/world_[\d-]+\.geojson$/);
  const raw = await read(snapshot.file);
  assert.equal(createHash('sha256').update(raw).digest('hex'), snapshot.sha256, 'Snapshot hash mismatch');
  const data = JSON.parse(raw);
  assert.equal(data.type, 'FeatureCollection');
  assert.equal(data.features.length, snapshot.features);
  assert.equal(data.source_commit, manifest.source.commit);
  for (const feature of data.features) {
    assert.ok(feature.properties.NAME === null || typeof feature.properties.NAME === 'string', 'Name must be text or an explicit source gap');
    const {type, coordinates: points} = feature.geometry;
    assert.ok(['Polygon', 'MultiPolygon'].includes(type));
    coordinates(points);
    if (type === 'Polygon') polygon(points); else points.forEach(polygon);
    features++;
  }
}
assert.deepEqual([...seen], [...seen].sort((a,b) => a-b));
const assets = await json('data/assets.json');
const land = await read('data/land.geojson');
assert.equal(createHash('sha256').update(land).digest('hex'), assets.land.sha256);
assert.equal(JSON.parse(land).type, 'FeatureCollection');
const events = (await json('data/events.json')).events;
const ids = new Set();
for (const event of events) {
  assert.ok(event.id && !ids.has(event.id)); ids.add(event.id);
  assert.ok(Number.isInteger(event.year) && event.year !== 0);
  assert.ok(event.endYear === undefined || event.endYear >= event.year);
  assert.ok(['battle', 'politics'].includes(event.category));
  assert.ok(['world', 'europe', 'east-asia'].includes(event.region));
  coordinates(event.coordinates);
  assert.equal(event.precision, 'approximate');
  assert.ok(event.locationNote.length > 10 && event.summary && event.title);
  assert.ok(event.sources.length > 0);
  for (const source of event.sources) {
    assert.ok(source.title && new URL(source.url).protocol === 'https:');
  }
}
for (const path of ['licenses/historical-basemaps-GPL-3.0.txt','licenses/leaflet-BSD-2-Clause.txt','THIRD_PARTY_NOTICES.md']) {
  assert.ok((await read(path)).length > 100);
}
console.log(`Validated ${manifest.snapshots.length} snapshots, ${features} geographic features, ${events.length} sourced events and asset provenance.`);
console.log('This checks structure/provenance, not historical accuracy or shared polygon topology.');

const indicators = await json('data/indicators.json');
const catalog = await json('data/indicator-catalog.json');
const regionIds = new Set(indicators.regions.map(item => item.id));
const units = new Map(indicators.indicators.map(item => [item.id,item.unit]));
const sourceIds = new Set();
for (const source of indicators.sources) {
  assert.ok(source.id && !sourceIds.has(source.id)); sourceIds.add(source.id);
  assert.ok(source.title && source.description && source.license);
  assert.equal(new URL(source.url).protocol, 'https:');
}
for (const indicator of indicators.indicators) {
  const definition = catalog.indicators.find(item => item.id === indicator.id);
  assert.ok(definition && definition.status === 'connected', `Unlisted connected indicator: ${indicator.id}`);
  assert.equal(definition.unit, indicator.unit);
}
const observationKeys = new Set(), observationIds = new Set();
for (const row of indicators.observations) {
  const key = `${row.regionId}/${row.indicatorId}/${row.year}`;
  assert.ok(!observationKeys.has(key), `Duplicate ${key}`); observationKeys.add(key);
  assert.ok(row.id && !observationIds.has(row.id)); observationIds.add(row.id);
  assert.ok(regionIds.has(row.regionId) && units.has(row.indicatorId));
  assert.equal(row.unit, units.get(row.indicatorId));
  assert.ok(Number.isInteger(row.year) && row.year !== 0);
  assert.ok(Number.isFinite(row.value) && row.value >= 0, `Invalid value ${key}`);
  assert.ok(sourceIds.has(row.sourceId) && row.spatialScope && row.notes);
  assert.ok(['statistical','reconstruction'].includes(row.status));
}
const mergedById = new Map(indicators.observations.map(row => [row.id,row]));
let inputCount = 0;
for (const input of indicators.inputFiles) {
  assert.match(input.path, /^data\/indicators-(historical|modern)\.json$/);
  const raw = await read(input.path);
  assert.equal(createHash('sha256').update(raw).digest('hex'), input.sha256, `Stale merged input: ${input.path}`);
  const records = JSON.parse(raw).observations;
  inputCount += records.length;
  for (const row of records) assert.deepEqual(mergedById.get(row.id), row, `Changed or omitted source row: ${row.id}`);
}
assert.equal(inputCount, indicators.observations.length);
for (const coverage of indicators.coverage) {
  const years = indicators.observations.filter(row => row.regionId === coverage.regionId && row.indicatorId === coverage.indicatorId).map(row => row.year).sort((a,b) => a-b);
  assert.deepEqual(coverage.years, years);
  assert.equal(coverage.count, years.length);
  assert.equal(coverage.firstYear, years[0] ?? null);
  assert.equal(coverage.lastYear, years.at(-1) ?? null);
}
const rawManifest = await json('data/raw/historical-indicators/manifest.json');
for (const dataset of Object.values(rawManifest.datasets)) {
  for (const [fileKey,hashKey] of [['extractFile','extractSha256'],['metadataFile','metadataSha256'],['fullMetadataFile','fullMetadataSha256']]) {
    const bytes = await readFile(resolve(root,'data/raw/historical-indicators',dataset[fileKey]));
    assert.equal(createHash('sha256').update(bytes).digest('hex'),dataset[hashKey]);
  }
}
const modern = await json('data/indicators-modern.json');
const extract = await readFile(resolve(root,modern.provenance.sourceExtract));
assert.equal(createHash('sha256').update(extract).digest('hex'),modern.provenance.sourceExtractSha256);
console.log(`Validated ${indicators.observations.length} exact source rows, ${sourceIds.size} indicator sources, source extracts, coverage and merged-input hashes.`);

const stories = await json('data/visual-stories.json');
assert.equal(stories.schemaVersion,1);
const storyIds = new Set();
const availableYears = new Set([...manifest.snapshots.map(row=>row.year),...indicators.observations.map(row=>row.year)]);
for (const story of stories.stories) {
  assert.ok(story.id && !storyIds.has(story.id)); storyIds.add(story.id);
  assert.ok(story.title && story.subtitle && regionIds.has(story.region) && units.has(story.metric));
  assert.ok(availableYears.has(story.year) && availableYears.has(story.compareYear));
  const picture=story.image;
  assert.match(picture.src,/^assets\/history\/[a-z0-9-]+\.jpg$/);
  for(const key of ['alt','caption','creator','date','license']) assert.ok(picture[key]);
  for(const key of ['sourceUrl','licenseUrl']) assert.equal(new URL(picture[key]).protocol,'https:');
  const bytes=await readFile(resolve(root,picture.src));
  assert.equal(bytes.length,picture.bytes);
  assert.ok(bytes.length<350000 && bytes[0]===0xff && bytes[1]===0xd8,'Small JPEG expected');
  assert.equal(createHash('sha256').update(bytes).digest('hex'),picture.sha256);
  assert.ok(story.sources.length);
  for(const source of story.sources) assert.ok(source.title && new URL(source.url).protocol==='https:');
}
console.log(`Validated ${storyIds.size} illustrated topics, local image checksums, attribution and real comparison years.`);
