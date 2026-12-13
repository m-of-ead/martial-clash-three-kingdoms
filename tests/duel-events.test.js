const test=require('node:test'),assert=require('node:assert/strict');
const K=require('../src/engine'), C=require('../src/chronicle'), S=require('../src/staging');
function showdown(i,opts={}){
 const g=K.create(0,C.first+i,0,opts);
 g.zone=g.last-1;g.enemies=[];g.locked=false;
 for(const p of K.party(g))p.x=g.endX+290;
 K.tick(g);g.cam=g.endX;g.p.inv=999;
 g.enemies=g.enemies.filter(e=>e.big);
 return g;
}
function shoot(g,target,damage,friendly=true){
 g.freeze=0;g.shots.push({x:target.x-(friendly?12:8),dir:1,y:target.y,ttl:2,damage,friendly});K.tick(g);
}
const advance=(g,n)=>{for(let i=0;i<n;i++)K.tick(g);};
test('only a clean first chapter unlocks one thunder duel',()=>{
 for(const deaths of [0,1]){
  const g=showdown(0,{deaths});const leader=g.enemies[0];leader.stun=100;
  shoot(g,leader,999);advance(g,55);
  if(deaths){assert.equal(g.state,'won');assert.ok(!g.secretSeen);continue;}
  assert.equal(g.state,'fight');const boss=g.enemies.find(e=>e.thunder);
  assert.equal(boss.title,'张角');assert.ok(boss.max>leader.max&&boss.mount);
  Object.assign(boss,{x:g.p.x+160,y:g.p.y,cd:0,stun:0,attack:null,turn:0});
  K.tick(g);assert.equal(g.bolts.length,1);const bolt=g.bolts[0];assert.ok(bolt.t>=40);
  g.p.inv=0;advance(g,bolt.t);assert.equal(g.p.hp,g.p.max-26);
  g.p.hp=Math.floor(g.p.max*.6);shoot(g,boss,2000);advance(g,50);assert.equal(g.state,'won');assert.equal(g.secretWon,true);
 }
});
test('a player can leave the marked thunder lane',()=>{
 const g=showdown(0);g.enemies[0].stun=500;g.p.inv=0;
 g.bolts.push({x:g.p.x,y:g.p.y,t:43,damage:26});for(let i=0;i<46;i++)K.tick(g,{x:-1});
 assert.equal(g.p.hp,g.p.max);
});
test('overkill still lets Cao Cao ride out alive and Wen Pin hold the crossing',()=>{
 const g=showdown(5),cao=g.enemies[0],score=g.score,kills=g.kills;
 assert.equal(cao.title,'曹操');shoot(g,cao,2000);assert.equal(cao.hp,Math.ceil(cao.max/2));
 assert.equal(g.score,score);assert.equal(g.kills,kills);assert.ok(cao.mount&&cao.retreat);
 shoot(g,cao,3000);advance(g,65);const guards=g.enemies.filter(e=>e.big);
 assert.equal(guards.length,1);assert.equal(guards[0].title,'文聘');assert.ok(guards[0].mount);
 shoot(g,guards[0],2000);advance(g,50);assert.equal(g.state,'won');assert.equal(g.kills,1);
});
for(const slot of [1,2])test('revive slot '+slot+' while partner fights, retain chapter death and equipment ownership',()=>{
 const g=K.create(0,C.first,317,{secondHero:2});
 const p=slot===1?g.p:g.p2,ally=slot===1?g.p2:g.p;
 p.x=400;ally.x=560;p.inv=0;g.enemies.forEach(e=>e.stun=200);
 shoot(g,p,999,false);assert.equal(p.hp,0);assert.equal(ally.hp,ally.max);assert.equal(g.state,'fight');
 assert.equal(g.deaths,1);assert.ok(g.events.includes('fallen'));const time=g.t;
 const allyHp=ally.hp,enemy=g.enemies[0],allyGear={id:'weapon',slot:ally.slot,owner:ally.id,x:88,y:360,expires:500};g.items.push(allyGear);
 assert.equal(K.revive(g,ally.slot),false);assert.equal(K.revive(g,slot),true);
 const returning=slot===1?g.p:g.p2;
 assert.equal(returning.id,p.id);assert.equal(returning.hp,returning.max);
 assert.ok(returning.inv&&returning.armed&&returning.mount);assert.ok(Math.abs(returning.x-ally.x)<=45);
 assert.equal(g.reserves,1);assert.ok(!K.revive(g,slot));assert.equal(g.reserves,1);assert.ok(g.items.includes(allyGear));
 assert.equal(g.t,time);assert.equal(g.score,317);assert.equal(g.deaths,1);assert.equal(ally.hp,allyHp);assert.equal(g.enemies[0],enemy);
});
test('equipped foot techniques retain the polearm throughout all phases',()=>{
 for(const i of [0,1,2]){
  const p=K.create(i,C.first).p;p.mount=0;const a=K.move(i,'signature');p.attack=a;
  for(a.t=0;a.t<a.startup+a.active+a.recovery;a.t++)assert.equal(S.plan(p)[0].id,p.id);
 }
});

