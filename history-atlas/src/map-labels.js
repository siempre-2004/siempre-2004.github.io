// Labels sit inside an existing polygon. They do not change its geometry.
export const chinaPolityAliases={
  'Nan-Yue':'南越','Min-Yue':'闽越','Ruanruan':'柔然','Han':'汉','Han Empire':'汉','Western Han':'西汉','Eastern Han':'东汉','Jin Empire':'晋','Jin':'晋','Northern Liang':'北凉','Northern Wei':'北魏','Sui Empire':'隋','Tang Empire':'唐','Song Empire':'宋','Liao':'辽','Xixia':'西夏','Jin dynasty':'金','Jin Dynasty':'金','Ming Chinese Empire':'明','Ming Empire':'明','Manchu Empire':'清','Qing Empire':'清','Great Khanate':'元 / 大汗国','Tibetan Empire':'吐蕃','Tufan':'吐蕃','Nan Chao':'南诏','Dali':'大理','Dali Kingdom':'大理','Khitans':'契丹','Southern Xiongnu':'南匈奴','Northern Xiongnu':'北匈奴','Xiongnu':'匈奴','Göktürks':'突厥','Western Turks':'西突厥','Eastern Turks':'东突厥','Uyghurs':'回鹘','Balhae':'渤海','Tibet':'西藏地区','Oirat Confederation':'瓦剌联盟'
};
const ringArea=r=>Math.abs(r.reduce((a,p,i)=>{const q=r[(i+1)%r.length];return a+p[0]*q[1]-q[0]*p[1];},0)/2);
function inside(point,ring) {let result=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[i],b=ring[j];if((a[1]>point[1])!==(b[1]>point[1])&&point[0]<(b[0]-a[0])*(point[1]-a[1])/(b[1]-a[1])+a[0])result=!result;}return result;}
export function labelPoint(geometry) {
  const polygons=geometry?.type==='Polygon'?[geometry.coordinates]:geometry?.type==='MultiPolygon'?geometry.coordinates:[];
  const polygon=[...polygons].sort((a,b)=>ringArea(b[0])-ringArea(a[0]))[0];if(!polygon?.[0]?.length)return null;
  const outer=polygon[0],ys=outer.map(p=>p[1]),minY=Math.min(...ys),maxY=Math.max(...ys);let best=null;
  for(const fraction of [.5,.4,.6,.3,.7]) {
    const y=minY+(maxY-minY)*fraction,xs=[];
    for(let i=0,j=outer.length-1;i<outer.length;j=i++){const a=outer[i],b=outer[j];if((a[1]>y)!==(b[1]>y))xs.push((b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]);}
    xs.sort((a,b)=>a-b);
    for(let i=0;i+1<xs.length;i+=2){const x=(xs[i]+xs[i+1])/2,p=[x,y],span=xs[i+1]-xs[i];if(inside(p,outer)&&!polygon.slice(1).some(r=>inside(p,r))&&(!best||span>best.span))best={point:p,span};}
  }
  return best?.point || null;
}
export function namedChinaFeatures(data) {return (data?.features||[]).filter(f=>chinaPolityAliases[f.properties?.NAME || f.properties?.name]);}
