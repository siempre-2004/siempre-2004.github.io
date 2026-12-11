'use strict';
(() => {
const $=id=>document.getElementById(id), query=new URLSearchParams(location.search);
let lang=query.get('lang')==='en'?'en':'zh', region='china', selected=null, target=null;
const en={
 back:'← Back to portfolio',issue:'PERSONAL JOURNAL · VOL. 01',title:'Places I’ve been',deck:'I’m Zhehan. When I’m not making games, I like to go places. This is a map of where I’ve been, alongside the instruments and sports I’ve picked up along the way.',jump:'Open the atlas ↓',signed:'Zhehan Hu',mapTitle:'My travel atlas',china:'China',world:'World',schematic:'Schematic map · no administrative boundaries',list:'Browse places',pin:'Pin a new place',pinHelp:'Click the map for coordinates, or enter them below. These pins stay in this browser. Export them if you want to add them to the public map later.',place:'Place name',lon:'Longitude',lat:'Latitude',add:'Save on this device',export:'Export pins',hobbyTitle:'Off the map',hobbyLead:'Some of these go back to childhood, and some I picked up later. I never felt much need to choose just one.',music:'Keys, drums and hulusi',musicText:'I learned piano, drums and hulusi, a Chinese free-reed instrument. I also write music for games I help make.',sport:'Courts, ice and climbing walls',sportText:'I’ve played badminton, tried taekwondo, ice skating and swimming, and I like climbing.',games:'Making games out of curiosity',gamesText:'I studied game design and programming in Visby, Sweden. I like building places you can step into, then seeing what people notice first.',top:'Back to top ↑'
};
const regions=[
 ['北京','Beijing',116.4,40.2],['天津','Tianjin',117.6,39.1],['河北','Hebei',115.5,38.2],['山西','Shanxi',112.3,37.6],['内蒙古','Inner Mongolia',111,43.3],['辽宁','Liaoning',123,41.2],['吉林','Jilin',126.6,43.75,0],['黑龙江','Heilongjiang',128,47.5],['上海','Shanghai',121.5,31.2],['江苏','Jiangsu',119.4,33.4],['浙江','Zhejiang',120.2,29.3],['安徽','Anhui',117.3,31.4],['福建','Fujian',118.1,26.3],['江西','Jiangxi',115.6,27.6],['山东','Shandong',118.3,36.5],['河南','Henan',113.7,34.2],['湖北','Hubei',112.4,31],['湖南','Hunan',111.7,27.6],['广东','Guangdong',113.4,23.4],['广西','Guangxi',108.7,23.6],['海南','Hainan',109.7,19.2],['重庆','Chongqing',107.9,30],['四川','Sichuan',103.6,30.6],['贵州','Guizhou',106.7,26.6],['云南','Yunnan',101.4,25],['西藏','Tibet',88.8,31.4,0],['陕西','Shaanxi',108.9,34.9],['甘肃','Gansu',102.3,37.9],['青海','Qinghai',96.6,35.6],['宁夏','Ningxia',106.1,36.8,0],['新疆','Xinjiang',85.9,42.2]
].map(([zh,en,lon,lat,done=1],i)=>({id:'cn-'+i,zh,en,lon,lat,done,regional:true}));
const world=[
 {id:'visby',zh:'瑞典 · 维斯比',en:'Visby, Sweden',lon:18.29,lat:57.64,done:1,note:['在哥特兰岛上的维斯比读大学，学的是游戏设计与编程。','I studied game design and programming in Visby, on the island of Gotland.']},
 {id:'france',zh:'法国',en:'France',lon:2.3,lat:46.6,done:1,note:['在法国接触过计算机视觉和机器学习课程。这里先按国家记录。','I took classes in computer vision and machine learning in France. This entry marks the country, not a particular city.']}
];
const storeKey='zh-field-notes-local-pins-v1';
const valid=v=>v&&typeof v.id==='string'&&typeof v.zh==='string'&&v.zh.length>0&&v.zh.length<=60&&Number.isFinite(v.lon)&&Math.abs(v.lon)<=180&&Number.isFinite(v.lat)&&Math.abs(v.lat)<=90;
let local=[];
try{const v=JSON.parse(localStorage.getItem(storeKey)||'[]');if(Array.isArray(v)) local=v.filter(valid).slice(0,100).map(({id,zh,lon,lat})=>({id,zh,en:zh,lon,lat,done:1,custom:true}));}catch{}
const bi=(a,b)=>lang==='zh'?a:b, n=p=>p[lang], form=$('pinForm'), svg=$('map');
const zh=Object.fromEntries([...document.querySelectorAll('[data-t]')].map(e=>[e.dataset.t,e.textContent]));
const ns='http://www.w3.org/2000/svg';
const S=(tag,attrs={})=>{const el=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));return el};
const H=(tag,cls,value)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(value)el.textContent=value;return el};
const view=()=>region==='china'?{w:71,e:137,s:15,n:55,x:109,y:46,width:622,height:352}:{w:-180,e:180,s:-90,n:90,x:27,y:49,width:786,height:346};
const isShown=(p,v)=>p.lon>=v.w&&p.lon<=v.e&&p.lat>=v.s&&p.lat<=v.n;
const points=()=>{const v=view();return [...(region==='china'?regions:world),...local].filter(p=>isShown(p,v));};
function projection(v,lon,lat){return [v.x+(lon-v.w)*v.width/(v.e-v.w),v.y+(v.n-lat)*v.height/(v.n-v.s)];}
function ring(points,v){return points.map(([x,y],i)=>{const p=projection(v,x,y).map(n=>n.toFixed(1));return (i?'L':'M')+p.join(',');}).join('')+'Z';}
function draw(){
 const v=view(), layer=S('g',{'clip-path':'url(#land-frame)'}), def=S('defs'), crop=S('clipPath',{id:'land-frame'});crop.append(S('rect',{x:v.x,y:v.y,width:v.width,height:v.height}));def.append(crop);svg.replaceChildren(def,layer);
 const grid=region==='china'?10:30;
 for(let lon=Math.ceil(v.w/grid)*grid;lon<=v.e;lon+=grid){const [x]=projection(v,lon,0);layer.append(S('path',{d:'M'+x+','+v.y+'v'+v.height,class:'graticule'}));}
 for(let lat=Math.ceil(v.s/grid)*grid;lat<=v.n;lat+=grid){const [,y]=projection(v,0,lat);layer.append(S('path',{d:'M'+v.x+','+y+'h'+v.width,class:'graticule'}));}
 const lands=window.landRings.filter(({bounds:[x,y,x1,y1]})=>x1>=v.w&&x<=v.e&&y1>=v.s&&y<=v.n);
 layer.append(S('path',{d:lands.map(p=>p.rings.map(r=>ring(r,v)).join('')).join(''),class:'land','fill-rule':'nonzero'}));
 for(const p of points()){
  const [x,y]=projection(v,p.lon,p.lat), g=S('g',{class:'pin'+(!p.done?' unvisited':p.custom?' custom':''),transform:'translate('+x+','+y+')','data-pin':p.id,'data-active':p.id===selected?'true':'false','aria-hidden':'true'});
  const label=S('title');label.textContent=n(p);g.append(label,S('circle',{r:11,class:'hit'}),S('circle',{r:8.7,class:'halo'}),S('circle',{r:p.custom?5.8:4.8,class:'point'}));svg.append(g);
 }
 if(target&&isShown(target,v)){
  const [x,y]=projection(v,target.lon,target.lat);svg.append(S('path',{d:'M'+(x-7)+','+y+'h14m-7,-7v14',class:'draft-cross'}));
 }
}
function detail(){
 const p=points().find(x=>x.id===selected);
 const entry=$('selection');
 if(!p){
  entry.replaceChildren(H('p','entry-kicker',region==='china'?bi('中国大陆 · 足迹','MAINLAND CHINA'):bi('世界 · 足迹','WORLD / FOOTPRINTS')),H('h3','entry-name',region==='china'?bi('走过的 28 个省级地区','28 regions visited'):bi('走得比地图画得远','More places than pins')),H('p','entry-text',region==='china'?bi('还有三个地方没去过：宁夏、西藏、吉林。点一下圆点，或按名称打开。','Three places I haven’t been: Ningxia, Tibet and Jilin. Pick a dot or browse by name.'):bi('这些年去过的地方不止图上的点。先记有明确地点的，其他的慢慢补。','These pins are just a start. I’ll fill in the rest as I sort out the place names.')));
 }else{
  const type=p.custom?bi('本机记录','LOCAL PIN'):p.done?bi('去过','VISITED'):bi('还没去过','NOT YET VISITED');
  const note=p.note?bi(...p.note):p.custom?bi('只有这个浏览器能看到这个点。','Only this browser can see this pin.'):p.regional?bi('按省级地区记录，圆点不代表去过图上对应的城市。','Logged by region. The dot does not imply a visit to a specific city.'):'';
  entry.replaceChildren(H('p','entry-kicker',type),H('h3','entry-name',n(p)),H('p','entry-text',note));
 }
 for(const el of svg.querySelectorAll('[data-pin]'))el.dataset.active=String(el.dataset.pin===selected);
 for(const el of $('places').querySelectorAll('button'))el.setAttribute('aria-current',String(el.dataset.pin===selected));
}
function panel(){
 $('chinaBtn').setAttribute('aria-pressed',String(region==='china'));$('worldBtn').setAttribute('aria-pressed',String(region==='world'));
 $('figureNumber').textContent=region==='china'?bi('图一','FIG. 01'):bi('图二','FIG. 02');
 $('mapMode').textContent=region==='china'?bi('中国足迹','MAINLAND CHINA'):bi('世界足迹','WORLD');
 $('mapNote').textContent=region==='china'?bi('国内按中国大陆省级地区记录。港澳台及具体城市暂未单列。','Mainland China is logged by province-level region. Hong Kong, Macao, Taiwan and individual cities are not listed separately yet.'):bi('国外目前只标已明确的地点。没有标记不代表没去过。','Only named places are shown. An unmarked place does not mean I haven’t been there.');
 const legend=$('legend');legend.replaceChildren(H('i'),document.createTextNode(bi('去过','Visited')));
 if(region==='china')legend.append(H('i','off'),document.createTextNode(bi('还没去','Not yet')));
 if(local.length)legend.append(H('i','draft-dot'),document.createTextNode(bi('本机','Local')));
 $('places').replaceChildren(...points().map(p=>{const b=H('button','',n(p));b.type='button';b.dataset.pin=p.id;b.addEventListener('click',()=>{selected=p.id;detail()});return b;}));
 draw();detail();paintLocal();
}
function persist(){try{localStorage.setItem(storeKey,JSON.stringify(local));return true}catch{return false}}
function paintLocal(){
 $('exportPins').disabled=!local.length;
 $('pinList').replaceChildren(...local.map(p=>{
  const li=H('li','',p.zh+' · '+p.lon.toFixed(2)+', '+p.lat.toFixed(2)), b=H('button','',bi('移除','Remove'));
  b.type='button';b.setAttribute('aria-label',bi('移除 ','Remove ')+p.zh);b.addEventListener('click',()=>{local=local.filter(x=>x.id!==p.id);if(selected===p.id)selected=null;const ok=persist();panel();$('pinStatus').textContent=ok?bi('已移除本机标记。','Local pin removed.'):bi('本次已移除，浏览器未保存更改。','Removed for this session, but the browser could not save the change.');});li.append(b);return li;
 }));
}
function setLanguage(){
 document.documentElement.lang=bi('zh-CN','en');
 document.title=bi('走过的地方 · 胡哲瀚','Places I’ve been · Zhehan Hu');
 document.querySelectorAll('[data-t]').forEach(e=>e.textContent=bi(zh[e.dataset.t],en[e.dataset.t]));
 $('language').textContent=bi('English','中文');$('language').lang=bi('en','zh-CN');
 $('regions').setAttribute('aria-label',bi('地图范围','Map views'));svg.setAttribute('aria-label',bi('足迹地图，也可用旁边的地点列表','Travel map with a browsable list of places'));
 $('selection').closest('aside').querySelector('details').setAttribute('aria-label',bi('地点索引','Place index'));
 document.querySelector('.postcard img').alt=bi('胡哲瀚','Zhehan Hu');
 $('pinStatus').textContent='';panel();
}
for(const r of ['china','world'])$(r+'Btn').addEventListener('click',()=>{if(r===region)return;region=r;selected=null;panel()});
$('language').addEventListener('click',()=>{
 lang=bi('en','zh');const url=new URL(location.href);url.searchParams.set('lang',lang);history.replaceState(null,'',url);setLanguage();
});
$('draft').addEventListener('toggle',()=>{svg.parentElement.classList.toggle('drawing',$('draft').open);});
svg.addEventListener('click',e=>{
 const pin=e.target.closest('[data-pin]');
 if(pin){selected=pin.getAttribute('data-pin');detail();return;}
 if(!$('draft').open)return;
 const matrix=svg.getScreenCTM();if(!matrix)return;
 const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse()),v=view();
 if(p.x<v.x||p.x>v.x+v.width||p.y<v.y||p.y>v.y+v.height)return;
 target={lon:+(v.w+(p.x-v.x)*(v.e-v.w)/v.width).toFixed(4),lat:+(v.n-(p.y-v.y)*(v.n-v.s)/v.height).toFixed(4)};
 form.elements.lon.value=target.lon;form.elements.lat.value=target.lat;draw();
 $('pinStatus').textContent=bi('已取坐标。填个名字就可以保存。','Coordinates selected. Name the place to save it.');
});
form.addEventListener('submit',e=>{
 e.preventDefault();const zh=form.elements.place.value.trim(),lon=form.elements.lon.valueAsNumber,lat=form.elements.lat.valueAsNumber;
 if(!zh){$('pinStatus').textContent=bi('请填一个地点名称。','Enter a place name.');return;}
 if(local.length>=100){$('pinStatus').textContent=bi('本机最多保存 100 个点，请先导出并移除旧记录。','This browser keeps up to 100 pins. Export and remove some first.');return;}
 const p={id:'local-'+Date.now()+'-'+Math.random().toString(36).slice(2,8),zh,en:zh,lon,lat,done:1,custom:true};if(!valid(p))return;
 if(!isShown(p,view()))region='world';
 local.push(p);target=null;selected=p.id;const ok=persist();form.reset();panel();
 $('pinStatus').textContent=ok?bi('已保存到本机。没有公开。','Saved in this browser. Not published.'):bi('仅本次可见，浏览器拒绝了保存。请导出备份。','Visible for this session only. Export a copy because browser storage is unavailable.');
});
$('exportPins').addEventListener('click',()=>{
 const blob=new Blob([JSON.stringify(local.map(({zh,lon,lat})=>({name:zh,longitude:lon,latitude:lat})),null,2)],{type:'application/json'});
 const a=H('a'),url=URL.createObjectURL(blob);a.href=url;a.download='zhehan-travel-pins.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
});
setLanguage();
})();
