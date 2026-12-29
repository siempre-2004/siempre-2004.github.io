import {formatYear} from './core.js';
const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const fmt=(value,digits=2)=>Number(value).toLocaleString('zh-CN',{maximumFractionDigits:digits});
const isValue=value=>typeof value==='number'&&Number.isFinite(value)&&value>=0;
const sourceURL=value=>{try{const url=new URL(value);return url.protocol==='https:'?url.href:'#';}catch{return '#';}};

export function studySeries(study,regionId,metricId) {
  if(!study?.regions?.some(region=>region.id===regionId)||!study?.metrics?.some(metric=>metric.id===metricId))return [];
  return study.years.map(year=>{
    const row=study.observations.find(item=>item.regionId===regionId&&item.year===year);
    const value=row?.values?.[metricId];
    return {year,value:isValue(value)?value:null,note:row?.note||''};
  });
}
export function displayStudyValue(value,metric) {
  return isValue(value)&&Number.isFinite(metric?.divisor)&&metric.divisor>0?value/metric.divisor:null;
}
export function studyChange(study,regionId,metricId,firstYear,lastYear) {
  if(!study?.regions?.find(region=>region.id===regionId)?.canCompare)return null;
  const rows=studySeries(study,regionId,metricId);
  const first=rows.find(row=>row.year===firstYear)?.value;
  const last=rows.find(row=>row.year===lastYear)?.value;
  if(!isValue(first)||!isValue(last)||first===0)return null;
  return (last/first-1)*100;
}

function metricPanel(study,region,metric,selectedYear,baselineYear) {
  const rows=studySeries(study,region.id,metric.id), valid=rows.filter(row=>isValue(row.value));
  const maximum=Math.max(...valid.map(row=>row.value),1);
  const selected=rows.find(row=>row.year===selectedYear),value=displayStudyValue(selected?.value,metric);
  const change=studyChange(study,region.id,metric.id,baselineYear,selectedYear);
  return `<article class="cs-metric" style="--cs-series:${esc(metric.color||'#c6b48c')}"><header><h4>${esc(metric.title)}</h4><span>${esc(metric.kind)}</span></header><div class="cs-value">${value===null?'缺失':fmt(value,metric.digits)}<small>${value===null?'不按零处理':esc(metric.unit)} · ${selectedYear}</small></div><div class="cs-bars" role="group" aria-label="${esc(metric.title)}，单位${esc(metric.unit)}；条形从零开始">${rows.map(row=>{
    const amount=displayStudyValue(row.value,metric);
    return `<button type="button" class="cs-bar ${row.year===selectedYear?'is-selected':''} ${amount===null?'is-missing':''}" data-cs-year="${row.year}" aria-pressed="${row.year===selectedYear}" aria-label="${row.year}年，${esc(metric.title)}${amount===null?'缺失':fmt(amount,metric.digits)+metric.unit}；选择该年"><span class="cs-bar-year">${row.year}</span><span class="cs-bar-track"><span style="width:${amount===null?0:Math.max(0,100*row.value/maximum)}%"></span></span><strong>${amount===null?'缺失':fmt(amount,metric.digits)}</strong></button>`;
  }).join('')}</div><p class="cs-delta">${change===null?esc(region.canCompare?'所选两期缺少可比值，未计算增减。':'统计覆盖或方法存在差异，不计算真实增长率。'):`${baselineYear} 至 ${selectedYear}<strong>${change>0?'+':''}${fmt(change,1)}%</strong><span>仅为本研究数值的两期变化</span>`}</p>${metric.missingNote?`<p class="cs-missing">${esc(metric.missingNote)}</p>`:''}</article>`;
}

