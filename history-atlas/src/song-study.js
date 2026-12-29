const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const fmt=(value,digits=1)=>Number(value).toLocaleString('zh-CN',{maximumFractionDigits:digits});

export function songMetrics(record) {
  if(!record || !Number.isFinite(record.populationWan) || record.populationWan<=0 || !Number.isFinite(record.croplandMillionModernMu) || record.croplandMillionModernMu<0) return null;
  return {populationWan:record.populationWan,croplandYiMu:record.croplandMillionModernMu/100,muPerPerson:record.croplandMillionModernMu*100/record.populationWan};
}

function bars(records,key,selectedYear,label,unit,digits) {
  const maximum=Math.max(...records.map(row=>songMetrics(row)[key]),1);
  return `<div class="song-bars" role="img" aria-label="${esc(label)}，单位${esc(unit)}；${records.map(row=>`${row.year}年${fmt(songMetrics(row)[key],digits)}`).join('；')}。纵轴从零起算。">${records.map(row=>{
    const value=songMetrics(row)[key];
    return `<div class="song-bar-column ${row.year===selectedYear?'is-selected':''}"><span class="song-bar-number">${fmt(value,digits)}</span><div class="song-bar-track"><span style="height:${100*value/maximum}%"></span></div><span class="song-bar-year">${row.year}</span></div>`;
  }).join('')}</div>`;
}

export function renderSongStudy(container,caseStudy,sources=[]) {
  if(!container) return;
  const records=(caseStudy?.records||[]).filter(row=>Number.isInteger(row.year)&&songMetrics(row)).sort((a,b)=>a.year-b.year);
  if(!records.length) {container.innerHTML='<p class="song-unavailable">北宋案例资料暂不可用，缺失不代表零。</p>';return;}
  const selectedYear=Number(container.dataset.songYear)||records.at(-1).year;
  const selected=records.find(row=>row.year===selectedYear)||records.at(-1);
  const metrics=songMetrics(selected);
  const first=records[0],firstMetrics=songMetrics(first);
  const source=sources.find(item=>item.id===caseStudy.sourceId);
  let sourceUrl='';try{const url=new URL(source?.url);if(url.protocol==='https:')sourceUrl=url.href;}catch{}
  const percent=key=>{const value=(metrics[key]/firstMetrics[key]-1)*100;return `${value>0?'+':''}${fmt(value)}%`;};
  container.innerHTML=`<section class="song-study" aria-labelledby="song-study-title"><div class="song-study-heading"><div><span class="eyebrow">NORTHERN SONG</span><h3 id="song-study-title">北宋的人口与耕地</h3><p>四个年份 · 论文重建估计</p></div><span class="song-study-badge">${records[0].year}—${records.at(-1).year}</span></div><p class="song-scope">${esc(caseStudy.scopeNote)}</p><div class="song-year-picker" role="group" aria-label="选择北宋案例年份">${records.map(row=>`<button type="button" data-song-year="${row.year}" aria-pressed="${row.year===selected.year}">${row.year}<span>年</span></button>`).join('')}</div><div class="song-metric-grid"><article class="song-metric population"><header><h4>人口</h4><span>万人</span></header><p class="song-selected-value">${fmt(metrics.populationWan)}<small>万人 · ${selected.year}</small></p>${bars(records,'populationWan',selected.year,'人口','万人',1)}<p class="song-delta">相对 ${first.year} 年 <strong>${percent('populationWan')}</strong></p></article><article class="song-metric cropland"><header><h4>耕地</h4><span>亿今亩</span></header><p class="song-selected-value">${fmt(metrics.croplandYiMu,4)}<small>亿今亩 · ${selected.year}</small></p>${bars(records,'croplandYiMu',selected.year,'耕地','亿今亩',2)}<p class="song-delta">相对 ${first.year} 年 <strong>${percent('croplandYiMu')}</strong></p></article><article class="song-per-capita"><span class="eyebrow">耕地 ÷ 人口</span><h4>人均耕地</h4><p class="song-per-capita-value">${fmt(metrics.muPerPerson)}<small>今亩 / 人</small></p><p>${first.year} 年约 ${fmt(firstMetrics.muPerPerson)} 今亩 / 人。这里是总量相除，不代表实际土地分配。</p><div class="song-grain-missing"><strong>粮食产量：暂无数据</strong><span>面积不等于收成，不据亩数推算产量。</span></div></article></div><p class="song-chart-note">四列为论文中的四个年份，未补算中间值。两图各用自己的单位和刻度，条形从零起算。切换这里的年份不会改变地图。</p><details class="song-method"><summary>来源、单位与估算方法</summary><p>${esc(caseStudy.methodNote)}</p><p>人均耕地 = 耕地面积 ÷ 人口。图中四列等宽，不表示年份等距。论文的百万今亩除以 100，显示为亿今亩；“今亩”是现代面积单位，不等于宋亩。变化率仅比较同一论文、同一口径的估计值。</p><p>本案例与全球指标的“China”地区口径不同，两组数据不能拼成连续序列，也不能按地图色块分摊。</p>${source?`<p class="song-source">${esc(Array.isArray(source.authors)?source.authors.join('、'):source.authors)} · ${esc(source.year)}<br>${sourceUrl?`<a href="${esc(sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(source.title)}</a>`:esc(source.title)}<br>${esc(source.access==='full'?'公开全文已核读':source.access==='abstract'?'已核读公开摘要':'公开资料')}</p>`:''}</details></section>`;
  container.querySelectorAll('[data-song-year]').forEach(button=>button.addEventListener('click',()=>{
    container.dataset.songYear=button.dataset.songYear;
    renderSongStudy(container,caseStudy,sources);
    container.querySelector(`[data-song-year="${container.dataset.songYear}"]`)?.focus({preventScroll:true});
  }));
}