test('every chapter telegraphs a distinct opening and the five spear officers draw their own grip frames',()=>{
 const F=require('../src/poses').frames,starts=new Set(),keys=new Set();
 for(let i=0;i<C.chapters.length;i++){
  const g=showdown(i);
  if(i===5){shoot(g,g.enemies[0],9999);advance(g,65);}
  const e=g.enemies.find(unit=>unit.big);
  Object.assign(e,{x:g.p.x+85,y:g.p.y,cd:0,stun:0,turn:0,attack:null});
  K.tick(g);const a=e.attack;starts.add(a.mode);
  for(const mount of [0,650])for(const t of [a.startup-1,a.startup+2]){
   const p=S.plan({...e,mount,attack:{...a,t}}).at(-1);
   if(!S.hasOfficerForm(e.portrait))continue;
   const m=F[p.id][p.i];assert.equal(p.id,mount?'strokes':'officer-forms');assert.equal(m.owner,e.look);keys.add(p.id+'/'+p.i);
   assert.ok(Math.hypot(m.grip[0]-m.otherWrist[0],m.grip[1]-m.otherWrist[1])>22);
   assert.ok(Math.abs(m.gear-m.propLength)<1&&m.propLength>=180);
  }
 }
 // Yang Ling is now the advance commander at Changsha.
 const advanceGuard=K.create(0,19);advanceGuard.zone=2;advanceGuard.locked=false;advanceGuard.enemies=[];advanceGuard.p.x=K.stages[19].origins[3]+290;K.tick(advanceGuard);
 const yang=advanceGuard.enemies.find(e=>e.title==='杨龄');
 for(const mount of [0,650])for(const t of [19,22]){const p=S.plan({...yang,mount,attack:{mode:'lunge',startup:20,t,active:9}}).at(-1);keys.add(p.id+'/'+p.i);}
 assert.equal(starts.size,11);assert.equal(keys.size,20);
});
test('Li Dian answers a frontal hit during his tell and Liu Xun plants his guard',()=>{
 const g=showdown(2),li=g.enemies[0];
 Object.assign(li,{x:g.p.x+64,y:g.p.y,cd:0,mount:0});
 K.tick(g);assert.equal(li.attack.mode,'counter');
 shoot(g,li,10);assert.equal(li.attack.t,li.attack.startup-3);
 const defense=showdown(9),xun=defense.enemies[0];
 Object.assign(xun,{x:defense.p.x+64,y:defense.p.y,cd:0,mount:0});
 K.tick(defense);assert.equal(xun.attack.mode,'gate');
 const health=xun.hp,x=xun.x;shoot(defense,xun,10);assert.equal(health-xun.hp,4);
 advance(defense,40);assert.equal(xun.x,x);
});
test('Zhang Liao leaves a visible gap before the separately aimed second cut',()=>{
 const g=showdown(6),e=g.enemies[0];
 Object.assign(e,{x:g.p.x+64,y:g.p.y,cd:0});
 K.tick(g);const a=e.attack;assert.equal(a.mode,'twincut');assert.ok(a.secondAim);
 const first=S.plan({...e,attack:{...a,t:a.startup+2}})[1];
 const second=S.plan({...e,attack:{...a,t:a.startup+12}})[1];assert.notEqual(first.i,second.i);
 a.done=true;a.t=a.startup+7;g.p.inv=0;const hp=g.p.hp;
 advance(g,4);assert.equal(hp,g.p.hp);assert.equal(a.done,false);assert.equal(a.aim,a.secondAim);
});
