(() => {
  const link = document.querySelector('#portrait-talk');
  const host = link?.querySelector('.study-scan');
  if (!host) return;
  const layer = document.createElement('canvas');
  layer.className = 'face-trace';
  layer.setAttribute('aria-hidden', 'true');
  const ctx = layer.getContext('2d');
  if (!ctx) return;
  host.append(layer);

  // The stone portrait in a 620 by 620 coordinate system. Each row runs from
  // the far side of the nose to the near temple. The last row follows the jaw.
  const pairs = row => Array.from({length:row.length / 2}, (_,i) => row.slice(i*2, i*2+2));
  const face = [
    [192,266,204,267,216,266,228,263,239,259,250,253,261,249,274,246,287,245,300,246,314,244,328,241,342,235,355,231,369,232,383,238,395,245],
    [192,278,204,279,216,279,228,277,239,275,250,273,261,268,274,264,287,262,302,261,316,261,330,266,344,261,358,257,372,254,385,254,398,256],
    [192,291,205,291,217,291,228,292,239,293,250,294,0,0,0,0,0,0,0,0,0,0,335,282,348,277,361,273,374,270,386,267,399,265],
    [194,305,206,305,218,304,228,304,239,306,251,309,262,316,277,320,293,319,308,314,323,305,335,295,348,291,361,286,374,281,387,277,399,275],
    [197,318,208,318,218,316,227,316,238,318,249,322,261,328,276,332,293,331,310,326,325,318,339,309,352,304,364,299,376,294,388,290,400,287],
    [202,331,211,330,219,328,225,327,235,329,246,332,258,337,273,343,291,343,309,338,327,331,342,323,356,317,368,312,379,307,389,302,399,298],
    [209,343,215,342,220,340,224,339,232,340,242,343,254,346,269,351,288,355,308,350,327,344,342,337,357,331,369,325,380,319,389,314,398,309],
    [215,353,219,351,222,349,226,350,232,352,242,354,253,355,267,360,285,365,306,362,327,357,342,350,357,343,369,337,380,331,389,326,397,321],
    [221,362,224,361,227,360,232,362,239,364,248,364,257,362,267,363,280,371,302,373,324,370,340,362,355,355,368,349,379,343,387,338,395,333],
    [227,371,230,370,234,370,240,371,247,372,255,371,264,369,275,370,287,376,302,379,317,375,336,370,351,365,365,360,376,354,385,349,394,343],
    [237,387,239,386,242,385,0,0,0,0,0,0,0,0,0,0,0,0,0,0,320,384,335,379,349,375,362,370,373,365,382,360,391,355],
    [246,399,249,398,252,398,257,403,264,405,272,405,281,403,292,400,302,396,311,393,318,391,334,388,347,384,359,379,369,374,378,370,387,366],
    [252,411,256,409,260,408,265,412,272,414,280,414,289,412,298,409,306,406,314,403,323,400,335,396,346,392,356,388,365,383,374,378,382,374],
    [260,422,265,420,270,419,276,422,282,424,290,425,298,423,306,420,313,416,320,413,328,409,337,405,345,400,353,396,361,391,368,387,375,383],
    [268,430,273,432,279,434,285,435,292,436,299,435,306,434,313,430,320,426,326,422,332,418,338,414,344,409,350,404,356,399,362,394,368,390]
  ].map(pairs);

  // Preserve the outer rim of the ear, the hollow inside it and the lobe.
  const ear = [
    [398,277,402,261,409,248,422,238,437,236,449,243,454,255,453,271,447,290,437,304,421,317,406,321,398,317,398,305,399,291],
    [401,277,406,264,412,253,423,244,435,242,444,247,448,257,446,270,440,286,430,299,417,310,408,314,402,310,401,302,402,290],
    [406,277,411,268,418,259,426,255,433,253,438,255,440,261,439,270,432,283,424,293,414,298,408,302,406,300,405,296,409,288],
    [412,278,416,274,420,272,424,272,428,271,431,272,432,274,431,277,428,281,423,285,419,288,415,291,413,290,413,288,414,284]
  ].map(pairs);
  const neck = [
    [268,430,292,436,313,430,332,418,350,404,368,390,382,374,391,355,396,333,406,321],
    [278,449,301,451,322,447,342,435,361,420,378,405,390,388,397,370,400,350,409,337],
    [285,466,309,470,332,466,352,454,373,439,388,423,398,406,403,388,406,369,411,353],
    [292,484,317,490,342,486,364,475,384,459,398,444,406,427,410,408,412,389,413,372],
    [300,502,324,509,349,511,373,505,390,494,407,475,418,455,421,433,419,412,416,391]
  ].map(pairs);
  const mesh = new Path2D(), contours = new Path2D(), surface = new Path2D();
  // Interpolate through shared vertices so every row and column actually meets.
  function curve(path, points, closed = false) {
    const count = points.length;
    if (count < 2) return;
    const at = i => points[closed ? (i+count)%count : Math.min(count-1, Math.max(0,i))];
    path.moveTo(...points[0]);
    for(let i=0; i<count-(closed?0:1); i++) {
      const a=at(i-1), b=at(i), c=at(i+1), d=at(i+2);
      path.bezierCurveTo(b[0]+(c[0]-a[0])/6, b[1]+(c[1]-a[1])/6,
                         c[0]-(d[0]-b[0])/6, c[1]-(d[1]-b[1])/6, ...c);
    }
    if (closed) path.closePath();
  }
  const between = (a,b,t) => a.map(([x,y],i)=>[x+(b[i][0]-x)*t,y+(b[i][1]-y)*t]);
  const transpose = rows => rows[0].map((_,i)=>rows.map(r=>r[i]));
  // Keep the horizontal contours fixed. The other family of lines travels
  // through adjacent columns in surface coordinates, wrapping at the silhouette.
  const strips = [];
  function grid(rows) {
    for(const row of rows) {
      let part=[];
      for(const p of row) {
        if(p[0]) part.push(p);
        else if(part.length){curve(mesh,part);part=[]}
      }
      curve(mesh,part);
    }
    curve(mesh,rows.map(row=>row[0]));
    curve(mesh,rows.map(row=>row.at(-1)));
    for (let col=0;col<rows[0].length-1;col++) {
      let strip=[];
      for (const r of rows) {
        if(r[col][0] && r[col+1][0]) strip.push([r[col],r[col+1]]);
        else {
          if(strip.length>1) strips.push(strip);
          strip=[];
        }
      }
      if(strip.length>1) strips.push(strip);
    }
  }
  function rings(rows) {
    for(const row of rows) curve(mesh,row,true);
    // Loop the short ribs around the eye, mouth and ear without moving the rims.
    for(let i=0;i<rows[0].length;i++) {
      strips.push(rows.map(row=>[row[i],row[(i+1)%row.length]]));
    }
    curve(contours,rows.at(-1),true);
  }
  function meridians(phase) {
    const path=new Path2D();
    for(const strip of strips) {
      const points=strip.map(([[x,y],[nx,ny]])=>[x+(nx-x)*phase,y+(ny-y)*phase]);
      curve(path,points);
    }
    return path;
  }
  function orbit(row,left,right,inner) {
    const outer = [...face[row-1].slice(left,right+1),face[row][right],
                   ...face[row+1].slice(left,right+1).reverse(),face[row][left]];
    const rim = pairs(inner);
    rings([outer,between(outer,rim,.39),between(outer,rim,.72),rim]);
  }
  grid(face);
  orbit(2,5,11,[269,292,275,290,282,290,290,289,298,288,308,285,315,283,320,282,
                315,286,309,289,300,293,291,296,282,296,275,295,270,295,268,294]);
  orbit(10,2,10,[243,386,249,387,255,388,260,388,267,387,274,386,283,385,292,382,300,380,306,379,
                 301,383,293,387,285,390,276,393,268,395,261,396,254,394,248,391,244,389,241,385]);
  curve(contours,pairs([268,294,273,293,286,294,297,292,309,287,320,282]));
  curve(contours,pairs([241,385,252,391,262,393,283,389,298,383,306,379]));
  curve(contours,pairs([226,314,223,337,222,349,227,360,239,366,248,365,258,362,268,363,274,359,276,351]));
  curve(contours,face.at(-1));
  curve(contours,ear[0],true);
  rings(ear);
  // Keep neck cells long in the direction of the tendons.
  const dense = rows=>rows.flatMap((r,i)=>i?[between(rows[i-1],r,.5),r]:[r]);
  grid(transpose(dense(transpose(dense(neck)))));
  curve(surface,[...face[0],...[...face].slice(1).map(row=>row.at(-1)),
                 ...[...face.at(-1)].reverse().slice(1),...face.slice(1,-1).reverse().map(row=>row[0])],true);
  curve(surface,ear[0],true);
  curve(surface,[...neck[0],...neck.slice(1).map(r=>r.at(-1)),...neck.at(-1).slice(0,-1).reverse(),
                 ...neck.slice(1,-1).reverse().map(r=>r[0])],true);

  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const ambient=document.getElementById('ambient');
  let clock=0, last=0, frame=0, visible=false, hover=false, pointer=[312,312], spot=[312,312];
  let width=0, ink=1;
  const paused=()=>reduce.matches || ambient?.dataset.motion==='paused';
  const tau=Math.PI*2;

  // Three trailing arcs skim successive cross sections of the sculpture.
  // Their curvature and pitch change around the nose, jaw, collar and shoulders.
  function sweep() {
    const lead=(clock/5.9%1)*790-64;
    if(lead < -35 || lead > 695) return;
    const pitch=.09*Math.sin(clock*.57-.7);
    const trails=[0,16,32,48];
    const arc = y => {
      const radius=178-69*Math.exp(-(((y-369)/94)**2))+39*Math.exp(-(((y-517)/73)**2));
      const depth=32+12*Math.sin(y*.015);
      const path = new Path2D();
      for(let x=0;x<=620;x+=5){
        const u=(x-310)/radius;
        const front=Math.sqrt(Math.max(.04,1-.83*u*u));
        const nose=9*Math.exp(-(((x-244)/26)**2+((y-339)/48)**2));
        const v=y+pitch*(x-310)+depth*(front-.68)+nose;
        if(!x) path.moveTo(x,v); else path.lineTo(x,v);
      }
      return path;
    };
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    ctx.lineJoin='round';
    const main=arc(lead);
    for(const [weight,alpha] of [[55,.043],[29,.065],[12,.13],[5,.22]]) {
      ctx.strokeStyle='rgba(102,210,184,'+alpha+')';
      ctx.lineWidth=weight;
      ctx.stroke(main);
    }
    trails.forEach((offset,i)=>{
      const path=i ? arc(lead-offset) : main;
      ctx.strokeStyle=i ? 'rgba(163,242,214,'+(.63-.13*i)+')' : '#e4ffdfd9';
      ctx.lineWidth=ink*(i?1.5:2.2);
      ctx.stroke(path);
    });
    ctx.restore();
  }
  function draw() {
    if(!width) return;
    ctx.clearRect(0,0,620,620);
    // 32 longitudinal lines around a full rotation. One quarter turn carries
    // a narrow crest of light from the bridge of the nose to the ear.
    const pass=clock/6.4;
    const turn=pass*tau/4;
    const moving=meridians((32*turn/tau)%1);
    const angle=tau*(pass%1);
    const beamX=325+130*Math.sin(angle);
    const intensity=.5+.5*Math.cos(angle);
    ctx.save();
    ctx.beginPath();
    ctx.rect(184,222,282,300);
    ctx.clip();
    const shadow=ctx.createRadialGradient(300,312,10,300,312,140);
    shadow.addColorStop(0,'rgba(20,29,28,.78)');
    shadow.addColorStop(.8,'rgba(8,16,16,.97)');
    shadow.addColorStop(1,'rgba(17,30,27,.84)');
    ctx.fillStyle=shadow;
    ctx.fill(surface);
    ctx.lineJoin='round';
    ctx.lineCap='round';
    ctx.strokeStyle='#d5e5debe';
    ctx.lineWidth=ink;
    ctx.stroke(mesh);
    ctx.stroke(moving);
    ctx.strokeStyle='#eee7c7cc';
    ctx.lineWidth=ink*1.24;
    ctx.stroke(contours);
    const wash=ctx.createLinearGradient(beamX-58,335,beamX+58,312);
    wash.addColorStop(0,'#9cf4db00');
    wash.addColorStop(.43,'#a0ead6aa');
    wash.addColorStop(.5,'#fcffdcff');
    wash.addColorStop(.57,'#a0ead6aa');
    wash.addColorStop(1,'#9cf4db00');
    ctx.globalAlpha=intensity;
    ctx.strokeStyle=wash;
    ctx.lineWidth=ink*1.95;
    ctx.stroke(moving);
    ctx.lineWidth=ink*1.35;
    ctx.stroke(mesh);
    ctx.globalAlpha=1;
    if(hover) {
      const shine=ctx.createRadialGradient(...spot,0,...spot,82);
      shine.addColorStop(0,'#fff7cbee');
      shine.addColorStop(1,'#fff8da00');
      ctx.strokeStyle=shine;
      ctx.lineWidth=ink*1.7;
      ctx.stroke(moving);
      ctx.stroke(mesh);
    }
    // Fade toward the stone side and tuck the drawing under the curls and collar.
    ctx.globalCompositeOperation='destination-in';
    const seam=22*Math.sin(angle+.7);
    const split=ctx.createLinearGradient(215+seam,330,310+seam,304);
    split.addColorStop(0,'transparent');
    split.addColorStop(.46,'rgba(0,0,0,.52)');
    split.addColorStop(1,'black');
    ctx.fillStyle=split;
    ctx.fillRect(184,222,282,300);
    const vertical=ctx.createLinearGradient(0,248,0,510);
    vertical.addColorStop(0,'transparent');
    vertical.addColorStop(.145,'black');
    vertical.addColorStop(.78,'black');
    vertical.addColorStop(1,'transparent');
    ctx.fillStyle=vertical;
    ctx.fillRect(184,222,282,300);
    ctx.restore();
    if(!reduce.matches && (clock>0 || !paused())) sweep();
  }
  function size() {
    width=host.clientWidth;
    if(!width) return;
    const pixels=Math.round(width*Math.min(3,Math.max(2,window.devicePixelRatio||1)));
    layer.width=layer.height=pixels;
    ctx.setTransform(pixels/620,0,0,pixels/620,0,0);
    ink=Math.max(.83,Math.min(1.54,318/width));
    draw();
  }
  function tick(now) {
    if(now-last >= 1000/30-1) {
      if(last) clock+=Math.min(.08,(now-last)/1000);
      last=now;
      spot=spot.map((n,i)=>n+(pointer[i]-n)*.32);
      draw();
    }
    frame=requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last=0;
    if(visible && !document.hidden && !paused()) frame=requestAnimationFrame(tick);
    else draw();
  }
  function track(e) {
    const r=host.getBoundingClientRect();
    hover=true;
    pointer=[(e.clientX-r.left)*620/r.width,(e.clientY-r.top)*620/r.height];
    if(paused()){spot=pointer;draw()}
  }
  link.addEventListener('pointermove',track,{passive:true});
  link.addEventListener('pointerdown',track,{passive:true});
  for(const event of ['pointerleave','pointercancel','blur']) link.addEventListener(event,()=>{hover=false;draw()});
  link.addEventListener('focus',()=>{hover=true;pointer=spot=[303,303];draw()});
  new ResizeObserver(size).observe(host);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(host);
  if(ambient) new MutationObserver(sync).observe(ambient,{attributes:true,attributeFilter:['data-motion']});
  document.addEventListener('visibilitychange',sync);
  reduce.addEventListener('change',sync);
  size();
})();
