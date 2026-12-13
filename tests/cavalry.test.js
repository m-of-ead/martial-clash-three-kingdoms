const test=require('node:test'),assert=require('node:assert/strict'),K=require('../src/engine'),S=require('../src/staging'),F=require('../src/poses').frames;
function encounter(hero,dir,mounted,back){
 const g=K.create(hero,12),p=g.p;
 p.x=465;p.face=dir;g.items=[];const e=g.enemies[0];
 Object.assign(e,{id:mounted?'dun':'guard',mount:mounted?650:0,stun:300,x:p.x+(back?-dir:dir)*(hero===3?215:83),y:p.y,hp:100,max:100});
 g.enemies=[e];return g;
}
for(const dir of [-1,1])for(const saddle of [0,650])for(let h=0;h<6;h++){
 test(K.heroes[h].name+' reverse strike '+dir+' target saddle '+saddle,()=>{
  const g=encounter(h,dir,saddle,true),p=g.p,e=g.enemies[0];
  for(let i=0;i<4;i++)K.tick(g,{x:dir});
  K.tick(g,{x:-dir});K.tick(g,{x:-dir,a:true});
  const a=p.attack;assert.equal(a.aim.back,true);assert.equal(a.aim.dir,-dir);assert.equal(a.aim.level,!!saddle);
  while(a.t<a.startup&&p.attack)K.tick(g,{x:-dir});
  const [horse,rider]=S.plan(p);assert.equal(p.face,dir);assert.equal(horse.joint,undefined);
  if(rider.id==='hero-cuts'){
   const pose=F[rider.id][rider.i];assert.ok(pose.contact[0]<pose.grip[0]);
   if(pose.propLength)assert.equal(pose.propLength,K.gear[h].length);
  }else {assert.equal(rider.joint.turn,-1);assert.equal(rider.joint.pitch===0,!!saddle);}
  assert.ok(!K.touches(p,{x:p.x+dir*60,y:p.y,mount:saddle},a));
  for(let n=0;n<70&&e.hp===100;n++)K.tick(g);
  assert.ok(e.hp<100);assert.equal(p.face,dir);
 });
}
test('ordinary reverse hold turns and attack from a standstill follows chosen facing',()=>{
 const g=encounter(1,1,0,false);K.tick(g,{x:1});
 for(let i=0;i<12;i++)K.tick(g,{x:-1});
 assert.equal(g.p.face,-1);K.tick(g,{a:true});assert.equal(g.p.attack.aim.back,false);
 const fresh=encounter(1,1,0,false);K.tick(fresh,{x:-1,a:true});assert.equal(fresh.p.face,-1);assert.equal(fresh.p.attack.aim.dir,-1);
});
test('all campaign chiefs enter mounted and retain armour after being unseated',()=>{
 for(let stage=0;stage<K.stages.length;stage++){
  const g=K.create(0,stage),s=K.stages[stage];g.zone=g.last-1;g.enemies=[];g.locked=false;
  g.p.x=g.endX+290;K.tick(g);const e=g.enemies.find(e=>e.big);
  assert.ok(e?.mount,s.name);const [horse,rider]=S.plan(e);
  assert.equal(horse.id,'horse');assert.ok(F[rider.id][3].crop);
  const look=e.look||e.id,model=F[rider.id][rider.i];
  assert.equal(model.owner||rider.id.replace(/-seat$/,''),look);
  e.mount=0;const foot=S.plan(e)[0];assert.equal(F[foot.id][foot.i].owner||foot.id,look);assert.ok(!g.enemies.filter(o=>!o.command&&!o.big).some(o=>o.mount));
 }
});
test('Zhang and Guan share every horse gait and Zhang sits lower in each corresponding pose',()=>{
 for(let h=0;h<8;h++)for(let f=0;f<6;f++){
  const guan=S.mounted(h,f),zhang=S.mounted(h,f,0,0,'zhang-seat');
  assert.deepEqual(guan[0],zhang[0]);
  assert.ok(Math.abs(F['zhang-seat'][f].face[1]-F.rider[f].face[1]-8)<.1);
  assert.equal(F['zhang-seat'][f].propLength,260);
 }
 const g=K.create(2,12);K.tick(g,{y:1,b:true});assert.ok(g.items.some(o=>o.fromPlayer&&o.id==='horse'));
 for(let i=0;i<60;i++)K.tick(g);K.tick(g,{a:true});assert.deepEqual(S.plan(g.p)[0],S.mounted(0)[0]);
});

test('both player slots keep the same whole rider across a full mounted attack',()=>{
 for(const [index,hero] of K.heroes.entries()){
  const g=K.create(index===0?2:0,12,0,{secondHero:index});
  for(const actor of [g.p,g.p2]){
   const original=actor.id,rest=S.plan(actor)[1],base=F[rest.id][rest.i];
   assert.equal(base.owner,original);assert.equal(rest.id,'strokes');
   for(const back of [false,true])for(const level of [false,true]){
    const a={type:'normal',t:0,startup:7,active:8,recovery:10,missile:original==='huang'};
    a.aim=S.mountedAim(actor,a,{x:actor.x+(back?-95:95),y:actor.y,mount:level?650:0},back);
    for(let t=0;t<25;t++){
     const [horse,rider]=S.plan({...actor,attack:{...a,t}}),m=F[rider.id][rider.i];
     assert.equal(horse.id,'horse');assert.equal(m.owner,original);
     assert.equal(m.bootY,base.bootY);assert.equal(rider.joint,undefined);
     if(m.study===base.study)assert.equal(m.studyScale,base.studyScale);
    }
   }
  }
 }
});
