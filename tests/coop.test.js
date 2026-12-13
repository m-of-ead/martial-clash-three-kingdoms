const test=require('node:test'),assert=require('node:assert/strict'),K=require('../src/engine'),pilot=require('./pilot');
const duo=(a=0,b=2)=>K.create(a,12,0,{secondHero:b});
test('independent motion, attacks and hitstop input buffers',()=>{
 const g=duo();g.enemies.forEach(e=>e.stun=500);const {p,p2}=g;
 const a=p.x,b=p2.x;K.tick(g,{x:-1},{x:1});assert.ok(p.x<a&&p2.x>b);
 g.freeze=2;K.tick(g,{sigPress:true},{aPress:true});K.tick(g);K.tick(g);
 assert.equal(p.attack.type,'wave');assert.equal(p2.attack.type,'normal');
 assert.equal(p.attack.aim.dir,-1);assert.equal(p2.attack.aim.dir,1);
});
test('partner can defeat an enemy and does not damage the first player',()=>{
 const g=duo(),e=g.enemies[0];g.enemies=[e];g.p.x=600;g.p2.x=310;
 Object.assign(e,{x:388,y:g.p2.y,stun:100,hp:1});K.tick(g,{}, {a:true});
 for(let i=0;i<30;i++)K.tick(g);assert.equal(e.hp,0);assert.equal(g.kills,1);assert.equal(g.p.hp,g.p.max);
});
test('two slots cannot occupy the same hero on entry or drop-in',()=>{
 const g=duo(0,0);assert.ok(!g.p2);assert.equal(K.join(g,0),false);assert.equal(K.join(g,2),true);
});
test('only the owning player can recover a dropped weapon',()=>{
 const g=duo();g.p.armed=g.p2.armed=false;g.p.mount=g.p2.mount=0;
 g.p.x=g.p2.x=300;g.p.y=g.p2.y=365;g.items=[{id:'weapon',owner:'zhang',slot:2,x:303,y:365,expires:200}];
 K.tick(g,{x:1},{x:1});assert.equal(g.p.armed,false);assert.equal(g.p2.armed,true);
});
test('a surviving partner can advance and both return on a shared continue',()=>{
 const g=duo();g.p.hp=0;g.enemies=[];g.relief=true;g.locked=false;g.p2.x=K.stages[g.stage].origins[1]+282;K.tick(g);
 assert.equal(g.zone,1);assert.equal(g.state,'fight');
 g.p2.inv=0;g.p2.hp=1;g.shots.push({x:g.p2.x-8,y:g.p2.y,dir:1,ttl:3,damage:35});K.tick(g);
 assert.equal(g.state,'lost');K.resume(g);assert.equal(g.state,'fight');assert.equal(g.reserves,1);
 for(const p of K.party(g)){assert.equal(p.hp,p.max);assert.ok(p.mount&&p.armed);}
});
test('two living players progress together through every story chapter',()=>{
 for(let stage=12;stage<K.stages.length;stage++){
  const g=K.create(0,stage,0,{secondHero:2});
  for(let i=0;i<60000&&g.state==='fight';i++){
   K.tick(g,pilot(g),pilot({...g,p:g.p2,hero:2}));
   for(const p of K.party(g))if(p.hp)assert.ok(p.x>=g.cam-1&&p.x<=g.cam+961,'both players visible '+stage);
  }
  assert.equal(g.state,'won',K.stages[stage].name);
 }
});
test('mid-battle join keeps the encounter and the shared supply intact',()=>{
 const g=K.create(0,12);for(let j=0;j<15;j++)K.tick(g);
 const before=[g.zone,g.t,g.score,g.p.hp,g.enemies[0].hp];
 assert.equal(K.join(g,1),true);assert.equal(K.join(g,3),false);
 assert.deepEqual([g.zone,g.t,g.score,g.p.hp,g.enemies[0].hp],before);
});
test('reinforcements choose a different row behind the player or take an open side at either boundary',()=>{
 for(const stage of [12,13,20])for(const x of [42,480,900])for(const y of [297,371,440])for(const face of [-1,1]){
  const g=K.create(2,stage);g.t=60;
  Object.assign(g.p,{x,y,face});
  const before={...g.p};
  assert.ok(K.join(g,0));
  assert.deepEqual(g.p,before);
  assert.ok(Math.abs(g.p2.x-x)>=172);
  assert.equal(Math.abs(g.p2.y-y),40);
  assert.equal(g.p2.face,face);
  assert.ok(g.p2.x>=48&&g.p2.x<=894&&g.p2.y>=297&&g.p2.y<=440);
 }
 const g=K.create(0,12);g.t=90;
 Object.assign(g.p,{x:500,y:375,face:1});
 g.enemies=[{x:302,y:335,hp:30}];K.join(g,2);
 assert.ok(g.p2.x<g.p.x);assert.ok(g.p2.y>g.p.y);
});
test('each revival stays next to the surviving rider in a different lane even when surrounded',()=>{
 for(const slot of [1,2])for(const x of [42,882,450])for(const y of [297,369,440]){
  const g=duo(),ally=slot===2?g.p:g.p2;
  Object.assign(ally,{x,y});(slot===1?g.p:g.p2).hp=0;
  g.enemies=[{hp:20,x:x<450?x+110:x-110,y:y<370?y+70:y-70}];
  assert.ok(K.revive(g,slot));
  const dist=Math.abs(g.p.x-g.p2.x);
  assert.ok(dist>=32&&dist<=45);assert.equal(Math.abs(g.p.y-g.p2.y),70);
  assert.equal(ally.x,x);assert.equal(ally.y,y);
 }
});
test('a simultaneous continue restores both horses and clears a shared fall point',()=>{
 const g=duo();g.state='lost';
 for(const p of K.party(g))Object.assign(p,{hp:0,mount:0,x:330,y:433});
 K.resume(g);assert.equal(g.p.x,330);
 assert.ok(Math.abs(g.p.x-g.p2.x)>170);assert.equal(Math.abs(g.p.y-g.p2.y),40);
 assert.ok(g.p.mount&&g.p2.mount);assert.equal(g.reserves,1);
});
test('mounted partners can cross freely in the road, then brake separately at either sealed boundary',()=>{
 for(const d of [-1,1])for(const slot of [1,2]){
  const g=duo(),a=slot===1?g.p:g.p2,b=slot===1?g.p2:g.p;
  const edge=d>0?900:42;
  g.enemies.forEach(e=>e.stun=2000);
  Object.assign(a,{x:edge,y:359,face:d});Object.assign(b,{x:edge-d*230,y:359,face:d});
  const tick=u=>K.tick(g,slot===1?{}:u,slot===1?u:{});
  for(let i=0;i<40;i++)tick({x:d});
  assert.equal(a.x,edge);assert.equal(Math.abs(b.x-a.x),140);
  const stride=b.stride;
  tick({x:d});assert.equal(b.walk,0);assert.equal(b.stride,stride);
  tick({x:d,y:1});assert.ok(Math.abs(b.x-a.x)<140&&b.y>a.y);
  Object.assign(a,{x:480});Object.assign(b,{x:480-d*10});
  for(let i=0;i<6;i++)tick({x:d});
  assert.ok((b.x-a.x)*d>0);
 }
});
test('onward movement stays open when the encounter ends',()=>{
 const g=duo();g.enemies=[];g.relief=true;g.locked=false;
 Object.assign(g.p,{x:899,y:363});Object.assign(g.p2,{x:755,y:363});
 for(let i=0;i<18;i++)K.tick(g,{x:1},{x:1});
 assert.ok(g.p.x>900&&g.p2.x>810);
});
test('pushing into walls or the camera tether cannot play walking poses or footfalls',()=>{
 for(const mount of [0,650]){
  const g=K.create(0,12);g.enemies.forEach(e=>e.stun=500);
  Object.assign(g.p,{x:42,y:440,mount,stride:45});
  for(let i=0;i<40;i++)K.tick(g,{x:-1,y:1});
  assert.equal(g.p.walk,0);assert.equal(g.p.stride,45);
  K.join(g,2);Object.assign(g.p2,{x:802,mount,stride:137});
  for(let i=0;i<20;i++)K.tick(g,{}, {x:1});
  assert.equal(g.p2.walk,0);assert.equal(g.p2.stride,137);
  K.tick(g,{}, {x:-1});assert.ok(g.p2.stride>137);
 }
});
