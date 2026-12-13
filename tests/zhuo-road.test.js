const test=require('node:test'),assert=require('node:assert/strict');
const K=require('../src/engine'),campaign=require('../src/annals'),Duel=require('../src/duel');
const pilot=require('./pilot');
const stage=campaign.first,road=K.stages[stage].origins;

function cross(g,index){
 for(const p of K.party(g))p.x=road[index]+285;
 K.tick(g);
 assert.equal(g.zone,index);
}
function arena(index,hero=0,options={}){
 const g=K.create(hero,stage,0,options);
 g.zone=index-1;g.enemies=[];g.locked=false;
 cross(g,index);
 return g;
}
function advance(g,frames){
 for(let i=0;i<frames;i++)K.tick(g);
}

test('the rear column halts at a contested bridge and clears it only after both waves',()=>{
 const g=arena(3),start=g.bridge;
 Object.assign(g.enemies[0],{x:start+95,stun:90});
 advance(g,10);assert.equal(g.bridge,start);assert.equal(g.blocked,true);
 g.enemies=[];K.tick(g);
 assert.ok(g.relief);assert.ok(g.enemies.every(e=>e.x>g.bridge));assert.ok(g.locked);
 g.enemies=[];advance(g,30);
 assert.ok(g.bridge>start);assert.ok(g.locked);
 advance(g,215);assert.equal(g.locked,false);
 cross(g,4);assert.equal(g.beacon.time,420);
});

test('P2 can silence the alarm on its last active tick even after clearing the watch',()=>{
 const g=arena(4,0,{secondHero:2}),b=g.beacon;
 g.enemies=[];g.freeze=12;advance(g,12);assert.equal(b.time,420);
 Object.assign(g.p2,{x:b.drum.x-70,y:b.drum.y,face:1});
 K.tick(g,{},{a:true});
 assert.equal(g.locked,false);
 b.time=g.p2.attack.startup;
 advance(g,b.time);assert.equal(b.state,'silenced');assert.equal(g.score,200);
 advance(g,60);assert.equal(g.score,200);
 cross(g,5);
 const chief=g.enemies[0];assert.equal(chief.title,'程远志');assert.equal(g.enemies.length,1);
 assert.notEqual(Duel.next({...chief,turn:1}).mode,'call');
});

test('breaking the drum from range counts, but a late break cannot recall the guard',()=>{
 for(const late of [false,true]){
  const g=arena(4,3),b=g.beacon;
  g.enemies=[];g.p.y=b.drum.y;g.p.face=1;
  if(late)advance(g,b.time);
  K.tick(g,{a:true});advance(g,70);
  assert.equal(b.drum.id,'tally');
  assert.equal(b.state,late?'raised':'silenced');
  cross(g,5);
  assert.equal(g.enemies.length,late?2:1);
  if(late)assert.equal(Duel.next({...g.enemies[0],turn:1}).mode,'call');
 }
});

test('a shared continue preserves the beacon clock and bypassing it still alerts the camp',()=>{
 const g=arena(4,0,{secondHero:2}),b=g.beacon;
 advance(g,40);const remaining=b.time;
 g.state='lost';K.resume(g);assert.equal(b.time,remaining);
 g.enemies=[];K.tick(g);cross(g,5);
 assert.equal(b.state,'raised');assert.equal(g.enemies.length,2);
 assert.equal(g.reserves,1);
});

test('the challenge frames both sides even when the riders have outrun the camera',()=>{
 const g=arena(4,0,{secondHero:2,narrative:true});
 g.enemies=[];K.tick(g);g.cam=road[4]+250;
 cross(g,5);
 assert.equal(g.opening.kind,'challenge');
 for(const person of [...K.party(g),...g.enemies]){
  const x=person.x-g.cam;
  assert.ok(x>=140&&x<=820);
 }
 K.skipOpening(g);assert.equal(g.cam,g.endX);
});

test('riderless horses leave the duel clear while the players can still remount at separate posts',()=>{
 const g=arena(5,0,{secondHero:2});
 g.enemies=[];g.locked=false;
 g.items.push({id:'horse',x:road[5]+430,y:367});
 K.tick(g,{b:true,y:1},{b:true,y:1});advance(g,330);
 const horses=g.items.filter(o=>o.id==='horse');
 assert.equal(horses.length,2);assert.ok(horses.every(h=>h.parked&&h.fromPlayer));
 assert.ok(Math.abs(horses[0].x-horses[1].x)>600);
 for(const h of horses)Object.assign(h.slot===1?g.p:g.p2,{x:h.x,y:h.y});
 K.tick(g,{a:true},{a:true});assert.ok(g.p.mount&&g.p2.mount);
});

test('a full input-only run reaches the hidden duel, aftermath and next chapter in order',()=>{
 const g=K.create(2,stage,0,{opening:true});
 const visited=new Set(),scenes=new Set(),officers=new Set();
 for(let i=0;i<16000&&g.state!=='won';i++){
  if(g.opening)scenes.add(g.opening.kind);
  else visited.add(g.zone);
  for(const e of g.enemies)if(e.title)officers.add(e.title);
  if(g.state==='lost')K.resume(g);
  K.tick(g,pilot(g));
 }
 assert.deepEqual([...visited],[0,1,2,3,4,5]);
 assert.deepEqual([...officers],['邓茂','程远志','张角']);
 assert.deepEqual([...scenes],['opening','challenge','ending']);
 assert.ok(g.secretWon);assert.equal(g.state,'won');
 const p=campaign.settle(campaign.profile(null),0,g.score,g.p.id,false);
 assert.ok(campaign.available(p,1).includes('zhang'));assert.equal(campaign.chapters[1].name,'三英战吕布');
});
