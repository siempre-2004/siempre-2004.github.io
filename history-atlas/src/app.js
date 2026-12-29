import {formatYear, nearestSnapshotIndex, visibleEvents, colorFor, parseViewHash, viewHash, escapeHTML as esc} from './core.js';

import {DEFAULT_INDICATORS, DEFAULT_REGIONS, buildTimeline, resolveObservation, indicatorSeries, splitSeries, formatMetricValue} from './indicators.js';

import {renderChangeOverview} from './change-charts.js';
import {renderChinaExplorer, selectChinaMilestone} from './china-explorer.js';
import {renderSongStudy} from './song-study.js';
import {renderChinaGuide,renderEraRail,periodsForYear,availablePeriodYears} from './china-guide.js';
import {renderChinaStudies} from './china-studies.js';
import {chinaPolityAliases,labelPoint,namedChinaFeatures} from './map-labels.js';

const $ = selector => document.querySelector(selector);
const state = {index: 3, region: 'world', period: 'near', compare: false, compareIndex: 4, borders: true, events: true, selectedEvent: null, query: '', metric:'population', trendWindow:'all'};
const regionViews = {world: {center: [23, 18], zoom: 2}, 'east-asia': {center: [34, 111], zoom: 4}, europe: {center: [49, 16], zoom: 4}, china: {center:[34,104],zoom:4}};
let snapshots = [], borderSnapshots = [], availableYears = [], events = [], indicatorData = null, indicatorError = null, visualStories = [], storiesError = null, manifest, map, compareMap, borderLayer, compareLayer, markerLayer, currentGeoJSON;
let focusScrollY=0;
let chinaPeriods=null,chinaWars=null,chinaStudyData=null,chinaPeriodId=null;
let chinaGuideError=null,chinaWarsError=null,chinaStudyError=null;
let timer = null, toastTimer = null, renderToken = 0, compareToken = 0, syncing = false, landData;
let chinaAtlas=null, chinaResearch=null, chinaAtlasError=null, chinaResearchError=null, chinaMarkerLayer=null;
const cache = new Map();
const mainLayers = new Map();
const aliases = {...chinaPolityAliases,'Han':'汉','Song Empire':'宋','Ming Empire':'明','Qing Empire':'清','Roman Empire':'罗马帝国','Byzantine Empire':'拜占庭帝国','France':'法国','England':'英格兰','Ottoman Empire':'奥斯曼帝国','Great Khanate':'大汗国','Xixia':'西夏','Liao':'辽'};
const polityName = feature => feature.properties?.NAME || feature.properties?.name || '资料空缺 / 未命名区域';
const displayName = name => aliases[name] ? `${aliases[name]} · ${name}` : name;
function safeURL(url) { try { const parsed = new URL(url); return ['https:','http:'].includes(parsed.protocol) ? parsed.href : '#'; } catch { return '#'; } }
async function readJSON(path) { const response = await fetch(path); if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`); return response.json(); }
function activeBorderSnapshots() {return state.region==='china' ? (chinaAtlas?.snapshots || []).map(item=>({...item,sourceKind:'china'})) : borderSnapshots;}
function unavailableMapMessage(year) {const unavailable=state.region==='china' && chinaAtlas?.unavailableYears?.find(item=>item.year===year);return unavailable?`${formatYear(year)} 中国专题暂不展示：${unavailable.reason}`:state.region==='china'?'该年暂无中国专题疆域快照，仅显示地理参照与指标':'该年暂无疆域快照，仅显示地理参照与指标';}
function mapQualityMessage(snapshot) {if(snapshot.sourceKind==='china') return snapshot.excludedFeatures?.length?'部分区域待核对，暂时留空。空白不代表没有政权。':'近似疆域；边界尚未逐一核对。';const issue=chinaAtlas?.unavailableYears?.find(item=>item.year===snapshot.year);return issue&&snapshot.file?'中国区域的来源标注有年代冲突，该年未纳入中国专题。':'';}
function getSnapshot(index) { const path = snapshots[index].file; if(!path) return Promise.resolve(null); if (!cache.has(path)) cache.set(path, readJSON(path).catch(error => { cache.delete(path); throw error; })); return cache.get(path); }
function notify(message) { clearTimeout(toastTimer); $('#toast').textContent = message; $('#toast').hidden = false; toastTimer = setTimeout(() => { $('#toast').hidden = true; }, 3500); }
function updateHash() { history.replaceState(null, '', viewHash({year:snapshots[state.index].year,region:state.region,event:state.selectedEvent})); }
function stopPlayback() { clearInterval(timer); timer = null; $('#play').textContent = '▶'; $('#play').setAttribute('aria-label','播放年代快照'); }
function sourcesHTML(sources) { return `<ul class="source-list">${sources.map(source => `<li><a href="${esc(safeURL(source.url))}" target="_blank" rel="noopener noreferrer">${esc(source.title)}</a></li>`).join('')}</ul>`; }
function regionStyle(feature) { if(!feature.properties?.NAME && !feature.properties?.name) return {color:'#4d646d',weight:.45,opacity:.5,fillColor:'#22333d',fillOpacity:.9,dashArray:'2 3'}; return {color:'#90aaa9',weight:.65,opacity:.65,fillColor:colorFor(feature.properties?.SUBJECTO || polityName(feature)),fillOpacity:.8,dashArray: Number(feature.properties?.BORDERPRECISION) === 3 ? null : '3 2'}; }
function createMap(id) { return L.map(id,{zoomControl:false,attributionControl:true,minZoom:0,maxZoom:8,zoomSnap:.25,worldCopyJump:false,preferCanvas:true}).setView(regionViews[state.region].center,regionViews[state.region].zoom); }
function baseMap(target) {
  L.geoJSON(landData,{interactive:false,style:{stroke:false,fillColor:'#23343e',fillOpacity:1}}).addTo(target);
  const lines = [];
  for(let lat=-60;lat<=75;lat+=30) lines.push([[lat,-180],[lat,180]]);
  for(let lng=-180;lng<=180;lng+=30) lines.push([[-85,lng],[85,lng]]);
  L.polyline(lines,{color:'#66828a',weight:.5,opacity:.2,interactive:false}).addTo(target);
  target.attributionControl.setPrefix(false);
  target.attributionControl.addAttribution('<a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a> · <a href="https://github.com/aourednik/historical-basemaps" target="_blank" rel="noopener">historical-basemaps</a>');
}
function showFeature(feature, year, snapshot=null) {
  state.selectedEvent = null;
  const props = feature.properties || {};
  const name = polityName(feature);
  const precision = Number(props.BORDERPRECISION);
  const chinese=snapshot?.sourceKind==='china';
  const precisionText = precision === 3 ? '上游标注：国际法划定' : precision === 2 ? '上游标注：较精确' : '近似边界 / 未明确标注';
  const period=periodsForYear(chinaPeriods?.periods||[],year).find(p=>p.id===chinaPeriodId)||periodsForYear(chinaPeriods?.periods||[],year)[0];
  $('#detail').innerHTML = `<span class="detail-kicker">疆域快照 · ${esc(formatYear(year))}</span><h2>${esc(displayName(name))}</h2><p>${name === '资料空缺 / 未命名区域' ? '来源未记录名称。空白不代表无人居住或没有政权。' : `此区域来自 ${esc(formatYear(year))} 的历史疆域数据。${chinese?'边界为近似重建；更多细节不代表更高精度。':'适合观察大范围变化，不能据此判断精确边界。'}`}</p>${chinese&&period?`<div class="feature-context"><h3 class="minor-heading">这幅图的时代背景 · ${esc(period.title)}</h3><p>${esc(period.territory)}</p><button class="button" id="feature-era-details">阅读这一时期</button></div>`:''}<dl class="detail-meta"><dt>上游名称</dt><dd>${esc(name)}</dd><dt>所属 / 控制</dt><dd>${esc(props.SUBJECTO || '未标注')}</dd><dt>文化区域</dt><dd>${esc(props.PARTOF || '未标注')}</dd><dt>边界精度</dt><dd>${esc(precisionText)}</dd></dl>${chinese&&snapshot?.contextNote?`<p class="source-note"><strong>这一年的核对记录</strong><br>${esc(snapshot.contextNote)}</p>`:''}<p class="source-note">虚线表示近似或精度未明的边界。史料中的影响范围、文化区域和政治控制范围，不能一概视为现代国界。</p><h3 class="minor-heading">资料来源</h3>${sourcesHTML([{title:'historical-basemaps · 原始数据与说明',url:(chinese?chinaAtlas?.source?.url:manifest.source?.url) || 'https://github.com/aourednik/historical-basemaps'}])}`;
  $('#feature-era-details')?.addEventListener('click',()=>$('#china-history-guide').scrollIntoView({behavior:'smooth',block:'start'}));
  updateHash();
  highlightEventCard();
  revealEventPanel();
  renderIndicators();
}
function showEvent(event, fly = true) {
  state.selectedEvent = event.id;
  const date = event.endYear && event.endYear !== event.year ? `${formatYear(event.year)}—${event.endYear}` : formatYear(event.year);
  $('#detail').innerHTML = `<span class="detail-kicker">${event.category === 'battle' ? '战争与战役' : '历史事件'} · ${esc(date)}</span><h2>${esc(event.title)}</h2><p>${esc(event.summary)}</p><dl class="detail-meta"><dt>事件年代</dt><dd>${esc(date)}</dd><dt>当前年份</dt><dd>${esc(formatYear(snapshots[state.index].year))}${snapshots[state.index].hasBorders ? ' · 疆域快照' : ' · 无疆域快照'}</dd><dt>位置精度</dt><dd>近似地点 / 区域中心</dd></dl><p class="source-note">${esc(event.locationNote || '位置用于区域定位，不代表经过实地测量的精确坐标。')}</p><button id="event-snapshot" class="button detail-button">查看邻近年份地图</button>${event.participants?`<h3 class="minor-heading">交战双方</h3><p>${esc(Array.isArray(event.participants)?event.participants.join(' / '):event.participants)}</p>`:''}${event.outcome?`<h3 class="minor-heading">结果</h3><p>${esc(event.outcome)}</p>`:''}${event.impact?`<h3 class="minor-heading">后续影响</h3><p>${esc(event.impact)}</p>`:''}<h3 class="minor-heading">阅读来源</h3>${sourcesHTML(event.sources || [])}`;
  $('#event-snapshot').addEventListener('click', () => { const candidates=activeBorderSnapshots();const nearest = candidates[nearestSnapshotIndex(candidates,event.year)]; if(!nearest) {notify('该地区尚无可用疆域地图');return;} const index = snapshots.findIndex(item=>item.year===nearest.year); setYear(index); notify(`已切至 ${formatYear(snapshots[index].year)} 快照；事件年代为 ${formatYear(event.year)}`); });
  if(fly && event.coordinates?.length === 2) map.setView([event.coordinates[1],event.coordinates[0]],Math.max(map.getZoom(),4),{animate:!matchMedia('(prefers-reduced-motion: reduce)').matches});
  highlightEventCard();
  revealEventPanel();
  updateHash();
}
function highlightEventCard() { document.querySelectorAll('.event-card').forEach(button => { const active = button.dataset.event === state.selectedEvent; button.classList.toggle('active',active); button.setAttribute('aria-pressed',String(active)); }); }
function drawEvents() {
  if(markerLayer) map.removeLayer(markerLayer);
  markerLayer = L.layerGroup();
  const selected = visibleEvents(events,{year:snapshots[state.index].year,period:state.period,region:state.region});
  for(const event of selected) {
    if(!Array.isArray(event.coordinates) || event.coordinates.length !== 2) continue;
    const marker = L.circleMarker([event.coordinates[1],event.coordinates[0]],{radius:6,color:'#152329',weight:2,fillColor:event.category === 'battle' ? '#e4aa70' : '#9ccbb9',fillOpacity:1});
    marker.bindTooltip(`${esc(event.title)} · ${esc(formatYear(event.year))}`,{direction:'top',offset:[0,-6]});
    marker.on('click', () => showEvent(event,false));
    marker.addTo(markerLayer);
  }
  if(state.events) markerLayer.addTo(map);
  $('#event-count').textContent = `${selected.length} 个`;
  $('#event-list').innerHTML = selected.length ? selected.map(event => `<button class="event-card" data-event="${esc(event.id)}" aria-pressed="false"><span class="event-year">${esc(event.year<0?`前${Math.abs(event.year)}`:event.year)}</span><span><strong>${esc(event.title)}</strong><small>${event.category === 'battle' ? '战争 / 战役' : '政治 / 历史'} · ${event.region === 'east-asia' ? '东亚' : event.region === 'europe' ? '欧洲' : '世界'}</small></span></button>`).join('') : '<p class="empty-events">当前区域与年代范围内暂无收录事件。可切换“全部收录事件”或世界视角。</p>';
  $('#event-list').querySelectorAll('button').forEach(button => button.addEventListener('click', () => showEvent(events.find(event => event.id === button.dataset.event))));
  highlightEventCard(); drawChinaPlaces();
}
function makeBorderLayer(data, target, year, isMain, snapshot=null) {
  if(isMain) mainLayers.clear();
  const geometryLayer=L.geoJSON(data,{style:regionStyle,onEachFeature:(feature, layer) => {
    const name = polityName(feature);
    if(isMain) { if(!mainLayers.has(name)) mainLayers.set(name,[]); mainLayers.get(name).push(layer); }
    layer.bindTooltip(esc(displayName(name)),{sticky:true});
    layer.on('mouseover', () => layer.setStyle({color:'#e5c591',weight:1.8,opacity:1,fillOpacity:1}));
    layer.on('mouseout', () => layer.setStyle(regionStyle(feature)));
    layer.on('click', () => showFeature(feature,year,snapshot));
  }});
  if(snapshot?.sourceKind!=='china') return geometryLayer;
  const group=L.featureGroup([geometryLayer]);
  for(const feature of namedChinaFeatures(data)) {
    const point=labelPoint(feature.geometry);if(!point) continue;
    const name=polityName(feature),label=chinaPolityAliases[name];
    L.marker([point[1],point[0]],{interactive:false,keyboard:false,icon:L.divIcon({className:'map-polity-label',html:esc(label),iconSize:null,iconAnchor:[20,10]})}).addTo(group);
  }
  return group;
}
function renderPolityKey(data,year) {
  const key=$('#map-polity-key');const features=state.region==='china'?namedChinaFeatures(data):[];
  key.hidden=!features.length;const unique=[...new Map(features.map(f=>[polityName(f),f])).entries()];
  key.innerHTML='<span>图中区域</span>'+unique.map(([name,f],i)=>`<button data-polity-key="${i}"><i style="background:${colorFor(f.properties?.SUBJECTO||name)}"></i>${esc(chinaPolityAliases[name])}</button>`).join('');
  requestAnimationFrame(refreshMapLayout);
  key.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{const [name,feature]=unique[Number(b.dataset.polityKey)];const layers=mainLayers.get(name);if(layers?.length)map.fitBounds(L.featureGroup(layers).getBounds(),{padding:[50,50],maxZoom:5,animate:false});showFeature(feature,year,snapshots[state.index]);if(matchMedia('(max-width:780px)').matches)$('.story-panel').scrollIntoView({block:'start',behavior:'smooth'});}));
}
async function renderYear() {
  const token = ++renderToken;
  const snapshot = snapshots[state.index];
  if(borderLayer) { map.removeLayer(borderLayer); borderLayer=null; }
  currentGeoJSON=null; mainLayers.clear(); renderPolityKey(null,snapshot.year); renderSearch(); $('#map-subtitle').textContent='正在读取此年代的疆域资料';
  $('#map-loading').textContent = '正在载入地图…'; $('#map-loading').hidden = false; $('#map-loading').classList.remove('error');
  $('#year-range').value = String(state.index); $('#year-range').setAttribute('aria-valuetext',formatYear(snapshot.year)); $('#year-select').value = String(state.index);
  $('#map-year').textContent = Math.abs(snapshot.year); $('.map-heading small')?.replaceChildren(document.createTextNode(snapshot.year < 0 ? '公元前' : '公元'));
  $('#snapshot-status').textContent = `${formatYear(snapshot.year)} · 疆域快照`;
  $('#previous').disabled = state.index === 0; $('#next').disabled = state.index === snapshots.length-1;
  $('#year-ticks').querySelectorAll('span').forEach((tick,index) => tick.classList.toggle('active',index === state.index));
  $('#map-availability').hidden=Boolean(snapshot.file);
  $('#borders-toggle').disabled=!snapshot.file;
  $('#borders-toggle').closest('label').classList.toggle('unavailable',!snapshot.file);
  $('#map-availability').textContent=unavailableMapMessage(snapshot.year);
  $('#map-scale-note').textContent=snapshot.sourceKind==='china'?'中国 · 近似疆域':'世界 / 大陆尺度';
  $('#map-quality-note').textContent=mapQualityMessage(snapshot);$('#map-quality-note').hidden=!$('#map-quality-note').textContent;
  updateCurrentPeriod(snapshot.year);drawEvents(); renderIndicators(); updateHash();
  if(!snapshot.file) {
    $('#map-loading').hidden=true; $('#map-subtitle').textContent='地理参照 · 指标年代';
    $('#snapshot-status').textContent=`${formatYear(snapshot.year)} · 无疆域快照`;
    if(state.selectedEvent) {const event=events.find(item=>item.id===state.selectedEvent); if(event) showEvent(event,false);}
    return;
  }
  try {
    const data = await getSnapshot(state.index); if(token !== renderToken) return;
    if(borderLayer) map.removeLayer(borderLayer);
    currentGeoJSON = data;
    borderLayer = makeBorderLayer(data,map,snapshot.year,true,snapshot);
    if(state.borders) borderLayer.addTo(map);
    renderPolityKey(data,snapshot.year);drawEvents();
    $('#map-loading').hidden = true;
    $('#map-subtitle').textContent = snapshot.sourceKind==='china'?'中国及周边 · 近似疆域快照':`世界 · ${data.features.filter(feature => feature.properties?.NAME || feature.properties?.name).length} 个已命名政权与区域`;
    if(state.selectedEvent) { const event = events.find(item => item.id === state.selectedEvent); if(event) showEvent(event,false); }
    renderSearch(); updateHash();
  } catch(error) {
    if(token !== renderToken) return;
    $('#map-loading').textContent = '快照未能载入。请刷新页面重试，或检查本地数据文件。'; $('#map-loading').classList.add('error');
    console.error('Snapshot load failed',error); stopPlayback();
  }
}
function setYear(index,{playing=false}={}) { if(!playing) stopPlayback(); state.index = Math.min(snapshots.length-1,Math.max(0,index)); renderYear(); }
async function renderCompare() {
  if(!state.compare) return;
  const token = ++compareToken;
  const comparisonSnapshot=snapshots[state.compareIndex];
  if(compareLayer) { compareMap.removeLayer(compareLayer); compareLayer=null; }
  $('#compare-availability').hidden=Boolean(snapshots[state.compareIndex].file);
  $('#compare-availability').textContent=unavailableMapMessage(comparisonSnapshot.year);
  $('#compare-quality-note').textContent=mapQualityMessage(comparisonSnapshot);$('#compare-quality-note').hidden=!$('#compare-quality-note').textContent;
  renderIndicators();
  if(!snapshots[state.compareIndex].file) { $('#compare-loading').hidden=true; return; }
  $('#compare-loading').textContent='正在载入对比快照…'; $('#compare-loading').hidden=false; $('#compare-loading').classList.remove('error');
  try {
    const data = await getSnapshot(state.compareIndex);
    if(token !== compareToken || !state.compare) return;
    if(compareLayer) compareMap.removeLayer(compareLayer);
    compareLayer = makeBorderLayer(data,compareMap,comparisonSnapshot.year,false,comparisonSnapshot);
    if(state.borders) compareLayer.addTo(compareMap);
    $('#compare-loading').hidden=true;
  } catch(error) { if(token !== compareToken || !state.compare) return; $('#compare-loading').textContent='对比快照未能载入，请重新选择年份'; $('#compare-loading').classList.add('error'); console.error('Comparison load failed',error); }
}
function syncMaps(from,to) { if(syncing || !state.compare || !to) return; syncing=true; to.setView(from.getCenter(),from.getZoom(),{animate:false}); syncing=false; }
function toggleCompare() {
  state.compare = !state.compare;
  $('#compare-frame').hidden = !state.compare;
  $('#map-stage').classList.toggle('comparing',state.compare);
  $('.map-workspace').classList.toggle('is-comparing',state.compare);
  $('#compare-toggle').setAttribute('aria-pressed',String(state.compare));
  renderIndicators();
  if(state.compare && !compareMap) {
    compareMap=createMap('compare-map'); baseMap(compareMap);
    compareMap.on('move',()=>syncMaps(compareMap,map));
    map.on('move',()=>syncMaps(map,compareMap));
  }
  requestAnimationFrame(() => { refreshMapLayout(); if(state.compare) renderCompare(); });
}
function refreshMapLayout() {
  if(!map) return;
  const center=map.getCenter(),zoom=map.getZoom();
  syncing=true;
  map.invalidateSize({pan:false});map.setView(center,zoom,{animate:false});
  if(state.compare && compareMap) {compareMap.invalidateSize({pan:false});compareMap.setView(center,zoom,{animate:false});}
  syncing=false;
}
function setRegion(region) {
  const previousRegion=state.region, mainYear=snapshots[state.index]?.year,compareYear=snapshots[state.compareIndex]?.year;
  state.region = region;
  if(previousRegion!==region) {snapshots=buildTimeline(activeBorderSnapshots(),[...(indicatorData?.timelineYears || []),mainYear,compareYear]);state.index=Math.max(0,snapshots.findIndex(item=>item.year===mainYear));state.compareIndex=Math.max(0,snapshots.findIndex(item=>item.year===compareYear));refreshTimelineControls();}
  document.querySelectorAll('.region').forEach(button => { const active=button.dataset.region===region; button.classList.toggle('active',active); button.setAttribute('aria-pressed',String(active)); });
  if(region === 'world') map.fitBounds([[-58,-178],[80,178]],{padding:[15,15],maxZoom:2,animate:false});
  else if(region==='china'&&matchMedia('(max-width:780px)').matches) map.fitBounds(chinaAtlas?.bounds||[[15,73],[54,137]],{padding:[12,28],maxZoom:4,animate:false});
  else map.setView(regionViews[region].center,regionViews[region].zoom,{animate:false});
  drawEvents(); renderIndicators(); updateHash();
  if(previousRegion!==region) {renderYear();if(state.compare)renderCompare();}
}
function renderSearch() {
  const query = state.query.trim().toLocaleLowerCase();
  const box = $('#search-results');
  if(!query) { box.hidden=true; return; }
  const results=[];
  for(const event of events) if(`${event.title} ${event.year}`.toLocaleLowerCase().includes(query)) results.push({type:'event',id:event.id,title:event.title,subtitle:formatYear(event.year)});
  for(const item of chinaResearch?.milestones || []) if(`${item.title} ${item.location?.name || ''} ${item.period || ''} ${item.year}`.toLocaleLowerCase().includes(query)) results.push({type:'china',id:item.id,title:item.title,subtitle:`${item.location?.name || '中国研究节点'} · ${item.year}`});
  const names = new Set();
  for(const feature of currentGeoJSON?.features || []) { const name=polityName(feature); if(!names.has(name) && displayName(name).toLocaleLowerCase().includes(query)) { names.add(name); results.push({type:'polity',id:name,title:displayName(name),subtitle:`${snapshots[state.index].year} 快照`}); } }
  const limited=results.slice(0,12);
  box.innerHTML=limited.length ? limited.map((result,index)=>`<button class="search-result" data-result="${index}"><span>${esc(result.title)}</span><small>${esc(result.subtitle)}</small></button>`).join('') : '<div class="search-empty">当前快照与收录事件中没有匹配项。</div>';
  box.hidden=false;
  box.querySelectorAll('button').forEach(button=>button.addEventListener('click',()=>{
    const result=limited[Number(button.dataset.result)]; box.hidden=true;
    if(result.type==='event') showEvent(events.find(item=>item.id===result.id));
    else if(result.type==='china') {if(state.region!=='china')setRegion('china');showChinaMilestone(chinaResearch.milestones.find(item=>item.id===result.id));}
    else { const layers=mainLayers.get(result.id); if(layers?.length) { const bounds=L.featureGroup(layers).getBounds(); if(bounds.isValid()) map.fitBounds(bounds,{padding:[35,35],maxZoom:5,animate:false}); showFeature(layers[0].feature,snapshots[state.index].year,snapshots[state.index]); } }
  }));
}
function refreshTimelineControls() {
  const options=snapshots.map((snapshot,index)=>`<option value="${index}">${esc(formatYear(snapshot.year))}${snapshot.hasBorders ? '' : ' · 无疆域'}</option>`).join('');
  $('#year-select').innerHTML=options; $('#compare-year').innerHTML=options;
  $('#year-select').value=String(state.index); $('#compare-year').value=String(state.compareIndex);
  $('#year-range').max=String(snapshots.length-1);
  $('#year-range').value=String(state.index);
  $('#year-range').setAttribute('aria-valuetext',formatYear(snapshots[state.index].year));
  $('#year-ticks').innerHTML=snapshots.map(snapshot=>`<span class="${snapshot.hasBorders ? '' : 'indicator-only'}" title="${snapshot.hasBorders ? '疆域快照' : '该年无疆域快照'}">${esc(snapshot.year<0?`前${Math.abs(snapshot.year)}`:snapshot.year)}</span>`).join('');
  $('#year-ticks').querySelectorAll('span').forEach((tick,index)=>tick.classList.toggle('active',index===state.index));
  $('#snapshot-count').textContent=`${activeBorderSnapshots().length} 幅疆域 · ${snapshots.length} 个节点`;
}
function includeSelectedYear(year) {
  if(!availableYears.includes(year)) return;
  const oldYear=snapshots[state.index]?.year, compareYear=snapshots[state.compareIndex]?.year;
  snapshots=buildTimeline(activeBorderSnapshots(),[...(indicatorData?.timelineYears || []),year,...(compareYear ? [compareYear] : [])]);
  state.index=snapshots.findIndex(item=>item.year===year);
  state.compareIndex=Math.max(0,snapshots.findIndex(item=>item.year===compareYear));
  refreshTimelineControls();
}
function includeComparisonYear(year) {
  if(!availableYears.includes(year)) return;
  const mainYear=snapshots[state.index].year;
  snapshots=buildTimeline(activeBorderSnapshots(),[...(indicatorData?.timelineYears || []),mainYear,year]);
  state.index=snapshots.findIndex(item=>item.year===mainYear);
  state.compareIndex=snapshots.findIndex(item=>item.year===year);
  refreshTimelineControls();
}
function observationFlag(observation) {
  const flag=observation.sourceFlags ?? observation.sourceFlag;
  if(flag==='not-provided') return '原始质量标记未提供';
  return typeof flag === 'object' ? JSON.stringify(flag) : flag || '';
}
function metricSource(observation) { return indicatorData?.sources?.find(source=>source.id===observation?.sourceId); }
function metricNumber(observation) {
  const formatted=formatMetricValue(observation.value,observation.unit);
  return `<span class="metric-number" title="${esc(new Intl.NumberFormat('zh-CN',{maximumFractionDigits:5}).format(observation.value))} ${esc(observation.unit)}">${esc(formatted.value)}</span><span class="metric-unit">${esc(formatted.unit)}</span>`;
}
function metricSourceLink(observation) {
  const source=metricSource(observation);
  return source ? `<a href="${esc(safeURL(source.url))}" target="_blank" rel="noopener noreferrer">${esc(source.title)}</a>` : `<span>${esc(observation.sourceId || '来源未标注')}</span>`;
}
function metricValueHTML(metric,year,caption) {
  const result=resolveObservation(indicatorData?.observations || [],{indicatorId:metric.id,regionId:state.region,year});
  let body;
  if(result.exact) {
    const item=result.exact;
    body=`<div class="metric-reading" data-exact="true" data-year="${item.year}" data-value="${item.value}" data-source="${esc(item.sourceId)}">${metricNumber(item)}</div><span class="metric-status">${item.status==='reconstruction' ? '历史重建' : '统计/估计'} · ${esc(formatYear(item.year))}</span><div class="metric-source">${metricSourceLink(item)}</div>`;
  } else {
    body='<div class="metric-missing" data-exact="false">该年缺失</div>';
    if(result.reference) {
      const item=result.reference;
      body+=`<div class="metric-reference" data-reference-year="${item.year}"><span>邻近资料：${esc(formatYear(item.year))}（相差 ${result.gap} 年）</span><span>${metricNumber(item)}</span><small>${item.status==='reconstruction' ? '历史重建' : '统计/估计'} · 非当前年数值</small><div class="metric-source">${metricSourceLink(item)}</div></div>`;
    } else body+='<span class="metric-status">没有范围内的邻近资料</span>';
  }
  return `<div class="metric-year-value" data-selected-year="${year}"><span class="metric-year-label">${esc(caption)}</span>${body}</div>`;
}
function renderIndicatorChart(metric) {
  const all=indicatorSeries(indicatorData?.observations || [],metric.id,state.region);
  const series=state.trendWindow==='recent' ? all.filter(item=>item.year>=1961) : all;
  $('#trend-heading').textContent=`${metric.label} · ${series.length} 条观测`;
  if(!series.length) { $('#indicator-chart').innerHTML='<p class="chart-empty">此范围暂无可绘制的观测。资料缺失不代表数值为零。</p>'; $('#trend-note').textContent='没有补点、插值或模拟数值。'; return; }
  const width=310,height=104,pad={left:9,right:9,top:13,bottom:22};
  const first=Math.min(...series.map(item=>item.year)),last=Math.max(...series.map(item=>item.year));
  const max=Math.max(...series.map(item=>item.value),1), min=0;
  const x=year=>pad.left+(year-first)/Math.max(last-first,1)*(width-pad.left-pad.right);
  const y=value=>height-pad.bottom-(value-min)/(max-min)*(height-pad.top-pad.bottom);
  const segments=splitSeries(series);
  const lines=segments.filter(segment=>segment.length>1).map(segment=>`<path d="${segment.map((item,index)=>`${index ? 'L' : 'M'}${x(item.year).toFixed(2)},${y(item.value).toFixed(2)}`).join(' ')}" fill="none" stroke="#a26441" stroke-width="1.4" opacity=".6"/>`).join('');
  const points=series.map(item=>{const value=formatMetricValue(item.value,item.unit);return `<circle cx="${x(item.year).toFixed(2)}" cy="${y(item.value).toFixed(2)}" r="${item.year===snapshots[state.index].year ? 4 : 2.3}" fill="${item.status==='reconstruction' ? '#a26441' : '#315e66'}" stroke="#f8f6ef" stroke-width="1"><title>${esc(formatYear(item.year))}：${esc(value.value)} ${esc(value.unit)}；${item.status==='reconstruction' ? '历史重建' : '统计/估计'}；${esc(metricSource(item)?.title || item.sourceId)}</title></circle>`;}).join('');
  const selectedYear=snapshots[state.index].year;
  const selectedLine=selectedYear>=first && selectedYear<=last ? `<line x1="${x(selectedYear)}" y1="4" x2="${x(selectedYear)}" y2="${height-pad.bottom}" stroke="#85968e" stroke-dasharray="2 3" stroke-width="1"/>` : '';
  const upper=formatMetricValue(max,metric.unit);
  $('#indicator-chart').innerHTML=`<svg class="trend-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(metric.label)}，${formatYear(first)} 至 ${formatYear(last)}，${series.length} 条真实观测。缺失数据未插值。"><line x1="${pad.left}" y1="${height-pad.bottom}" x2="${width-pad.right}" y2="${height-pad.bottom}" stroke="#d5dace"/>${selectedLine}${lines}${points}<text x="${pad.left}" y="${height-3}">${first}</text><text x="${width-pad.right}" y="${height-3}" text-anchor="end">${last}</text><text x="${width-pad.right}" y="9" text-anchor="end">上限 ${esc(upper.value)} ${esc(upper.unit)}</text></svg>`;
  $('#trend-note').textContent='棕点：历史重建；蓝点：统计/估计。线只连接相近且同来源、同口径的观测。较大年代空缺、来源或区域口径变化均断开。横轴按实际年距。';
}
function renderIndicators() {
  if(!snapshots.length) return;
  const year=snapshots[state.index].year;
  const region=(indicatorData?.regions || DEFAULT_REGIONS).find(item=>item.id===state.region) || DEFAULT_REGIONS.find(item=>item.id===state.region);
  const metrics=indicatorData?.indicators?.length ? indicatorData.indicators : DEFAULT_INDICATORS;
  if(!metrics.some(item=>item.id===state.metric)) state.metric=metrics[0].id;
  const selected=metrics.find(item=>item.id===state.metric);
  $('#indicator-year').value=String(year);
  $('#indicator-compare-year-picker').hidden=!state.compare;
  $('#indicator-compare-year').value=String(snapshots[state.compareIndex].year);
  $('#indicator-scope').textContent=`${region?.label || state.region} · ${formatYear(year)}`;
  $('#indicator-scope-note').textContent=`${region?.description || ''} 指标采用所选地理范围，不代表点击的历史政权。`;
  $('#indicator-status').hidden=!indicatorError;
  $('#indicator-status').textContent=indicatorError ? '指标资料未能载入。地图仍可浏览；下列空缺不代表零。' : '';
  $('#indicator-cards').classList.toggle('comparing-metrics',state.compare);
  $('#indicator-cards').innerHTML=metrics.map(metric=>`<article class="metric-card ${metric.id===state.metric ? 'selected' : ''}" data-indicator="${esc(metric.id)}"><button class="metric-select" data-metric="${esc(metric.id)}" aria-pressed="${metric.id===state.metric}" title="查看${esc(metric.label)}趋势">${esc(metric.label)}<span aria-hidden="true">↗</span></button><div class="metric-values">${metricValueHTML(metric,year,state.compare ? `主图 · ${year}` : formatYear(year))}${state.compare ? metricValueHTML(metric,snapshots[state.compareIndex].year,`对比 · ${snapshots[state.compareIndex].year}`) : ''}</div></article>`).join('');
  $('#indicator-cards').querySelectorAll('.metric-select').forEach(button=>button.addEventListener('click',()=>{state.metric=button.dataset.metric;renderIndicators();}));
  renderIndicatorChart(selected);
  const readingYears=state.compare ? [year,snapshots[state.compareIndex].year] : [year];
  const details=readingYears.map((selectedYear,index)=>{
    const result=resolveObservation(indicatorData?.observations || [],{indicatorId:selected.id,regionId:state.region,year:selectedYear});
    const observation=result.exact || result.reference;
    if(!observation) return '';
    const source=metricSource(observation);
    return `<details class="metric-provenance"><summary>${state.compare ? index===0 ? '主图' : '对比' : '资料'} · ${esc(formatYear(observation.year))}${result.exact ? '' : ' 邻近参考'} · 方法与来源</summary><p>${esc(observation.spatialScope || region?.description || '来源未给出区域说明')}</p><p>${esc(observation.notes || '')}</p>${observationFlag(observation) ? `<p>来源标记：${esc(observationFlag(observation))}</p>` : ''}<p>${source ? esc(source.description || '') : ''}</p><p>${metricSourceLink(observation)}${source?.license ? ` · ${esc(source.license)}` : ''}</p></details>`;
  }).join('');
  $('#indicator-method').innerHTML=`<p>${esc(selected.description || '')}</p>${state.compare ? '<p>两列分别表示主图与对比年份，不自动计算跨来源或跨口径增减。</p>' : ''}${details}`;
  renderChangeOverview($('#change-overview'),{data:indicatorData,regionId:state.region,year,compareYear:state.compare?snapshots[state.compareIndex].year:null,onYearSelect:(selectedYear,metricId)=>{if(metricId) state.metric=metricId;includeSelectedYear(selectedYear);setYear(state.index);}});
  updateActiveStories(); renderChinaSection();
}

function studyYears(data) {return (data?.studies||[]).flatMap(study=>study.years||[]).filter(Number.isInteger);}
function updateCurrentPeriod(year) {
  const matches=periodsForYear(chinaPeriods?.periods||[],year);
  const mapped=matches.filter(p=>p.mapYearCandidates?.includes(year));
  const candidates=mapped.length?mapped:matches;
  if(!candidates.some(p=>p.id===chinaPeriodId)) chinaPeriodId=candidates[0]?.id||null;
}
function selectChinaPeriod(id) {
  const period=chinaPeriods?.periods?.find(p=>p.id===id);if(!period)return;
  if(state.region!=='china')setRegion('china');chinaPeriodId=id;
  const years=availablePeriodYears(period,chinaAtlas),preferred=(period.mapYearCandidates||[]).find(y=>years.includes(y));
  selectChinaYear(preferred??years[0]??period.startYear,{scroll:false});
}
function openChinaWar(event) {
  if(!event)return;if(state.region!=='china')setRegion('china');
  selectChinaYear(event.year,{scroll:false});showEvent(event,true);
  (matchMedia('(max-width:780px)').matches?$('.story-panel'):$('.map-workspace')).scrollIntoView({behavior:'smooth',block:'start'});
}
function renderChinaSection() {
  const visible=state.region==='china';
  $('#china-explorer').hidden=!visible;$('#china-panel-link').hidden=!visible;$('#china-legend').hidden=!visible || !chinaResearch?.milestones?.length;
  $('#china-era-bar').hidden=!visible;$('#china-history-guide').hidden=!visible;$('#china-studies').hidden=!visible;
  if(!visible) return;
  renderEraRail($('#china-era-bar'),{data:chinaPeriods,atlas:chinaAtlas,periodId:chinaPeriodId,onPeriodSelect:selectChinaPeriod});
  renderChinaGuide($('#china-history-guide'),{data:chinaPeriods,atlas:chinaAtlas,wars:chinaWars,year:snapshots[state.index].year,periodId:chinaPeriodId,onPeriodSelect:selectChinaPeriod,onYearSelect:year=>selectChinaYear(year),onCompare:(year,compareYear)=>setStoryView({year,compareYear,region:'china',metric:state.metric}),onEventSelect:openChinaWar});
  const readings=$('#china-era-readings');
  if(readings) {
    const currentYear=snapshots[state.index].year;
    readings.innerHTML=`<div class="era-readings-title"><span>${esc(formatYear(currentYear))} · 同年数据</span><small>中国地区口径，不是当前王朝总量</small></div><div class="era-reading-cards">${(indicatorData?.indicators||DEFAULT_INDICATORS).map(metric=>{const item=resolveObservation(indicatorData?.observations||[],{indicatorId:metric.id,regionId:'china',year:currentYear}).exact;const value=item?formatMetricValue(item.value,item.unit):null;return `<button data-era-metric="${esc(metric.id)}"><span>${esc(metric.label)}</span><strong>${value?esc(value.value):'缺失'}</strong><small>${value?esc(value.unit)+' · '+(item.status==='reconstruction'?'研究重建':'统计/估计'):'该年没有资料'}</small></button>`;}).join('')}</div><p>点指标查看完整趋势与来源。下方专门研究保留各自地域、年代和方法。</p>`;
    readings.querySelectorAll('[data-era-metric]').forEach(button=>button.addEventListener('click',()=>{state.metric=button.dataset.eraMetric;renderIndicators();$('#indicators-overview').scrollIntoView({behavior:'smooth',block:'start'});}));
  }
  renderChinaStudies($('#china-studies'),chinaStudyData,{selectedYear:snapshots[state.index].year,onSelectYear:(year,options)=>selectChinaYear(year,{scroll:options?.revealMap===true})});
  if(chinaGuideError) $('#china-history-guide').innerHTML='<p class="china-load-warning">朝代说明未能载入，请刷新重试。已有地图仍可使用。</p>';
  if(chinaStudyError) $('#china-studies').innerHTML='<p class="china-load-warning">专门研究数据未能载入，请刷新重试。通用人口与农业数据仍可使用。</p>';
  if(chinaWarsError) $('#china-history-guide').insertAdjacentHTML('beforeend','<p class="china-load-warning">新增战争资料未能载入。</p>');
  renderChinaExplorer($('#china-explorer'),{atlas:chinaAtlas,research:chinaResearch,year:snapshots[state.index].year,compareYear:state.compare?snapshots[state.compareIndex].year:null,onYearSelect:year=>selectChinaYear(year),onMilestoneSelect:showChinaMilestone,onCompareSelect:(year,compareYear)=>setStoryView({year,compareYear,region:'china',metric:state.metric})});
  renderSongStudy($('#song-study'),chinaResearch?.songCaseStudy,chinaResearch?.sources || []);
  if(chinaAtlasError || chinaResearchError) {
    const notice=document.createElement('p');notice.className='china-load-warning';notice.setAttribute('role','status');
    notice.textContent=[chinaAtlasError?'中国专题地图资料未能载入，仅显示地理底图与指标；世界视角仍可浏览原有快照。':'',chinaResearchError?'中国研究资料未能载入，地点、论文与案例暂不可用。':''].filter(Boolean).join(' ');
    $('#china-explorer').prepend(notice);
  }
}
function selectChinaYear(year,{scroll=true}={}) {
  if(!availableYears.includes(year)) {notify('该节点没有已收录的对应地图年份');return;}
  state.selectedEvent=null;includeSelectedYear(year);setYear(state.index);
  if(scroll) $('.map-workspace').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
}
function showChinaMilestone(milestone) {
  if(!milestone) return;
  selectChinaMilestone($('#china-explorer'),milestone.id);
  if(Number.isInteger(milestone.snapshotYear)) selectChinaYear(milestone.snapshotYear,{scroll:false});
  else renderChinaSection();
  state.selectedEvent=null;
  const sources=(milestone.sourceIds || []).map(id=>chinaResearch?.sources?.find(source=>source.id===id)).filter(Boolean);
  $('#detail').innerHTML=`<span class="detail-kicker">中国研究节点 · ${esc(formatYear(milestone.year))}</span><h2>${esc(milestone.title)}</h2><p>${esc(milestone.summary)}</p><dl class="detail-meta"><dt>节点年代</dt><dd>${esc(formatYear(milestone.year))}</dd><dt>地图年代</dt><dd>${esc(formatYear(snapshots[state.index].year))}${milestone.year!==snapshots[state.index].year?' · 与节点不同年':''}</dd><dt>历史地点</dt><dd>${esc(milestone.location?.name || '未标注')}</dd></dl><p class="source-note">${esc(milestone.dateNote || '')} ${esc(milestone.location?.note || '近似地点，仅供区域定位。')}</p>${milestone.limitations?`<p class="source-note">${esc(milestone.limitations)}</p>`:''}<h3 class="minor-heading">研究来源</h3>${sourcesHTML(sources)}`;
  if(milestone.location?.coordinates?.length===2) map.setView([milestone.location.coordinates[1],milestone.location.coordinates[0]],Math.max(map.getZoom(),5),{animate:false});
  revealEventPanel();highlightEventCard();updateHash();
  $('.map-workspace').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
}
function drawChinaPlaces() {
  if(chinaMarkerLayer) map.removeLayer(chinaMarkerLayer);
  chinaMarkerLayer=null;
  if(state.region!=='china' || !chinaResearch?.milestones?.length) return;
  chinaMarkerLayer=L.layerGroup();
  for(const item of chinaResearch.milestones.filter(item=>state.period!=='near'||(item.year<=snapshots[state.index].year+100&&(item.endYear??item.year)>=snapshots[state.index].year-100))) {
    if(item.location?.coordinates?.length!==2) continue;
    const marker=L.circleMarker([item.location.coordinates[1],item.location.coordinates[0]],{radius:5,color:'#18242e',weight:1.6,fillColor:'#adc4d8',fillOpacity:.9});
    marker.bindTooltip(`${esc(item.location.name)} · ${esc(item.title)} · ${esc(formatYear(item.year))}`,{direction:'top',offset:[0,-5],className:'china-place-tooltip'});
    marker.on('click',()=>showChinaMilestone(item));marker.addTo(chinaMarkerLayer);
  }
  if(state.events) chinaMarkerLayer.addTo(map);
}
function revealEventPanel() {
  if(!matchMedia('(max-width: 780px)').matches) return;
  $('.story-panel').classList.add('mobile-open');
  $('#toggle-event-panel').setAttribute('aria-expanded','true');
  $('#toggle-event-panel').innerHTML='收起事件 <span aria-hidden="true">−</span>';
}
function setStoryView(view,scrollTarget='map') {
  if(!availableYears.includes(view.year) || !availableYears.includes(view.compareYear)) { notify('此专题所需的年份资料暂不可用'); return; }
  stopPlayback(); state.selectedEvent=null;
  includeSelectedYear(view.year); includeComparisonYear(view.compareYear);
  if((indicatorData?.indicators || []).some(item=>item.id===view.metric)) state.metric=view.metric;
  state.trendWindow=view.year>=1961 ? 'recent' : 'all'; $('#trend-window').value=state.trendWindow;
  if(regionViews[view.region]) setRegion(view.region);
  if(!state.compare) toggleCompare(); else renderCompare();
  setYear(state.index);
  const target=scrollTarget==='overview' ? $('#indicators-overview') : $('.map-workspace');
  target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',block:'start'});
}
function updateActiveStories() {
  document.querySelectorAll('[data-story]').forEach(button=>{
    const story=visualStories.find(item=>item.id===button.dataset.story);
    const active=story && state.compare && story.year===snapshots[state.index].year && story.compareYear===snapshots[state.compareIndex].year && story.region===state.region && story.metric===state.metric;
    button.setAttribute('aria-pressed',String(Boolean(active))); button.closest('.visual-story-card').classList.toggle('active',Boolean(active));
  });
}
function renderStories() {
  if(storiesError || !visualStories.length) { $('#story-cards').innerHTML='<p class="stories-loading">专题图像暂未载入。地图与数据仍可浏览。</p>'; return; }
  $('#story-cards').innerHTML=visualStories.map((story,index)=>{
    const picture=story.image || {};
    let localSource=''; try {const url=new URL(picture.src,location.href);if(url.origin===location.origin) localSource=url.href;} catch {}
    return `<article class="visual-story-card"><button class="story-launch" data-story="${esc(story.id)}" aria-pressed="false"><span class="story-image">${localSource ? `<img src="${esc(localSource)}" alt="${esc(picture.alt || story.title)}" loading="lazy" decoding="async">` : '<span class="story-image-missing">图像尚未收录</span>'}<span class="story-era">${esc(story.year)}<i></i>${esc(story.compareYear)}</span></span><span class="story-copy"><span class="story-category">${esc((indicatorData?.regions || DEFAULT_REGIONS).find(item=>item.id===story.region)?.label || story.region)} · ${esc((indicatorData?.indicators || DEFAULT_INDICATORS).find(item=>item.id===story.metric)?.label || '')}</span><strong>${esc(story.title)}</strong><span class="story-subtitle">${esc(story.subtitle)}</span><span class="story-open">查看这段时期</span></span></button><details class="story-credit"><summary>图像与资料出处</summary><p>${esc(picture.caption || '')}</p><p>${esc(picture.creator || '')}${picture.date ? ` · ${esc(picture.date)}` : ''}</p><p><a href="${esc(safeURL(picture.sourceUrl))}" target="_blank" rel="noopener noreferrer">图像原始来源</a>${picture.license ? ` · <a href="${esc(safeURL(picture.licenseUrl || picture.sourceUrl))}" target="_blank" rel="noopener noreferrer">${esc(picture.license)}</a>` : ''}</p>${sourcesHTML(story.sources || [])}</details></article>`;
  }).join('');
  $('#story-cards').querySelectorAll('[data-story]').forEach(button=>button.addEventListener('click',()=>{const story=visualStories.find(item=>item.id===button.dataset.story);if(story) setStoryView(story);}));
  updateActiveStories();
}

function setMapFocus(active) {
  if(active) focusScrollY=window.scrollY;
  document.body.classList.toggle('is-map-focus',active);
  $('#immersive-toggle').setAttribute('aria-pressed',String(active));
  $('#immersive-toggle').textContent=active?'退出全屏':'全屏地图';
  $('#immersive-exit').hidden=!active;
  if(active) {window.scrollTo({top:0,behavior:'instant'});$('#immersive-exit').focus({preventScroll:true});}
  else {window.scrollTo({top:focusScrollY,behavior:'instant'});$('#immersive-toggle').focus({preventScroll:true});}
  requestAnimationFrame(refreshMapLayout);
}

function openSources() { $('#source-dialog').showModal(); }
function bindControls() {
  $('#event-filter').value=state.period;
  $('#immersive-toggle')?.addEventListener('click',()=>setMapFocus(!document.body.classList.contains('is-map-focus')));
  $('#immersive-exit')?.addEventListener('click',()=>setMapFocus(false));
  document.addEventListener('keydown',event=>{if(event.key==='Escape' && document.body.classList.contains('is-map-focus') && !$('#source-dialog').open) setMapFocus(false);});
  $('#china-nav')?.addEventListener('click',()=>{setRegion('china');if(!snapshots[state.index]?.file && chinaAtlas?.snapshots?.some(item=>item.year===1000))selectChinaYear(1000,{scroll:false});$('#china-history-guide').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});});
  $('#china-panel-link').addEventListener('click',()=>$('#china-history-guide').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'}));
  document.querySelectorAll('[data-mobile-section]').forEach(button=>button.addEventListener('click',()=>{const key=button.dataset.mobileSection;if(document.body.classList.contains('is-map-focus'))setMapFocus(false);if(['periods','studies','wars'].includes(key)&&state.region!=='china'){setRegion('china');selectChinaYear(1000,{scroll:false});}const target={map:$('#china-era-bar').hidden?$('.toolbar'):$('#china-era-bar'),periods:$('#china-era-bar'),studies:$('#china-studies'),wars:$('#china-wars')||$('#china-history-guide'),about:$('#about-atlas')}[key];target?.scrollIntoView({behavior:'smooth',block:'start'});}));
  $('#china-explorer').addEventListener('china:render',()=>renderSongStudy($('#song-study'),chinaResearch?.songCaseStudy,chinaResearch?.sources || []));
  document.querySelectorAll('.skip-link, .masthead nav a[href^="#"]').forEach(link=>link.addEventListener('click',event=>{
    const target=document.querySelector(link.getAttribute('href'));
    if(!target) return;
    event.preventDefault();
    target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
    const focusTarget=link.classList.contains('skip-link')?$('#year-range'):target;
    if(!focusTarget.hasAttribute('tabindex')) focusTarget.setAttribute('tabindex','-1');
    focusTarget.focus({preventScroll:true});
  }));
  $('#start-comparison').addEventListener('click',()=>setStoryView({year:1961,compareYear:2024,region:state.region,metric:state.metric},'overview'));
  $('#toggle-event-panel').addEventListener('click',()=>{const open=$('.story-panel').classList.toggle('mobile-open');$('#toggle-event-panel').setAttribute('aria-expanded',String(open));$('#toggle-event-panel').innerHTML=`${open?'收起事件':'展开事件'} <span aria-hidden="true">${open?'−':'＋'}</span>`;});
  $('#indicator-compare-year').addEventListener('change',event=>{includeComparisonYear(Number(event.target.value));renderCompare();});
  $('#indicator-year').addEventListener('change',event=>{includeSelectedYear(Number(event.target.value));setYear(state.index);if(state.compare) renderCompare();});
  $('#trend-window').addEventListener('change',event=>{state.trendWindow=event.target.value;renderIndicators();});
  $('#year-range').addEventListener('input',event=>setYear(Number(event.target.value)));
  $('#year-select').addEventListener('change',event=>setYear(Number(event.target.value)));
  $('#previous').addEventListener('click',()=>setYear(state.index-1));
  $('#next').addEventListener('click',()=>setYear(state.index+1));
  $('#play').addEventListener('click',()=>{ if(timer) return stopPlayback(); $('#play').textContent='Ⅱ'; $('#play').setAttribute('aria-label','暂停年代播放'); if(state.index===snapshots.length-1) setYear(0,{playing:true}); timer=setInterval(()=>{ if(state.index>=snapshots.length-1) return stopPlayback(); setYear(state.index+1,{playing:true}); },2200); });
  $('#borders-toggle').addEventListener('change',event=>{ state.borders=event.target.checked; if(borderLayer) state.borders ? borderLayer.addTo(map) : map.removeLayer(borderLayer); if(compareLayer) state.borders ? compareLayer.addTo(compareMap) : compareMap.removeLayer(compareLayer); });
  $('#events-toggle').addEventListener('change',event=>{ state.events=event.target.checked; if(markerLayer) state.events ? markerLayer.addTo(map) : map.removeLayer(markerLayer); if(chinaMarkerLayer) state.events?chinaMarkerLayer.addTo(map):map.removeLayer(chinaMarkerLayer); });
  $('#event-filter').addEventListener('change',event=>{ state.period=event.target.value; drawEvents(); });
  $('#compare-toggle').addEventListener('click',toggleCompare);
  $('#compare-year').addEventListener('change',event=>{ state.compareIndex=Number(event.target.value); renderCompare(); });
  document.querySelectorAll('.region').forEach(button=>button.addEventListener('click',()=>setRegion(button.dataset.region)));
  $('#reset-view').addEventListener('click',()=>setRegion(state.region));
  $('#search').addEventListener('input',event=>{ state.query=event.target.value; renderSearch(); });
  $('#search').addEventListener('keydown',event=>{ if(event.key==='Escape') $('#search-results').hidden=true; if(event.key==='ArrowDown') { const first=$('#search-results button'); if(first) {event.preventDefault();first.focus();} } });
  document.addEventListener('click',event=>{ if(!event.target.closest('.search-wrap')) $('#search-results').hidden=true; });
  $('#sources-open').addEventListener('click',openSources); $('#method-open').addEventListener('click',openSources); $('#sources-close').addEventListener('click',()=>$('#source-dialog').close());
  $('#source-dialog').addEventListener('click',event=>{ if(event.target===$('#source-dialog')) { const rect=event.target.getBoundingClientRect(); if(event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom) event.target.close(); } });
  $('#share').addEventListener('click',async()=>{ updateHash(); try { await navigator.clipboard.writeText(location.href); notify('已复制当前年份、区域与所选事件的链接'); } catch { notify('可复制浏览器地址栏链接，保留当前年份、区域与所选事件'); } });
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) stopPlayback(); });
  window.addEventListener('hashchange',()=>{ includeSelectedYear(Number(new URLSearchParams(location.hash.slice(1)).get('year'))); const parsed=parseViewHash(location.hash,snapshots); state.index=parsed.index; state.selectedEvent=parsed.event; setRegion(parsed.region); renderYear(); });
}
async function initialize() {
  try {
    const [snapshotData,eventData,land,indicators,stories,chinaMaps,chinaStudies,periodData,warData,studyData]=await Promise.all([readJSON('data/snapshots.json'),readJSON('data/events.json'),readJSON('data/land.geojson'),readJSON('data/indicators.json').catch(error=>{indicatorError=error;return null;}),readJSON('data/visual-stories.json').catch(error=>{storiesError=error;return null;}),readJSON('data/china-atlas.json').catch(error=>{chinaAtlasError=error;return null;}),readJSON('data/china-research.json').catch(error=>{chinaResearchError=error;return null;}),readJSON('data/china-periods.json').catch(error=>{chinaGuideError=error;return null;}),readJSON('data/china-wars.json').catch(error=>{chinaWarsError=error;return null;}),readJSON('data/china-studies.json').catch(error=>{chinaStudyError=error;return null;})]);
    chinaAtlas=chinaMaps;chinaResearch=chinaStudies;chinaPeriods=periodData;chinaWars=warData;chinaStudyData=studyData;
    visualStories=stories?.stories || []; manifest=snapshotData; borderSnapshots=manifest.snapshots; indicatorData=indicators; snapshots=buildTimeline(borderSnapshots,indicators?.timelineYears || []); events=[...new Map([...eventData.events,...(chinaWars?.events||[])].map(e=>[e.id,e])).values()].sort((a,b)=>a.year-b.year); if(chinaWars)chinaWars={...chinaWars,events:events.filter(e=>e.category==='battle'&&(e.country==='china'||e.id==='jingkang-1127')).sort((a,b)=>a.year-b.year)};landData=land;
    if(!snapshots?.length) throw new Error('No snapshots available');
    availableYears=[...new Set([...snapshots.map(item=>item.year),...(indicatorData?.observations || []).map(item=>item.year),...(chinaAtlas?.snapshots || []).map(item=>item.year),...(chinaAtlas?.unavailableYears || []).map(item=>item.year),...(chinaPeriods?.periods||[]).flatMap(p=>[p.startYear,p.endYear]),...(chinaWars?.events||[]).map(e=>e.year),...studyYears(chinaStudyData)])].sort((a,b)=>a-b);
    const sharedYear=Number(new URLSearchParams(location.hash.slice(1)).get('year'));
    const sharedRegion=new URLSearchParams(location.hash.slice(1)).get('region');if(regionViews[sharedRegion]) state.region=sharedRegion;
    snapshots=buildTimeline(activeBorderSnapshots(),[...(indicators?.timelineYears || []),...(availableYears.includes(sharedYear)?[sharedYear]:[])]);
    const initial=parseViewHash(location.hash,snapshots); state.index=initial.index; state.region=initial.region; state.selectedEvent=initial.event;
    state.compareIndex=Math.min(snapshots.length-1,state.index+1);
    map=createMap('map'); baseMap(map); L.control.zoom({position:'topright'}).addTo(map);
    refreshTimelineControls();
    const availableOptions=availableYears.map(year=>`<option value="${year}">${esc(formatYear(year))}</option>`).join('');
    $('#indicator-year').innerHTML=availableOptions;
    $('#indicator-compare-year').innerHTML=availableOptions;
    $('#source-content').innerHTML=`<h3>疆域：年代快照，而非连续推演</h3><p>${esc(manifest.note || '疆域来自公开历史地图数据。每个节点代表一个已有年代快照；时间轴节点等距，但年代间隔不等。未对中间年份插值。')}</p><p>数据来源：<a href="${esc(safeURL(manifest.source?.url || 'https://github.com/aourednik/historical-basemaps'))}" target="_blank" rel="noopener noreferrer">${esc(manifest.source?.title || 'historical-basemaps')}</a>。许可：${esc(manifest.source?.license || '见仓库 THIRD_PARTY_NOTICES.md')}。数据仍在修订，名称与边界可能有错误。</p><h3>事件：日期和地点分别说明</h3><p>事件按自身年代记录。默认显示快照前后100年的事件，也可切换为全部收录事件。城市或战场标记采用近似位置，不表示精确战线；每条事件附有阅读来源。</p><h3>阅读边界时，保留一点余地</h3><ul><li>虚线：上游标注近似、较精确或未标明精度。</li><li>实线：上游标注为国际法划定。此标签不等于已被本项目复核。</li><li>颜色仅用于区分区域，同色不必然表示同一政权或政治关系。</li><li>古代政治控制、文化与势力范围可能重叠，也不等同于现代国界。</li><li>Natural Earth 底图展示现代地理轮廓，历史河道与海岸线可能不同。</li></ul><h3>中国专题：保留几何细节与质量记录</h3><p>中国专题使用独立的真实年份快照，按地域视窗选取完整要素，不按现代国界裁切。已发现年代冲突的快照停用，有疑点的个别要素留空，不补画。空白不表示无人居住或无政权；原始几何细节也不表示历史边界已经核准。研究节点的事件年份与所示地图年份分别列出。</p><p>北宋人口与耕地案例保留单篇论文的研究范围、单位及重建方法，独立于下方固定“中国地区”的全球资料系列。</p><h3>人口、耕地与谷物产量</h3><p>指标按世界、东亚、欧洲或中国地理范围展示，不是点击的历史政权估算。当前年份没有观测时标注“该年缺失”；邻近资料单独列出真实年份，历史参考最多相差 100 年，1961 年起最多相差 10 年。趋势只连接相近且同来源、同口径的观测，较大空缺保留断点，曲线不是逐年估计。</p><p>新加入的指标年代未必具备疆域快照。此时只显示地理参照，绝不沿用旧边界冒充该年的疆域。</p>`;
    updateCurrentPeriod(snapshots[state.index].year);bindControls(); renderStories(); setRegion(state.region); await renderYear();
    if('ResizeObserver' in window) {const layoutObserver=new ResizeObserver(()=>requestAnimationFrame(refreshMapLayout));layoutObserver.observe($('.map-workspace'));}
  } catch(error) { $('#map-loading').hidden=false; $('#map-loading').classList.add('error'); $('#map-loading').textContent='地图未能启动。请通过本地 HTTP 服务打开本项目，并检查数据文件。'; console.error('Atlas initialization failed',error); }
}
initialize();
