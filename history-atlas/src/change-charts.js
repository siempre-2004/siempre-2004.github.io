import {escapeHTML as esc, formatYear} from './core.js';
import {DEFAULT_INDICATORS, indicatorSeries, splitSeries, formatMetricValue} from './indicators.js';

const labelValue = row => { const n=formatMetricValue(row.value,row.unit); return `${n.value} ${n.unit}`; };
const exact = (series,year) => series.find(row=>row.year===year) || null;

/** A missing endpoint or changed definition never produces a growth percentage. */
export function compareObservations(a,b) {
  if(!a || !b) return {comparable:false,reason:'有年份缺失，暂不计算变化'};
  if(!Number.isFinite(a.value) || !Number.isFinite(b.value) || a.value<0 || b.value<0) return {comparable:false,reason:'数值不可用'};
  const fields=['indicatorId','regionId','unit','sourceId','status','spatialScope','comparableSegment'];
  if(fields.some(key=>a[key]!==b[key])) return {comparable:false,reason:'来源或统计口径不同，不计算增减'};
  const absolute=b.value-a.value;
  return {comparable:true,absolute,percent:a.value===0 ? null : absolute/a.value*100,reason:a.value===0 ? '基期为零，百分比不适用' : null};
}

export function chartWindow(series,year,compareYear,mode='selected') {
  if(mode==='all') return series;
  if(mode==='modern') return series.filter(row=>row.year>=1961);
  if(compareYear!==null && compareYear!==undefined && compareYear!==year) {
    const lower=Math.min(year,compareYear), upper=Math.max(year,compareYear);
    return series.filter(row=>row.year>=lower && row.year<=upper);
  }
  if(year<1800) return series.filter(row=>row.year<1800);
  if(year<1961) return series.filter(row=>row.year>=1800 && row.year<1961);
  return series.filter(row=>row.year>=1961);
}

function pairHTML(series,year,compareYear) {
  if(compareYear===null || compareYear===undefined) return '<p class="change-invitation">开启年份对照，查看增减。</p>';
  const a=exact(series,year), b=exact(series,compareYear), comparison=compareObservations(a,b);
  const maximum=Math.max(a?.value || 0,b?.value || 0,1);
  const bars=[{row:a,year,key:'a'},{row:b,year:compareYear,key:'b'}].map(({row,year,key})=>`<div class="change-bar-row" data-pair-year="${year}"><span class="change-bar-year"><i class="year-key ${key}">${key.toUpperCase()}</i>${year}</span><div class="change-bar-track ${row?'':'missing-track'}">${row?`<span class="change-bar-fill ${key}" style="width:${100*row.value/maximum}%"></span>`:''}</div><span class="change-bar-value">${row?esc(labelValue(row)):'该年缺失'}</span></div>`).join('');
  let result;
  if(!comparison.comparable) result=`<span class="change-not-comparable">${esc(comparison.reason)}</span>`;
  else {
    const signed=number=>`${number>0?'+':number<0?'−':''}${Math.abs(number).toLocaleString('zh-CN',{maximumFractionDigits:1})}`;
    const delta=formatMetricValue(Math.abs(comparison.absolute),a.unit);
    result=`<strong class="change-percent" data-percent="${comparison.percent===null?'':comparison.percent}">${comparison.percent===null?'基期为零':`${signed(comparison.percent)}%`}</strong><span>${comparison.absolute>0?'增加':comparison.absolute<0?'减少':'持平'} ${esc(delta.value)} ${esc(delta.unit)}<small>${a.status==='reconstruction'?'同口径重建估计之差':'同来源、同口径记录之差'} · B 相对 A${comparison.reason ? ` · ${esc(comparison.reason)}` : ''}</small></span>`;
  }
  return `<div class="change-pair" aria-label="${year}与${compareYear}两期对照">${bars}<div class="change-delta" data-comparable="${comparison.comparable}">${result}</div></div>`;
}

