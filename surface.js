// Same 17-by-17 displacement problem as curve-guided-mesh-editing/mesh.py.
// One banded Cholesky factor per constraint layout, two triangular solves per edit.
(() => {
  'use strict';
  const N=17, count=N*N, grid=[], perimeter=[], faces=[], neighbors=[];
  const numbers=n=>new Float64Array(n);
  for (let i=0;i<count;i++){
    const r=Math.floor(i/N),c=i%N,x=c/8-1,y=r/8-1;
    grid.push([x,y,.08*Math.sin(Math.PI*x)*Math.cos(Math.PI*y)]);
    if(!c||!r||c===16||r===16) perimeter.push(i);
    if(c<16&&r<16) faces.push([i,i+1,i+N],[i+1,i+N+1,i+N]);
    const adj=[];
    if(r)adj.push(i-N);
    if(c)adj.push(i-1);
    if(c<16)adj.push(i+1);
    if(r<16)adj.push(i+N);
    neighbors.push(adj);
  }
  function basis(profile,c) {
    const x=c/8-1;
    if(!c||c===16)return 0;
    if(profile==='wave')return Math.sin(Math.PI*x);
    if(profile==='quartic')return 1-x**4;
    return 1-x*x;
  }
  function factor({row=8,lambda=3,bending=false,pinned=false}={}){
    if(!Number.isInteger(row)||row<1||row>15||!Number.isFinite(lambda)||lambda<=0)throw RangeError('Grid parameters');
    const band=bending?2*N:N,width=band+1, lower=numbers(count*width);
    const boundary=perimeter.filter(i=>Math.floor(i/N)!==row);
    const fixed=new Set(pinned?perimeter:[]);
    const entry=(i,j,value)=>{if(i>=j&&!fixed.has(i)&&!fixed.has(j))lower[i*width+i-j]+=value};
    // L is the unnormalised four-neighbour graph Laplacian.
    neighbors.forEach((adj,i)=>{
      if(bending){
        const line=[[i,adj.length],...adj.map(j=>[j,-1])];
        for(const [a,da] of line)for(const [b,db] of line)entry(a,b,da*db*lambda/count);
      }else{
        entry(i,i,lambda*adj.length/544);
        for(const j of adj)entry(i,j,-lambda/544);
      }
    });
    for(let i=0;i<N;i++)entry(row*N+i,row*N+i,40/N);
    if(!pinned)for(const i of boundary)entry(i,i,40/boundary.length);
    for(const i of fixed)lower[i*width]=1;
    for(let i=0;i<count;i++){
      const start=Math.max(0,i-band);
      for(let j=start;j<=i;j++){
        const idx=i*width+i-j;
        let value=lower[idx];
        for(let k=start;k<j;k++)value-=lower[i*width+i-k]*lower[j*width+j-k];
        lower[idx]=i===j?Math.sqrt(value):value/lower[j*width];
      }
    }
    return function solve(target){
      const dz=numbers(count);
      for(let i=0;i<N;i++)if(!fixed.has(row*N+i))dz[row*N+i]=target[i]*40/N;
      for(let i=0;i<count;i++){
        for(let k=1;k<=Math.min(i,band);k++)dz[i]-=lower[i*width+k]*dz[i-k];
        dz[i]/=lower[i*width];
      }
      for(let i=count-1;i>=0;i--){
        for(let k=1;k<=Math.min(count-i-1,band);k++)dz[i]-=lower[(i+k)*width+k]*dz[i+k];
        dz[i]/=lower[i*width];
      }
      const vertices=grid.map(([x,y,z],i)=>[x,y,z+dz[i]]);
      const error=target.reduce((s,val,i)=>s+Math.abs(dz[row*N+i]-val),0)/N;
      const drift=boundary.reduce((s,i)=>s+Math.abs(dz[i]),0)/boundary.length;
      const peak=dz.reduce((s,u)=>Math.max(s,Math.abs(u)),0);
      return {row,vertices,target,dz,error,drift,peak,pinned};
    };
  }
  const target=(profile,lift)=>Array.from({length:N},(_,c)=>lift*basis(profile,c));
  function obj({vertices}) {
    const v=vertices.map(p=>'v '+p.map(n=>n.toPrecision(12)).join(' '));
    const f=faces.map(p=>'f '+p.map(n=>n+1).join(' '));
    return ['# Curve-guided mesh edit','o surface',...v,...f,''].join('\n');
  }
  const api={N,grid,faces,perimeter,basis,target,factor,obj};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else window.CurveSurface=api;
})();