export function renderChinaStudies(container,data,{selectedYear=null,onSelectYear}={}) {
  if(!container)return;
  if(!Array.isArray(data?.studies)||!data.studies.length){container.innerHTML='<p>研究资料暂未载入。</p>';return;}
  const study=data.studies.find(item=>item.id===container.dataset.csStudy)||data.studies[0];
  const region=study.regions.find(item=>item.id===container.dataset.csRegion)||study.regions[0];
  const changedMapYear=container.dataset.csMapYear!==String(selectedYear);
  let localYear=Number(container.dataset.csYear);
  if(changedMapYear&&study.years.includes(selectedYear))localYear=selectedYear;
  if(!study.years.includes(localYear))localYear=study.years.at(-1);
  let baselineYear=Number(container.dataset.csBaseline);
  if(!study.years.includes(baselineYear))baselineYear=study.years[0];
  Object.assign(container.dataset,{csStudy:study.id,csRegion:region.id,csYear:String(localYear),csBaseline:String(baselineYear),csMapYear:String(selectedYear)});
  const source=data.sources.find(item=>item.id===study.sourceId);
  const selectedRow=study.observations.find(row=>row.regionId===region.id&&row.year===localYear);
  const missingMapYear=Number.isInteger(selectedYear)&&!study.years.includes(selectedYear);
  const yearOptions=value=>study.years.map(year=>`<option value="${year}" ${year===value?'selected':''}>${year} 年</option>`).join('');
  container.innerHTML=`<section class="china-studies" aria-labelledby="china-studies-title"><div class="cs-heading"><div><span class="eyebrow">LAND & PEOPLE</span><h3 id="china-studies-title">把数字放回它的年代</h3></div><span class="cs-count">${data.studies.length} 项研究</span></div><p class="cs-lead">人口与田亩怎样记下，往往比一个总数更重要。各项研究分别看，不拼成同一条曲线。</p><div class="cs-study-tabs" role="group" aria-label="选择人口与耕地研究">${data.studies.map(item=>`<button type="button" data-cs-study="${esc(item.id)}" aria-pressed="${item.id===study.id}">${esc(item.title)}</button>`).join('')}</div><div class="cs-study-intro"><span class="cs-kicker">${esc(study.kicker)}</span><h4>${esc(study.title)}</h4><p>${esc(study.summary)}</p></div><div class="cs-controls"><label>研究地区<select data-cs-region aria-label="研究地区">${study.regions.map(item=>`<option value="${esc(item.id)}" ${item.id===region.id?'selected':''}>${esc(item.label)}</option>`).join('')}</select></label><label>起点<select data-cs-baseline aria-label="研究对照起点">${yearOptions(baselineYear)}</select></label><label>查看年份<select data-cs-selected aria-label="研究查看年份">${yearOptions(localYear)}</select></label></div><p class="cs-scope">${esc(study.scopeNote)} ${esc(region.scopeNote)}</p>${missingMapYear?`<p class="cs-year-note">地图当前为 ${esc(formatYear(selectedYear))}；本研究没有该年数值。下方展示 ${localYear} 年，不用邻近值冒充。</p>`:`<p class="cs-year-note">研究选年：${localYear}。点条形或“地图看这一年”，同步到该年；没有疆域资料时会显示空缺。</p>`}<div class="cs-metrics ${study.metrics.length>1?'has-pair':''}">${study.metrics.map(metric=>metricPanel(study,region,metric,localYear,baselineYear)).join('')}</div><div class="cs-map-action"><button type="button" data-cs-map>地图看 ${localYear} 年</button><span>${esc(selectedRow?.note||'只展示资料实际给出的年份；条形间距不代表年距。')}</span></div><div class="cs-missing-block">${study.missingIndicators.map(note=>`<p>${esc(note)}</p>`).join('')}</div><details class="cs-method"><summary>数据从哪里来，怎样算出</summary><p>${esc(study.methodNote)}</p><p>${esc(study.unitNote)}</p><p>不同研究不互相补缺；面积不直接推算粮食产量。两期变化由展示数值计算，受原文取整与重建误差影响。</p>${source?`<p><strong>${esc(source.authors.join('、'))} · ${source.year}</strong><br><a href="${esc(sourceURL(source.url))}" target="_blank" rel="noopener noreferrer">${esc(source.title)}</a><br>${esc(source.publication)}<br>定位：${esc(study.sourceLocator)}</p><p>${esc(source.accessNote)}</p>`:''}</details></section>`;
  const rerender=focus=>{renderChinaStudies(container,data,{selectedYear,onSelectYear});if(focus)container.querySelector(focus)?.focus({preventScroll:true});};
  const chooseYear=year=>{container.dataset.csYear=String(year);rerender(`[data-cs-year="${year}"]`);onSelectYear?.(year,{revealMap:false});};
  container.querySelectorAll('[data-cs-study]').forEach(button=>button.addEventListener('click',()=>{container.dataset.csStudy=button.dataset.csStudy;delete container.dataset.csRegion;delete container.dataset.csYear;delete container.dataset.csBaseline;delete container.dataset.csMapYear;rerender(`[data-cs-study="${button.dataset.csStudy}"]`);}));
  container.querySelector('[data-cs-region]').addEventListener('change',event=>{container.dataset.csRegion=event.target.value;rerender('[data-cs-region]');});
  container.querySelector('[data-cs-baseline]').addEventListener('change',event=>{container.dataset.csBaseline=event.target.value;rerender('[data-cs-baseline]');});
  container.querySelector('[data-cs-selected]').addEventListener('change',event=>chooseYear(Number(event.target.value)));
  container.querySelectorAll('[data-cs-year]').forEach(button=>button.addEventListener('click',()=>chooseYear(Number(button.dataset.csYear))));
  container.querySelector('[data-cs-map]').addEventListener('click',()=>onSelectYear?.(localYear,{revealMap:true}));
}