export function chartDomain(series,year,compareYear,mode='selected') {
  const years=series.map(row=>row.year);
  if(mode==='selected') years.push(year,...(compareYear!==null ? [compareYear] : []));
  return {first:Math.min(...years),last:Math.max(...years)};
}

function chartHTML(series,metric,year,compareYear,mode) {
  if(!series.length) return '<div class="change-empty"><span aria-hidden="true">∅</span><strong>这一时段暂无资料</strong><p>缺失不代表零。可切换年份或查看全部年代。</p></div>';
  const width=400,height=190,pad={left:55,right:14,top:22,bottom:29};
  const {first,last}=chartDomain(series,year,compareYear,mode);
  const max=Math.max(...series.map(row=>row.value),1)*1.08;
  const x=y=>pad.left+(y-first)/Math.max(last-first,1)*(width-pad.left-pad.right);
  const y=v=>height-pad.bottom-v/max*(height-pad.top-pad.bottom);
  const scale=formatMetricValue(max,metric.unit);
  const divisor=max>=1e8?1e8:max>=1e4?1e4:1;
  const grids=[0,max/2,max].map(value=>`<line x1="${pad.left}" y1="${y(value)}" x2="${width-pad.right}" y2="${y(value)}" stroke="#dce0d4" stroke-dasharray="3 4"/><text x="${pad.left-9}" y="${y(value)+4}" text-anchor="end">${(value/divisor).toLocaleString('zh-CN',{maximumFractionDigits:1})}</text>`).join('');
  const segments=splitSeries(series);
  const paths=segments.filter(rows=>rows.length>1).map(rows=>`<path class="change-trend-line" d="${rows.map((row,i)=>`${i?'L':'M'}${x(row.year).toFixed(2)},${y(row.value).toFixed(2)}`).join(' ')}"/>`).join('');
  const markers=[{year,key:'a'},...(compareYear!==null?[{year:compareYear,key:'b'}]:[])].filter(item=>item.year>=first&&item.year<=last).map(item=>`<line class="year-line ${item.key}" x1="${x(item.year)}" x2="${x(item.year)}" y1="${pad.top}" y2="${height-pad.bottom}"/><text class="year-letter ${item.key}" x="${x(item.year)}" y="12" text-anchor="middle">${item.key.toUpperCase()}</text>`).join('');
  const points=series.map(row=>`<circle class="change-point ${row.year===year?'selected-a':row.year===compareYear?'selected-b':''}" cx="${x(row.year)}" cy="${y(row.value)}" r="${row.year===year||row.year===compareYear?5:3}" data-year="${row.year}"><title>${esc(formatYear(row.year))}：${esc(labelValue(row))} · ${row.status==='reconstruction'?'历史重建':'统计/估计'}</title></circle>`).join('');
  const middle=Math.round((first+last)/2);
  const labels=[first,...(last-first>=4?[middle]:[]),...(last===first?[]:[last])].map(value=>`<text x="${x(value)}" y="${height-7}" text-anchor="middle">${value}</text>`).join('');
  return `<svg class="change-chart" viewBox="0 0 ${width} ${height}" tabindex="0" role="group" aria-label="${esc(metric.label)}趋势，${first}年至${last}年，${series.length}条记录。左右键浏览，回车切换年份。" data-chart-metric="${esc(metric.id)}"><text x="2" y="12">${esc(scale.unit)}</text>${grids}${markers}${paths}${points}${labels}</svg><p class="change-chart-readout" aria-live="polite">点击数据点切换年份 · 横轴为实际年距</p>`;
}

