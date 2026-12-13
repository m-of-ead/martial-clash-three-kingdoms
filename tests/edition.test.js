const test=require('node:test'),assert=require('node:assert/strict');
const K=require('../src/engine'),A=require('../src/staging'),F=require('../src/poses').frames;
const Village=require('../src/village'),Locale=require('../src/localization'),Culture=require('../src/culture');
test('every hero plays six complete forward paintings at one scale in either player slot',()=>{
 for(const [h,hero] of K.heroes.entries())for(const slot of [1,2]){
  const g=slot===1?K.create(h,12):K.create(h===0?2:0,12,0,{secondHero:h});
  const p=slot===1?g.p:g.p2,poses=new Set();
  const a=K.move(h,'normal',0,true);a.aim=A.mountedAim(p,a,null);
  for(let t=0;t<=a.startup+a.active+a.recovery;t++){
   const [horse,person]=A.plan({...p,attack:{...a,t}});
   assert.equal(person.id,'strokes');assert.equal(horse.id,'horse');
   const m=F.strokes[person.i];poses.add(m.step);
   assert.equal(m.owner,hero.id);assert.equal(person.pitch,undefined);
   assert.equal(m.studyScale,F.strokes.find(f=>f.owner===hero.id).studyScale);
   if(t===a.startup){assert.equal(m.step,3);assert.ok(a.aim.line[1][1]>a.aim.line[0][1]);}
  }
  assert.equal(poses.size,6);
 }
});
test('the whole village departs independently before either party can enter combat',()=>{
 const solo=K.create(0,12,0,{opening:true}),duo=K.create(0,12,0,{opening:true,secondHero:2});
 const seen=new Map(),u={a:true,x:1,b:true};
 for(let t=0;t<60*40&&solo.opening;t++){
  const {people}=solo.opening;
  assert.deepEqual(solo.opening,duo.opening);
  assert.equal(solo.t,0);assert.equal(duo.t,0);assert.equal(solo.score,0);
  if(people.length)assert.equal(solo.enemies.length,0);
  for(const {id,m} of people){
   if(!seen.has(id))seen.set(id,new Set());
   seen.get(id).add(m.step);
  }
  K.tick(solo);K.tick(duo,u,u);
 }
 assert.equal(seen.size,9);
 for(const [id,poses] of seen)assert.equal(poses.size,6,id);
 assert.equal(solo.opening,null);assert.ok(solo.enemies.length>0);
 assert.deepEqual(solo.enemies,K.create(0,12).enemies);
 K.tick(solo);assert.equal(solo.t,1);
});
test('skipping in either phase, including twice, gives the same first wave',()=>{
 const base=K.create(2,12);
 for(const wait of [false,true]){
  const g=K.create(2,12,0,{opening:true});
  if(wait)while(!g.opening.entry)K.tick(g);
  K.skipOpening(g);K.skipOpening(g);
  assert.deepEqual(g.enemies,base.enemies);assert.deepEqual(g.p,base.p);
  assert.equal(g.t,0);assert.equal(g.opening,null);
 }
 assert.equal(K.create(0,13,0,{opening:true}).opening,undefined);
 assert.equal(base.opening,undefined);
});
test('all civilian studies share the soldiers’ adult scale, one scale per gait and an adult-sized door',()=>{
 const reference=-F.guard[0].face[1];
 for(const frames of Object.values(Village.clips).filter(row=>row[0].face)){
  assert.equal(frames.length,6);
  assert.equal(new Set(frames.map(m=>m.scale)).size,1);
  const heights=frames.map(m=>-m.face[1]);
  assert.ok(Math.min(...heights)>reference*.88 && Math.max(...heights)<reference*1.12);
  assert.ok(Math.max(...heights)-Math.min(...heights)<7);
 }
 const building=Village.clips.store[0];
 assert.ok(building.sill[1]-building.lintel[1]>=170);
 assert.ok(building.crop[3]/building.density*Village.store.scale>1.65*152);
});
test('the rolling wheel and push handle meet the ground and hand on every step',()=>{
 const cart=Village.clips.cart[0],wheel=Village.clips.wheel[0];
 assert.equal(wheel.crop[2],wheel.crop[3]);
 assert.equal(wheel.crop[3]/wheel.density,2*wheel.radius);
 const dx=cart.handle[0]-cart.axle[0],dy=cart.handle[1]-cart.axle[1];
 for(const m of Village.clips.porter){
  const {radius,offset,angle,spin}=Village.cartPose(m,28);
  assert.ok(Math.abs(dx*Math.cos(angle)-dy*Math.sin(angle)+offset)<.01);
  assert.ok(Math.abs(dx*Math.sin(angle)+dy*Math.cos(angle)-radius-m.hand[1])<.01);
  assert.equal(radius*spin,28);
 }
});
test('all front-mounted pictures support high-density displays and Guan’s exposed blade keeps its reach',()=>{
 for(const m of F.strokes){
  assert.ok(m.density>=(K.heroes.some(h=>h.id===m.owner)?2:1.5));
  if(m.owner==='guan'){
    assert.equal(m.propLength,F['guan-ready'][0].propLength);
    assert.ok(Math.hypot(m.contact[0]-m.grip[0],m.contact[1]-m.grip[1])>=130);
  }
 }
});
test('offline locale packs and optional field notes cover all three source layers',()=>{
 for(const k of ['intro','flight','stand','skip','after','notes'])for(const lang of Locale.languages)assert.notEqual(Locale.text(k,lang),k);
 assert.equal(Locale.text('intro','future'),Locale.text('intro','zh-Hans'));
 assert.equal(new Set(Culture.records.map(r=>r.id)).size,Culture.records.length);
 assert.deepEqual(new Set(Culture.records.map(r=>r.layer)),new Set(['history','novel','original']));
 for(const r of Culture.records.filter(r=>r.layer!=='original'))assert.match(Culture.sources[r.source][1],/^https:/);
});
