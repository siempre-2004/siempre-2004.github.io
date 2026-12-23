// Screen coordinates, clockwise radians. The barrel and the projectile use the same transform.
const SentinelSim = (() => {
  const {cx,cy,muzzle} = SentinelArt;
  const tau = Math.PI * 2;
  const tiers = [
    {hits:0,  interval:.190, barrels:[0],    power:1, speed:735},
    {hits:3,  interval:.117, barrels:[0],    power:1, speed:790},
    {hits:8,  interval:.117, barrels:[-8,8], power:1, speed:790},
    {hits:15, interval:.096, barrels:[-8,8], power:2, speed:890}
  ];
  const colors = ['#ff5438','#995bff','#d0f935','#ffab3c','#51daa4'];
  const entry = [-.75,1.1,2.73,4.5];
  return class SentinelSim {
    constructor(random = Math.random) {
      this.random = random;
      this.time = this.hits = this.tier = this.spawned = 0;
      this.cooldown = this.flash = this.hurt = this.upgrade = 0;
      this.hp = 3;
      this.heading = -Math.PI/2;
      this.next = .08;
      this.shots = [];
      this.foes = [];
      this.sparks = [];
    }
    get weapon() { return tiers[this.tier]; }
    get target() { return tiers[this.tier + 1]?.hits; }
    fire() {
      if (this.hp === 0 || this.cooldown > 0) return;
      const {barrels, interval, power, speed} = this.weapon;
      const dx = Math.cos(this.heading), dy = Math.sin(this.heading);
      for (const side of barrels) {
        this.shots.push({
          x:cx + muzzle*dx - side*dy, y:cy + muzzle*dy + side*dx,
          dx, dy, power, speed, age:0, piercing:power>1
        });
      }
      this.flash = .085;
      this.cooldown = interval;
    }
    spawn() {
      const n = this.spawned++, rand = this.random;
      const a = entry[n] ?? rand()*tau;
      const distance = 1/Math.hypot(Math.cos(a)/488, Math.sin(a)/252);
      const travel = Math.max(2.2, 5.55 - this.time*.049);
      const kind = n<4 ? n : Math.floor(rand()*colors.length);
      const drift = n<4 ? 0 : (rand()-.5)*.31;
      const speed = (distance-58)/travel * (kind===3 ? 1.15 : 1);
      const add = (r,col) => this.foes.push({a, r, drift, speed, kind:col, color:colors[col]});
      add(distance,kind);
      // Tandem formations make the last upgrade useful even in a short game.
      if (this.tier>=2 && n%3===0) add(distance+56,(kind+1)%colors.length);
      this.next = this.time + Math.max(.43,1.41-this.time*.021);
    }
    burst(x,y,color) {
      for (let i=0;i<17;i++) {
        const a=this.random()*tau, v=40+this.random()*147;
        this.sparks.push({x,y,dx:v*Math.cos(a),dy:v*Math.sin(a),life:.19+this.random()*.34,color});
      }
    }
    hit(x,y,color) {
      this.burst(x,y,color);
      this.hits++;
      if (this.hits === this.target) {
        this.tier++;
        this.upgrade = 1.65;
        this.cooldown = 0;
      }
    }
    update(seconds,trigger,boost) {
      // Subdivide long frames to keep timing and collision independent of refresh rate.
      const steps = Math.ceil(seconds*120);
      for (let i=0; i<steps && this.hp; i++) this.step(seconds/steps,trigger,boost);
    }
    step(dt,trigger,boost) {
      this.time+=dt;
      this.heading=(this.heading + dt*(boost ? 3.65 : 1.34)) % tau;
      this.cooldown-=dt;
      this.hurt=Math.max(0,this.hurt-dt);
      this.upgrade=Math.max(0,this.upgrade-dt);
      this.flash=Math.max(0,this.flash-dt);
      if (trigger) this.fire();
      if (this.time>=this.next) this.spawn();
      for (const p of this.sparks) { p.x+=p.dx*dt; p.y+=p.dy*dt; p.life-=dt; }
      this.sparks=this.sparks.filter(p=>p.life>0);
      for (const f of this.foes) {
        f.a+=f.drift*dt; f.r-=f.speed*dt;
        f.x=cx+Math.cos(f.a)*f.r; f.y=cy+Math.sin(f.a)*f.r;
      }
      for (const b of this.shots) {
        const travel=b.speed*dt;
        for (const f of this.foes) {
          if (f.dead) continue;
          // Closest point on the actual segment, including a hit right at the muzzle.
          const dx=f.x-b.x, dy=f.y-b.y;
          const p=Math.min(travel,Math.max(0,dx*b.dx+dy*b.dy));
          if ((dx-p*b.dx)**2+(dy-p*b.dy)**2 > 20**2) continue;
          f.dead=true;
          this.hit(f.x,f.y,f.color);
          if (--b.power===0) break;
        }
        b.x+=b.dx*travel; b.y+=b.dy*travel; b.age+=dt;
      }
      this.shots=this.shots.filter(b=>b.power && b.x>-20 && b.x<1100 && b.y>-20 && b.y<620);
      this.foes=this.foes.filter(f=>{
        if (f.dead) return false;
        if (f.r>58) return true;
        if (!this.hurt) { this.hp--; this.hurt=.82; }
        this.burst(f.x,f.y,'#ff704f');
        return false;
      });
    }
  };
})();