export function renderChangeOverview(container,props) {
  if(!container) return;
  const {data,regionId,year,compareYear=null,onYearSelect}=props;
  const mode=container.dataset.window || 'selected';
  const metrics=data?.indicators || DEFAULT_INDICATORS;
  const region=data?.regions?.find(item=>item.id===regionId)?.label || '';
  container.innerHTML=`<div class="change-overview-top"><div><span class="eyebrow">TRENDS</span><h3>变化趋势</h3><p>${esc(region)} · <i class="year-key a">A</i> ${year}${compareYear!==null?` <span aria-hidden="true">→</span> <i class="year-key b">B</i> ${compareYear}`:''}</p></div><label>趋势范围<select class="change-window" aria-label="变化图表时间范围"><option value="selected">当前时段</option><option value="modern">1961 年以后</option><option value="all">全部资料</option></select></label></div><div class="change-chart-grid">${metrics.map(metric=>{
    const all=indicatorSeries(data?.observations || [],metric.id,regionId);
    const series=chartWindow(all,year,compareYear,mode);
    const sourceCount=new Set(series.map(row=>row.sourceId)).size;
    const sourceIds=new Set([...series,...all.filter(row=>row.year===year||row.year===compareYear)].map(row=>row.sourceId));
    const sources=(data?.sources || []).filter(source=>sourceIds.has(source.id));
    const sourceHTML=sources.length?`<details class="change-sources"><summary>来源与统计口径</summary><p>${esc(metric.description || '')}</p>${sources.map(source=>{let url='#';try{const parsed=new URL(source.url);if(parsed.protocol==='https:')url=parsed.href;}catch{}return `<p><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(source.title)}</a><br>${esc(source.description || '')}</p>`;}).join('')}</details>`:'';
    return `<article class="change-chart-card" data-change-metric="${esc(metric.id)}"><header><h4>${esc(metric.label)}</h4><span>${series.length} 条记录${sourceCount>1?' · 多来源':''}</span></header>${chartHTML(series,metric,year,compareYear,mode)}${pairHTML(all,year,compareYear)}${sourceHTML}</article>`;
  }).join('')}</div><p class="change-footnote">三个图各用自己的单位和刻度。断线代表资料空缺或口径变化；两期条形从零起算，斜纹代表缺失。图像与趋势不能单独证明因果。</p>`;
  const select=container.querySelector('.change-window'); select.value=mode;
  select.addEventListener('change',()=>{container.dataset.window=select.value;renderChangeOverview(container,props);container.querySelector('.change-window')?.focus({preventScroll:true});});
  for(const card of container.querySelectorAll('.change-chart-card')) {
    const metric=metrics.find(item=>item.id===card.dataset.changeMetric);
    const rows=chartWindow(indicatorSeries(data?.observations || [],metric.id,regionId),year,compareYear,mode);
    const svg=card.querySelector('svg'); if(!svg) continue;
    let cursor=rows.reduce((best,row,index)=>Math.abs(row.year-year)<Math.abs(rows[best].year-year)?index:best,0);
    const readout=card.querySelector('.change-chart-readout');
    const show=row=>{readout.textContent=`${formatYear(row.year)} · ${labelValue(row)} · ${row.status==='reconstruction'?'历史重建':'统计/估计'}`;};
    const open=row=>{onYearSelect?.(row.year,metric.id);container.querySelector(`[data-chart-metric="${metric.id}"]`)?.focus({preventScroll:true});};
    for(const point of card.querySelectorAll('.change-point')) {
      const row=rows.find(item=>item.year===Number(point.dataset.year));
      point.addEventListener('pointerenter',()=>show(row));
      point.addEventListener('click',()=>open(row));
    }
    svg.addEventListener('focus',()=>show(rows[cursor]));
    svg.addEventListener('keydown',event=>{
      if(['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) {
        event.preventDefault();cursor=event.key==='Home'?0:event.key==='End'?rows.length-1:Math.max(0,Math.min(rows.length-1,cursor+(event.key==='ArrowRight'?1:-1)));show(rows[cursor]);
        svg.querySelectorAll('.keyboard-point').forEach(point=>point.classList.remove('keyboard-point'));
        svg.querySelector(`[data-year="${rows[cursor].year}"]`)?.classList.add('keyboard-point');
      } else if(event.key==='Enter'||event.key===' ') {event.preventDefault();open(rows[cursor]);}
    });
  }
}
