'use strict';
(() => {
const $=id=>document.getElementById(id);
let lang=document.documentElement.lang.startsWith('zh')?'zh':'en', region='world', selected=null, target=null;
const en={
 back:'← Back to portfolio',issue:'PERSONAL JOURNAL · VOL. 01',title:'Places I’ve been',deck:'I’m Zhehan. When I’m not making games, I like to go places. This is a map of where I’ve been, alongside the instruments and sports I’ve picked up along the way.',jump:'Open the atlas ↓',globalLog:'TRAVEL ENTRIES ABROAD',mainlandLog:'MAINLAND REGIONS VISITED',resetGlobe:'Reset',mapTitle:'My travel atlas',china:'China',world:'World',schematic:'Schematic map · no administrative boundaries',list:'Browse places',pin:'Pin a new place',pinHelp:'Click the map for coordinates, or enter them below. These pins stay in this browser. Export them if you want to add them to the public map later.',place:'Place name',lon:'Longitude',lat:'Latitude',add:'Save on this device',export:'Export pins',hobbyTitle:'Off the map',hobbyLead:'Some of these go back to childhood, and some I picked up later. I never felt much need to choose just one.',music:'Keys, drums and hulusi',musicText:'I learned piano, drums and hulusi, a Chinese free-reed instrument. I also write music for games I help make.',sport:'Courts, ice and climbing walls',sportText:'I’ve played badminton, tried taekwondo, ice skating and swimming, and I like climbing.',games:'Making games out of curiosity',gamesText:'I studied game design and programming in Visby, Sweden. I like building places you can step into, then seeing what people notice first.',top:'Back to top ↑'
};
const regions=[
 ['北京','Beijing',116.4,40.2],['天津','Tianjin',117.6,39.1],['河北','Hebei',115.5,38.2],['山西','Shanxi',112.3,37.6],['内蒙古','Inner Mongolia',111,43.3],['辽宁','Liaoning',123,41.2],['吉林','Jilin',126.6,43.75,0],['黑龙江','Heilongjiang',128,47.5],['上海','Shanghai',121.5,31.2],['江苏','Jiangsu',119.4,33.4],['浙江','Zhejiang',120.2,29.3],['安徽','Anhui',117.3,31.4],['福建','Fujian',118.1,26.3],['江西','Jiangxi',115.6,27.6],['山东','Shandong',118.3,36.5],['河南','Henan',113.7,34.2],['湖北','Hubei',112.4,31],['湖南','Hunan',111.7,27.6],['广东','Guangdong',113.4,23.4],['广西','Guangxi',108.7,23.6],['海南','Hainan',109.7,19.2],['重庆','Chongqing',107.9,30],['四川','Sichuan',103.6,30.6],['贵州','Guizhou',106.7,26.6],['云南','Yunnan',101.4,25],['西藏','Tibet',88.8,31.4,0],['陕西','Shaanxi',108.9,34.9],['甘肃','Gansu',102.3,37.9],['青海','Qinghai',96.6,35.6],['宁夏','Ningxia',106.1,36.8,0],['新疆','Xinjiang',85.9,42.2]
].map(([zh,en,lon,lat,done=1],i)=>({id:'cn-'+i,zh,en,lon,lat,done,regional:true}));
const world=[
 ['sydney','悉尼','Sydney',151.209,-33.869,'oceania'],
 ['detroit','底特律','Detroit',-83.046,42.331,'america'],
 ['washington','华盛顿特区','Washington, D.C.',-77.037,38.907,'america'],
 ['ann-arbor','安娜堡','Ann Arbor',-83.743,42.281,'america'],
 ['visby','维斯比','Visby',18.294,57.635,'europe','在哥特兰岛上的维斯比读大学，学的是游戏设计与编程。','I studied game design and programming in Visby, on Gotland.'],
 ['stockholm','斯德哥尔摩','Stockholm',18.069,59.329,'europe'],
 ['bilbao','毕尔巴鄂','Bilbao',-2.935,43.263,'europe'],
 ['barcelona','巴塞罗那','Barcelona',2.173,41.385,'europe'],
 ['madrid','马德里','Madrid',-3.704,40.417,'europe'],
 ['florence','佛罗伦萨','Florence',11.255,43.770,'europe'],
 ['rome','罗马','Rome',12.496,41.903,'europe'],
 ['milan','米兰','Milan',9.190,45.464,'europe'],
 ['zurich','苏黎世','Zürich',8.542,47.377,'europe'],
 ['berlin','柏林','Berlin',13.405,52.520,'europe'],
 ['warsaw','华沙','Warsaw',21.012,52.230,'europe'],
 ['vienna','维也纳','Vienna',16.374,48.208,'europe'],
 ['budapest','布达佩斯','Budapest',19.040,47.498,'europe'],
 ['paris','巴黎','Paris',2.352,48.857,'europe'],
 ['helsinki','赫尔辛基','Helsinki',24.938,60.170,'europe'],
 ['nl-airport','荷兰 · 机场','Netherlands · airport',5.55,52.30,'europe','只记到荷兰的机场，没有记录具体是哪一座。地图用国家大致位置示意。','I only noted an airport in the Netherlands. The marker is approximate and does not identify an airport.','approx'],
 ['efteling','艾夫特琳游乐园','Efteling',5.052,51.650,'europe','荷兰卡茨赫弗尔的艾夫特琳游乐园。','The Efteling theme park in Kaatsheuvel, the Netherlands.'],
 ['leuven','鲁汶','Leuven',4.701,50.879,'europe'],
 ['thailand','泰国','Thailand',101,15.4,'asia','小时候去过，先记到国家，不标具体城市。','A childhood trip. Logged by country rather than a specific city.','approx']
].map(([id,zh,en,lon,lat,zone,zNote,eNote,precision])=>({id,zh,en,lon,lat,zone,done:1,note:zNote?[zNote,eNote]:null,approx:precision==='approx'}));
const mainland=[
 ['shenzhen','深圳','Shenzhen',114.057,22.543,18],
 ['guangzhou','广州','Guangzhou',113.264,23.129,18],
 ['yangjiang','阳江','Yangjiang',111.983,21.858,18],
 ['meizhou','梅州','Meizhou',116.122,24.288,18],
 ['xiamen','厦门','Xiamen',118.089,24.479,12],
 ['shaoxing','绍兴','Shaoxing',120.582,30.000,10],
 ['hangzhou','杭州','Hangzhou',120.155,30.274,10],
 ['nanjing','南京','Nanjing',118.797,32.060,9],
 ['changsha','长沙','Changsha',112.939,28.228,17],
 ['kunming','昆明','Kunming',102.833,24.881,24,'在昆明住过两年。','I lived in Kunming for two years.'],
 ['lijiang','丽江','Lijiang',100.228,26.856,24],
 ['honghe','红河','Honghe',103.37,23.38,24,'按红河州记录，点位仅作示意。','Logged by prefecture. The marker is approximate.',true],
 ['xishuangbanna','西双版纳','Xishuangbanna',100.80,22.01,24,'按西双版纳州记录，点位仅作示意。','Logged by prefecture. The marker is approximate.',true],
 ['dali','大理','Dali',100.267,25.607,24,'小时候在大理住过一年。','I lived in Dali for a year as a child.'],
 ['xiaogan','孝感','Xiaogan',113.917,30.924,16],
 ['wuhan','武汉','Wuhan',114.305,30.593,16],
 ['lichuan','利川','Lichuan',108.937,30.290,16],
 ['yichang','宜昌','Yichang',111.286,30.692,16],
 ['shennongjia','神农架','Shennongjia',110.21,31.47,16,'按神农架地区记录，点位仅作示意。','Logged by area. The marker is approximate.',true],
 ['chongqing','重庆','Chongqing',106.552,29.563,21],
 ['chengdu','成都','Chengdu',104.067,30.572,22],
 ['great-liangshan','大凉山','Greater Liangshan',102.70,28.17,22,'只记到大凉山一带，点位仅作示意。','Logged by area. The marker is approximate.',true],
 ['turpan','吐鲁番','Turpan',89.190,42.951,30],
 ['hemu','禾木','Hemu',87.43,48.57,30],
 ['altay','阿勒泰','Altay',88.132,47.848,30],
 ['urumqi','乌鲁木齐','Ürümqi',87.617,43.793,30],
 ['xining','西宁','Xining',101.778,36.617,28],
 ['zhangye','张掖','Zhangye',100.450,38.925,27],
 ['mogao','敦煌莫高窟','Mogao Caves, Dunhuang',94.817,40.133,27],
 ['hexi-corridor','河西走廊','Hexi Corridor',99.35,39.25,27,'在河西走廊绕着走过一圈。这里只标大致范围，不还原路线。','I travelled around the Hexi Corridor. The marker is approximate and does not show my route.',true],
 ['luoyang','洛阳','Luoyang',112.454,34.620,15],
 ['beijing','北京','Beijing',116.407,39.904,0],
 ['shenyang','沈阳','Shenyang',123.432,41.805,5],
 ['harbin','哈尔滨','Harbin',126.535,45.803,7],
 ['ergun','额尔古纳','Ergun',120.180,50.243,4],
 ['shiwei','室韦','Shiwei',119.896,51.337,4],
 ['manzhouli','满洲里','Manzhouli',117.379,49.598,4],
 ['taiyuan','太原','Taiyuan',112.549,37.870,3],
 ['datong','大同','Datong',113.300,40.076,3],
 ['pingyao','平遥','Pingyao',112.191,37.204,3],
 ['yantai','烟台','Yantai',121.447,37.464,14,'在烟台待过一个月。','I spent a month in Yantai.'],
 ['qingdao','青岛','Qingdao',120.382,36.067,14],
 ['weihai','威海','Weihai',122.121,37.513,14],
 ['liugong','刘公岛','Liugong Island',122.185,37.507,14],
 ['xian','西安','Xi’an',108.940,34.341,26],
 ['shanghai','上海','Shanghai',121.474,31.230,8],
 ['guiyang','贵阳','Guiyang',106.630,26.647,23],
 ['zunyi','遵义','Zunyi',106.927,27.726,23],
 ['nanchang','南昌','Nanchang',115.858,28.683,13],
 ['nanning','南宁','Nanning',108.366,22.817,19],
 ['guilin','桂林','Guilin',110.291,25.274,19],
 ['sanya','三亚','Sanya',109.512,18.253,20]
].map(([id,zh,en,lon,lat,province,zNote,eNote,approx=false])=>({id:'cn-place-'+id,zh,en,lon,lat,zone:'china',province:regions[province].id,done:1,note:zNote?[zNote,eNote]:null,approx}));
const provincesWithPlaces=new Set(mainland.map(p=>p.province));
const visitedRegionCount=regions.filter(p=>p.done).length;
const globeEntries=[...world,...mainland];
const zones=[['china','中国大陆','Mainland China'],['europe','欧洲','Europe'],['america','北美','North America'],['asia','亚洲','Asia'],['oceania','大洋洲','Oceania'],['local','本机','Local']];
const storeKey='zh-field-notes-local-pins-v1';
const valid=v=>v&&typeof v.id==='string'&&typeof v.zh==='string'&&v.zh.length>0&&v.zh.length<=60&&Number.isFinite(v.lon)&&Math.abs(v.lon)<=180&&Number.isFinite(v.lat)&&Math.abs(v.lat)<=90;
let local=[];
try{const v=JSON.parse(localStorage.getItem(storeKey)||'[]');if(Array.isArray(v)) local=v.filter(valid).slice(0,100).map(({id,zh,lon,lat})=>({id,zh,en:zh,lon,lat,done:1,custom:true}));}catch{}
const bi=(a,b)=>lang==='zh'?a:b, n=p=>p[lang], form=$('pinForm'), svg=$('map');
const zh=Object.fromEntries([...document.querySelectorAll('[data-t]')].map(e=>[e.dataset.t,e.textContent]));
const globe=window.makeTravelGlobe?.($('globe'),id=>choose(id,false));
$('zoomIn').addEventListener('click',()=>globe?.zoom(1.24));
$('zoomOut').addEventListener('click',()=>globe?.zoom(1/1.24));
$('globeReset').addEventListener('click',()=>globe?.reset());
const ns='http://www.w3.org/2000/svg';
function choose(id,focus=true){
 selected=id;detail();
 const p=focus&&points().find(x=>x.id===selected);
 if(region==='world'&&p)globe?.focus(p);
}
const S=(tag,attrs={})=>{const el=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));return el};
const H=(tag,cls,value)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(value)el.textContent=value;return el};
const view=()=>region==='china'?{w:71,e:137,s:15,n:55,x:109,y:46,width:622,height:352}:{w:-180,e:180,s:-90,n:90,x:27,y:49,width:786,height:346};
const isShown=(p,v)=>p.lon>=v.w&&p.lon<=v.e&&p.lat>=v.s&&p.lat<=v.n;
const points=()=>{const v=view();return [...(region==='china'?[...regions,...mainland]:globeEntries),...local].filter(p=>isShown(p,v));};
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
  if(p.regional&&provincesWithPlaces.has(p.id))continue;
  const [x,y]=projection(v,p.lon,p.lat), g=S('g',{class:'pin'+(!p.done?' unvisited':p.custom?' custom':p.approx?' approximate':''),transform:'translate('+x+','+y+')','data-pin':p.id,'data-active':p.id===selected?'true':'false','aria-hidden':'true'});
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
  entry.replaceChildren(H('p','entry-kicker',region==='china'?bi('中国大陆 · 足迹','MAINLAND CHINA'):bi('世界 · 足迹','WORLD / FOOTPRINTS')),H('h3','entry-name',region==='china'?bi('记下了 '+mainland.length+' 处国内足迹',mainland.length+' mainland entries'):bi('国内外共 '+globeEntries.length+' 条足迹',globeEntries.length+' entries around the world')),H('p','entry-text',region==='china'?bi('走过 '+visitedRegionCount+' 个省级地区。可以点地图，也可以按省份找具体地点。','I’ve visited '+visitedRegionCount+' province-level regions. Pick a dot or browse by province.'):bi('拖动地球换个方向，或从地点列表直接跳过去。','Drag the globe to explore, or choose a place to turn straight to it.')));
 }else{
  const type=p.approx?bi('大致位置','APPROXIMATE LOCATION'):p.custom?bi('本机记录','LOCAL PIN'):p.done?bi('去过','VISITED'):bi('还没去过','NOT YET VISITED');
  const note=p.note?bi(...p.note):p.custom?bi('只有这个浏览器能看到这个点。','Only this browser can see this pin.'):p.regional?bi('按省级地区记录，圆点不代表去过图上对应的城市。','Logged by region. The dot does not imply a visit to a specific city.'):'';
  entry.replaceChildren(H('p','entry-kicker',type),H('h3','entry-name',n(p)),H('p','entry-text',note));
 }
 for(const el of svg.querySelectorAll('[data-pin]'))el.dataset.active=String(el.dataset.pin===selected);
 for(const el of $('places').querySelectorAll('button'))el.setAttribute('aria-current',String(el.dataset.pin===selected));
 globe?.select(selected);
}
function panel(){
 $('chinaBtn').setAttribute('aria-pressed',String(region==='china'));$('worldBtn').setAttribute('aria-pressed',String(region==='world'));
 $('figureNumber').textContent=region==='china'?bi('图一','FIG. 01'):bi('图二','FIG. 02');
 $('mapMode').textContent=region==='china'?bi('中国足迹','MAINLAND CHINA'):bi('世界足迹','WORLD');
 $('mapNote').textContent=region==='china'?bi('可以按省份查看城市、景点和地区。只有省级记录的地方用省级点位示意。','Browse cities, sights and areas by province. Region markers stand in where no individual places are listed.'):bi('实心点是具体地点，空心环表示大致位置。国内足迹也可切到「中国」按省份查看。','Solid dots mark specific places. Rings mark approximate locations. Switch to China to browse by province.');
 const legend=$('legend');legend.replaceChildren(H('i'),document.createTextNode(bi('去过','Visited')));
 if(region==='china')legend.append(H('i','off'),document.createTextNode(bi('还没去','Not yet')));
 legend.append(H('i','off'),document.createTextNode(bi('大致位置','Approximate')));
 if(local.length)legend.append(H('i','draft-dot'),document.createTextNode(bi('本机','Local')));
 const button=p=>{const b=H('button','',n(p));b.type='button';b.dataset.pin=p.id;b.addEventListener('click',()=>choose(p.id));return b;};
 const rendered=points();
 const group=(title,entries)=>{
  const block=H('div','zone'), caption=H('p','zone-caption',title), list=H('div','zone-list');
  list.append(...entries.map(button));block.append(caption,list);return block;
 };
 const localPins=rendered.filter(p=>p.custom);
 const groups=region==='china'?[
  ...regions.filter(p=>p.done).map(p=>{
   const places=rendered.filter(item=>item.province===p.id);
   return group(n(p),places.length?places:[p]);
  }),
  group(bi('还没去','Not yet visited'),regions.filter(p=>!p.done)),
  ...(localPins.length?[group(bi('本机','Local'),localPins)]:[])
 ]:zones.flatMap(([id,zh,en])=>{
  const places=rendered.filter(p=>(p.zone||'local')===id);
  return places.length?[group(bi(zh,en),places)]:[];
 });
 $('places').replaceChildren(...groups);
 syncView();globe?.set(globeEntries.concat(local),lang);draw();detail();paintLocal();
}
function syncView(){
 const isGlobe=region==='world'&&!$('draft').open&&!!globe;
 $('mapView').classList.toggle('is-globe',isGlobe);svg.toggleAttribute('hidden',isGlobe);$('globe').hidden=!isGlobe;$('globeTools').hidden=!isGlobe;
 $('mapScale').textContent=isGlobe?bi('拖动旋转 · + / − 缩放','DRAG TO ROTATE · + / − TO ZOOM'):bi('示意地图 · 不显示行政界线','SCHEMATIC MAP · NO ADMINISTRATIVE BOUNDARIES');
 if(isGlobe)globe.invalidate();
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
 document.documentElement.lang=bi('zh-CN','en');document.documentElement.dataset.lang=lang;
 document.title=bi('走过的地方 · 胡哲瀚','Places I’ve been · Zhehan Hu');
 document.querySelectorAll('[data-t]').forEach(e=>e.textContent=bi(zh[e.dataset.t],en[e.dataset.t]));
 $('language').textContent=bi('English','中文');$('language').lang=bi('en','zh-CN');
 $('regions').setAttribute('aria-label',bi('地图范围','Map views'));svg.setAttribute('aria-label',bi('足迹地图，也可用旁边的地点列表','Travel map with a browsable list of places'));
 $('selection').closest('aside').querySelector('details').setAttribute('aria-label',bi('地点索引','Place index'));
 $('globalCount').textContent=world.length;
 $('mainlandCount').textContent=visitedRegionCount;
 $('globeTools').setAttribute('aria-label',bi('地球操作','Globe controls'));
 $('zoomIn').setAttribute('aria-label',bi('放大','Zoom in'));$('zoomOut').setAttribute('aria-label',bi('缩小','Zoom out'));
 $('globe').setAttribute('aria-label',bi('可旋转的足迹地球。用方向键旋转，按加减键缩放，地点列表可选择点位。','Rotatable travel globe. Arrow keys turn, plus and minus zoom. Choose a location from the list.'));
 $('pinStatus').textContent='';panel();
}
for(const r of ['china','world'])$(r+'Btn').addEventListener('click',()=>{if(r===region)return;region=r;if(!points().some(p=>p.id===selected))selected=null;panel();if(r==='world'&&selected)choose(selected)});
$('language').addEventListener('click',()=>{
 lang=bi('en','zh');const url=new URL(location.href);url.searchParams.set('lang',lang);history.replaceState(null,'',url);setLanguage();
});
$('draft').addEventListener('toggle',()=>{svg.parentElement.classList.toggle('drawing',$('draft').open);syncView();});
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
