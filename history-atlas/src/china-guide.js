import {escapeHTML as esc,formatYear} from './core.js';

export function periodsForYear(periods,year) {return periods.filter(p=>year>=p.startYear&&year<=p.endYear);}
export function availablePeriodYears(period,atlas) {
  if(!period) return [];
  return (atlas?.snapshots || []).filter(s=>period.mapYearCandidates?.includes(s.year)&&s.year>=period.startYear&&s.year<=period.endYear).map(s=>s.year).sort((a,b)=>a-b);
}
function safeURL(value) {try {const u=new URL(value);return ['https:','http:'].includes(u.protocol)?u.href:'#';}catch{return '#';}}
function sourceLinks(ids,sources) {return ids.map(id=>sources.find(s=>s.id===id)).filter(Boolean).map(s=>`<a href="${esc(safeURL(s.url))}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a>`).join('');}
const guideState=new WeakMap();
export function renderChinaGuide(element,{data,atlas,wars,year,periodId,onPeriodSelect,onYearSelect,onCompare,onEventSelect}) {
  const periods=data?.periods || [], sources=data?.sources || [];
  const period=periods.find(p=>p.id===periodId)||periodsForYear(periods,year)[0];
  const saved=guideState.get(element)||{allWars:false};guideState.set(element,saved);
  if(!period) {element.innerHTML='<div class="era-empty"><h2>这一年，继续沿着数据看</h2><p>当前年份不在已收录的古代时期内。下方仍可查看人口与农业资料。</p></div>';return;}
  const currentMap=(atlas?.snapshots||[]).find(s=>s.year===year);
  const years=availablePeriodYears(period,atlas), periodWars=(wars?.events || []).filter(e=>e.year<=period.endYear&&(e.endYear||e.year)>=period.startYear);
  const visibleWars=saved.allWars?(wars?.events || []):periodWars;
  element.innerHTML=`<div class="era-heading"><div><span class="eyebrow">CHINA / ${esc(formatYear(period.startYear))}—${esc(formatYear(period.endYear))}</span><h2>${esc(period.title)}</h2><p>${esc(period.summary)}</p></div><div class="era-counts"><span><strong>${years.length}</strong>幅可用疆域</span><span><strong>${periodWars.length}</strong>条战争记录</span></div></div>
    <div id="china-era-readings" class="era-readings"></div>
    <div class="era-narrative"><article><span class="era-key">疆域怎么变</span><p>${esc(period.territory)}</p></article><article><span class="era-key">人口与土地怎么看</span><p>${esc(period.peopleLand)}</p></article></div>
    <div class="era-snapshot-panel"><div><h3>这一时期的地图</h3><p>按钮上的年份，就是这幅地图的年份。</p></div><div class="era-snapshot-actions">${years.length?years.map(y=>`<button data-era-year="${y}" aria-pressed="${y===year}">${esc(formatYear(y))}</button>`).join(''):'<span class="era-missing">暂无通过核对的疆域图。保留历史说明，不用相邻朝代的边界代替。</span>'}${years.length>1?`<button class="era-compare" data-era-compare>对比 ${esc(formatYear(years[0]))} / ${esc(formatYear(years.at(-1)))}</button>`:''}</div></div>
    ${currentMap?.contextNote?`<div class="era-map-context"><span>${esc(formatYear(year))} · 地图核对记录</span><p>${esc(currentMap.contextNote)}</p><small>核对年代与明显错标；尚未逐线复原边界。</small></div>`:''}
    <div class="era-turning-points">${(period.turningPoints||[]).map(t=>`<article><span>${esc(formatYear(t.year))}</span><h3>${esc(t.title)}</h3><p>${esc(t.description)}</p></article>`).join('')}</div>
    <details class="era-reading"><summary>这一时期的阅读来源</summary><div>${sourceLinks(period.sourceIds||[],sources)}</div><p>时期之间可能重叠；辽、宋、夏、金等并行政权不会被简化成一条单线接替关系。文字资料用于说明历史，不为地图轮廓提供额外精度。</p></details>
    <section class="era-wars" id="china-wars" aria-labelledby="china-wars-title"><div class="era-section-title"><div><span class="eyebrow">CONFLICTS</span><h3 id="china-wars-title">战争与转折</h3><p>读经过与结果，再把地点放回地图。标记不是战线。</p></div><button data-era-wars-filter aria-pressed="${saved.allWars}">${saved.allWars?'只看这一时期':'查看全部战争'}</button></div><div class="era-war-grid">${visibleWars.length?visibleWars.map(e=>`<article class="era-war-card"><span class="era-war-date">${esc(formatYear(e.year))}${e.endYear&&e.endYear!==e.year?`—${esc(formatYear(e.endYear))}`:''}</span><h4>${esc(e.title)}</h4><p class="era-participants">${esc(Array.isArray(e.participants)?e.participants.join(' / '):e.participants||'')}</p><p>${esc(e.summary)}</p>${e.outcome?`<p><strong>结果</strong> ${esc(e.outcome)}</p>`:''}${e.impact?`<details><summary>后续影响与资料</summary><p>${esc(e.impact)}</p><div>${(e.sources||[]).map(s=>`<a href="${esc(safeURL(s.url))}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a>`).join('')}</div></details>`:''}<button data-era-event="${esc(e.id)}">在地图上定位</button></article>`).join(''):'<p class="era-missing">这一时期还没有收录经过核对的战争条目。</p>'}</div><p class="era-footnote">战争不是疆域变化的唯一原因。人口、土地、制度和环境的变化，需要结合各自资料阅读。</p></section>`;
  element.querySelectorAll('[data-era-year]').forEach(b=>b.addEventListener('click',()=>onYearSelect(Number(b.dataset.eraYear))));
  element.querySelector('[data-era-compare]')?.addEventListener('click',()=>onCompare(years[0],years.at(-1)));
  element.querySelectorAll('[data-era-event]').forEach(b=>b.addEventListener('click',()=>onEventSelect((wars?.events||[]).find(e=>e.id===b.dataset.eraEvent))));
  element.querySelector('[data-era-wars-filter]')?.addEventListener('click',()=>{saved.allWars=!saved.allWars;renderChinaGuide(element,{data,atlas,wars,year,periodId,onPeriodSelect,onYearSelect,onCompare,onEventSelect});element.querySelector('#china-wars').scrollIntoView({block:'start'});});
}
export function renderEraRail(element,{data,atlas,periodId,onPeriodSelect}) {
  const previousScroll=element.querySelector('.era-rail-scroll')?.scrollLeft||0;
  const previousPeriod=element.dataset.activeEra; element.dataset.activeEra=periodId||'';
  element.innerHTML=`<span class="era-rail-label">中国历史</span><div class="era-rail-scroll" role="group" aria-label="选择中国历史时期">${(data?.periods||[]).map(p=>`<button data-era="${esc(p.id)}" aria-pressed="${p.id===periodId}" title="${esc(formatYear(p.startYear))}—${esc(formatYear(p.endYear))}"><span>${esc(p.title)}</span><small>${availablePeriodYears(p,atlas).length?'查看疆域':'历史资料'}</small></button>`).join('')}</div>`;
  const scroll=element.querySelector('.era-rail-scroll');scroll.scrollLeft=previousScroll;
  const active=scroll.querySelector('[aria-pressed="true"]');
  if(active&&previousPeriod!==periodId)scroll.scrollLeft=Math.max(0,active.offsetLeft-scroll.offsetLeft-(scroll.clientWidth-active.offsetWidth)/2);
  element.querySelectorAll('[data-era]').forEach(b=>b.addEventListener('click',()=>onPeriodSelect(b.dataset.era)));
}
