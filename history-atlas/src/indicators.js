/** Indicator helpers never impute missing observations or substitute a nearby year. */
export const DEFAULT_INDICATORS = [
  {id:'population',label:'人口',unit:'persons',description:'所选地理范围的人口，不等于某个历史政权人口。'},
  {id:'cropland_area',label:'农作物用地',unit:'ha',description:'含可耕地与永久作物用地，不含牧场，不是农业产量。'},
  {id:'cereal_production',label:'谷物产量',unit:'tonnes',description:'谷物产量不等于全部粮食或农业总产出。'},
];
export const DEFAULT_REGIONS = [
  {id:'world',label:'世界',description:'来源定义的全球范围。'},
  {id:'east-asia',label:'东亚',description:'来源定义的东亚地理范围，不按历史疆域裁切。'},
  {id:'europe',label:'欧洲',description:'来源定义的欧洲地理范围，不按历史疆域裁切。'},
  {id:'china',label:'中国',description:'来源定义的固定中国地理范围，不等于历代王朝疆域。'},
];
export function buildTimeline(snapshots, extraYears = []) {
  const entries=new Map(snapshots.map(snapshot=>[snapshot.year,{...snapshot,hasBorders:true}]));
  for(const year of extraYears) if(Number.isInteger(year) && year !== 0 && !entries.has(year)) entries.set(year,{year,file:null,hasBorders:false});
  return [...entries.values()].sort((a,b)=>a.year-b.year);
}
export function validObservation(observation) {
  return Number.isInteger(observation.year) && Number.isFinite(observation.value) && observation.value >= 0;
}
export function indicatorSeries(observations, indicatorId, regionId) {
  return observations.filter(item=>item.indicatorId===indicatorId && item.regionId===regionId && validObservation(item)).sort((a,b)=>a.year-b.year);
}
export function resolveObservation(observations, {indicatorId,regionId,year,maxGap = year < 1961 ? 100 : 10}) {
  const series=indicatorSeries(observations,indicatorId,regionId);
  const exact=series.find(item=>item.year===year) || null;
  if(exact) return {exact,reference:null,gap:0};
  let reference=null, gap=Infinity;
  for(const item of series) { if((year < 1961) !== (item.year < 1961)) continue; const delta=Math.abs(item.year-year); if(delta < gap && delta <= maxGap) { reference=item;gap=delta; } }
  return {exact:null,reference,gap:reference ? gap : null};
}
export function splitSeries(series) {
  const segments=[];
  for(const item of series.filter(validObservation).sort((a,b)=>a.year-b.year)) {
    const segment=segments.at(-1), previous=segment?.at(-1);
    const maxGap=previous?.year >= 1961 || item.year >= 1961 ? 10 : 100;
    const comparable=previous && previous.sourceId===item.sourceId && previous.unit===item.unit && previous.status===item.status && previous.spatialScope===item.spatialScope && previous.comparableSegment===item.comparableSegment;
    if(comparable && item.year-previous.year <= maxGap) segment.push(item);
    else segments.push([item]);
  }
  return segments;
}
export function formatMetricValue(value,unit) {
  if(!Number.isFinite(value)) return {value:'—',unit:''};
  const units={persons:'人',ha:'公顷',tonnes:'吨'};
  const magnitude=Math.abs(value);
  const divisor=magnitude>=1e8 ? 1e8 : magnitude>=1e4 ? 1e4 : 1;
  const prefix=divisor===1e8 ? '亿' : divisor===1e4 ? '万' : '';
  return {value:new Intl.NumberFormat('zh-CN',{maximumFractionDigits:divisor===1 ? 2 : 2}).format(value/divisor),unit:`${prefix}${units[unit] || unit}`};
}
