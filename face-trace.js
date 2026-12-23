(()=>{
 // Landmark rows in the two source portraits, from hairline to jaw.
 const stone=[
 [98,121,120,111,143,107,170,104,195,100,217,99,237,108],
 [101,139,114,134,128,136,148,131,170,129,196,123,218,119,233,125],
 [103,149,114,151,125,149,138,145,150,151,165,150,185,141,207,135,229,142],
 [105,161,118,157,126,158,137,157,151,159,171,157,194,154,215,155,224,155],
 [110,173,120,171,130,166,141,169,155,174,179,170,200,165,212,164],
 [118,185,121,181,131,185,144,181,158,186,176,183,195,179,208,172],
 [124,194,133,196,142,198,154,196,169,195,188,188,200,182],
 [130,204,140,203,151,203,163,202,178,199,190,191],
 [138,215,148,212,159,211,172,205,182,200],
 [145,221,155,219,166,213,174,208]];
 const photo=[
 [147,144,155,136,169,134,186,126,207,128,223,134,234,145],
 [151,153,160,151,171,150,183,148,196,145,208,141,222,145,235,151],
 [154,161,163,162,174,159,184,157,193,158,206,154,220,153,236,155],
 [156,170,164,168,173,165,181,164,190,163,201,165,214,162,227,159,234,164],
 [154,179,165,174,177,170,189,171,202,175,216,170,229,169],
 [155,187,162,185,171,181,184,179,197,184,212,180,224,177],
 [159,193,168,192,179,188,192,192,207,190,220,184],
 [164,201,172,200,181,198,193,201,207,197,222,191],
 [168,209,177,206,187,207,200,206,213,201],
 [173,216,183,216,195,212,205,207]];
 const reduce=matchMedia('(prefers-reduced-motion:reduce)'),ambient=document.querySelector('#ambient');
 const paused=()=>reduce.matches||ambient?.dataset.motion==='paused';
 function attach(selector,rows,isPhoto){
  const host=document.querySelector(selector),img=host.querySelector('img'),link=host.closest('a');
  const layer=document.createElement('canvas');layer.className='face-trace';layer.setAttribute('aria-hidden','true');host.append(layer);
  const c=layer.getContext('2d'),tri=[],points=[],path=[];
  let lastRow=[];
  rows.forEach((row,k)=>{
   const next=[];
   for(let i=0;i<row.length;i+=2){next.push(points.length);points.push([row[i],row[i+1]])}
   path.push(...(k%2?[...next].reverse():next));
   if(k){
    let a=0,b=0;
    while(a<lastRow.length-1||b<next.length-1){
     const edge=[lastRow[a],next[b]];
     if(b===next.length-1||(a<lastRow.length-1&&points[lastRow[a+1]][0]<points[next[b+1]][0]))edge.push(lastRow[++a]);
     else edge.push(next[++b]);
     tri.push(edge)
    }
   }lastRow=next
  });
  let w,h,s,ox,oy,active=false,inside=false,raf=0,t=0,last=0,x=0,y=0,tx=0,ty=0;
  function size(){
   w=img.offsetWidth;h=img.offsetHeight;if(!w||!h)return;
   Object.assign(layer.style,{left:img.offsetLeft+'px',top:img.offsetTop+'px',width:w+'px',height:h+'px'});
   layer.width=w*2;layer.height=h*2;c.setTransform(2,0,0,2,0,0);
   s=isPhoto?Math.max(w/320,h/426.75):w/310;
   ox=(w-s*(isPhoto?320:310))*.5;oy=isPhoto?(h-426.75*s)*.3:0;
   x=tx=ox+(isPhoto?184:153)*s;y=ty=oy+170*s;draw()
  }
  function draw(){
   c.clearRect(0,0,w,h);if(!s)return;
   const idx=t*4.6%path.length,i=Math.floor(idx),f=idx-i,A=points[path[i]],B=points[path[(i+1)%path.length]];
   const spotX=active?x:ox+s*(A[0]+(B[0]-A[0])*f),spotY=active?y:oy+s*(A[1]+(B[1]-A[1])*f);
   const nodes=points.map(([a,b])=>{
    const X=ox+a*s,Y=oy+b*s,d=Math.hypot(X-spotX,Y-spotY),q=Math.exp(-d*d/(s*s*1150));
    return [X+(X-spotX)*q*.13,Y+(Y-spotY)*q*.13,q]
   });
   c.lineWidth=isPhoto?.58:.85;
   for(const ids of tri){
    const [a,b,d]=ids.map(j=>nodes[j]),light=(a[2]+b[2]+d[2])/3;
    c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(d[0],d[1]);c.closePath();
    c.globalAlpha=(isPhoto?(active?.19:.055):(active?.38:.26))+light*(active?.55:.32);
    c.strokeStyle='#e3f2c3';c.stroke();
    c.globalAlpha=light*(active?.14:.055);c.fillStyle=isPhoto?'#bbf59a':'#d8edbf';c.fill()
   }
   for(const [a,b,q] of nodes){
    if(isPhoto&&q<.32)continue;c.globalAlpha=Math.min(1,q*.91+(isPhoto?0:.37));c.fillStyle='#fff3b3';c.beginPath();c.arc(a,b,.45+q*.86,0,Math.PI*2);c.fill()
   }
   c.globalAlpha=1
  }
  function loop(now){
   if(now-last>=40){t+=Math.min(.08,(now-last)/1000);last=now;x+=(tx-x)*.23;y+=(ty-y)*.23;draw()}
   raf=requestAnimationFrame(loop)
  }
  function sync(){cancelAnimationFrame(raf);if(inside&&!document.hidden&&!paused())raf=requestAnimationFrame(loop);else draw()}
  function track(e){
   const r=img.getBoundingClientRect();active=true;
   tx=ox+s*((isPhoto?185:151)+((e.clientX-r.left)/r.width-.5)*120);
   ty=oy+s*(170+((e.clientY-r.top)/r.height-.5)*112);
   if(paused()){x=tx;y=ty;draw()}
  }
  link.addEventListener('pointermove',track,{passive:true});link.addEventListener('pointerdown',track,{passive:true});
  for(const name of ['pointerleave','pointercancel','blur'])link.addEventListener(name,()=>{active=false;draw()});
  link.addEventListener('focus',()=>{active=true;draw()});
  new ResizeObserver(size).observe(img);img.addEventListener('load',size);
  new IntersectionObserver(([e])=>{inside=e.isIntersecting;sync()}).observe(host);
  if(ambient)new MutationObserver(sync).observe(ambient,{attributes:true,attributeFilter:['data-motion']});
  document.addEventListener('visibilitychange',sync);reduce.addEventListener('change',sync);size()
 }
 attach('#portrait-talk .study-scan',stone,false);
 attach('#portrait-atlas .portrait-frame',photo,true)
})();