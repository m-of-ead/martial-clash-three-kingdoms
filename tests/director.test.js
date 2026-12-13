const test=require('node:test'),assert=require('node:assert/strict');
const D=require('../src/director'),K=require('../src/engine');
test('the order uses complete rider poses over the one registered saddle',()=>{
 const art=require('../src/staging');
 const o={id:'yan',face:-1,title:'程远志',portrait:0,hp:100,mount:650};
 const horse=art.plan(o)[0];
 const frames=new Set();
 for(let t=0;t<180;t++){
  const [mount,rider]=art.plan({...o,attack:{mode:'signal',t}});
  assert.deepEqual(mount,horse);
  assert.equal(rider.id,'command-cuts');
  frames.add(rider.i);
  assert.ok([rider.x,rider.y,rider.w,rider.h].every(Number.isFinite));
 }
 assert.deepEqual([...frames],[0,1,4,5]);
});
test('the illustrated reel across four sequences lead into five live cues; all three parties hand off once',()=>{
 for(const [hero,secondHero] of [[0,null],[2,null],[0,2]]){
  const g=K.create(hero,12,0,{opening:true,secondHero}),seen=new Map();
  let ticks=0;
  for(;g.opening&&ticks<2200;ticks++){
   const c=D.cue(g.opening,K.party(g));
   if(!seen.has(c.id))seen.set(c.id,c.line);
   K.tick(g,{x:1,a:true},{a:true});
  }
  assert.equal(ticks,1965);assert.equal(ticks,D.openingLength*60);assert.equal(g.t,0);assert.equal(g.enemies.length,2);
  assert.deepEqual([...seen.keys()],['P01','P02','P03','P04','C01','C02','C03','C04','C05']);
  assert.match(seen.get('C04'),secondHero===2?/云长、翼德/:hero===2?/翼德开路/:/云长破阵/);
  assert.equal(g.cam,0);assert.equal(g.p.hp,g.p.max);
 }
});
test('skipping challenge and epilogue preserves encounter and settles just once',()=>{
 const g=K.create(0,12,0,{opening:true});K.skipOpening(g);const wave=g.enemies;
 g.opening=D.start('challenge');K.skipOpening(g);assert.equal(g.enemies,wave);
 g.opening=D.start('ending');K.skipOpening(g);K.skipOpening(g);assert.equal(g.state,'won');
 assert.equal(g.events.filter(e=>e==='win').length,1);
});

test('co-op takes control without stacking both horses at the village gate',()=>{
 const g=K.create(0,12,0,{opening:true,secondHero:2});
 while(g.opening)K.tick(g);
 assert.ok(g.p2.x-g.p.x>=190&&g.p.y-g.p2.y>30);
 assert.ok(g.p.mount&&g.p2.mount);
});

const vm=require('node:vm'),fs=require('node:fs');
const art={overture:{width:2880,height:1920},horse:{},'village-props':{},strokes:{},'chapter-cast':{}};
const calls=[],scales=[];
function context(){
 return new Proxy({
  drawImage:(...args)=>calls.push(args),scale:(...args)=>scales.push(args),
  createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})
 },{get:(o,k)=>k in o?o[k]:(()=>{})});
}
const painter=vm.runInNewContext(fs.readFileSync(require.resolve('../src/first-chapter'),'utf8')+';FirstChapter',{
 Director:D,StageArt:require('../src/staging'),Poses:require('../src/poses'),Village:require('../src/village'),
 document:{createElement:()=>({getContext:context})},ChapterCast:vm.runInNewContext(fs.readFileSync(require.resolve('../src/chapter-cast'),'utf8')+';ChapterCast')
});
function at(t){
 calls.length=scales.length=0;
 painter.drawComic(context(),art,{t:Math.round(t*60)});
 return calls.filter(row=>row[0]===art.overture);
}
function tiles(t){
 return at(t).map(([,x,y])=>Math.floor(x/960)+3*Math.floor(y/480));
}
test('all illustrated frames use the common scale, without shearing faces or widening an actor',()=>{
 assert.equal(D.titleLength,18.75);
 for(let frame=0;frame<1125;frame++){
  const shots=at(frame/60);
  assert.ok(shots.length,'empty frame '+frame);
  for(const [,x,y,w,h,,dy,dw,dh] of shots){
   assert.ok(Number.isFinite(dy)&&w===dw&&h===dh,'bad atlas mapping at tick '+frame);
   assert.ok(x>=0&&x+w<=art.overture.width&&y>=0&&y+h<=art.overture.height);
  }
  for(const [x,y] of scales)assert.equal(Math.abs(x),Math.abs(y));
 }
});
test('the mallet hits the illustrated drum in time and roll height exposes the notice without stretch',()=>{
 assert.equal(tiles(.8)[0],0);
 assert.equal(tiles(3.1)[0],1);
 assert.deepEqual(tiles(4.5),[2,8]);
 const paper=t=>at(t).find(row=>row[1]===1940&&row[2]===968);
 assert.equal(tiles(5.7)[0],3);assert.equal(tiles(7.45)[0],4);
 assert.equal(tiles(9.25)[0],5);
 assert.ok(paper(9)[4]<paper(9.28)[4]);
 assert.ok(paper(9.28)[4]<paper(9.54)[4]);assert.equal(paper(9.54)[4],430);
 assert.equal(paper(9.54)[4],paper(10.75)[4]);
});
test('three names displace the gate, three riders run, the title is clear before the camp',()=>{
 assert.deepEqual(tiles(11.74),[11]);
 assert.deepEqual(D.portraitBeats,[12.72,13.17,13.62]);
 for(const t of [...D.portraitBeats,14.38]){
  assert.ok(tiles(t).includes(6));assert.ok(!tiles(t).includes(5),'duplicate Liu Bei at '+t);
 }
 const frames=new Set(),steps=new Set();
 for(let frame=888;frame<932;frame++){
  assert.ok(tiles(frame/60).includes(7));
  const horses=calls.filter(v=>v[0]===art.horse);
  assert.equal(horses.length,3);
  for(const row of horses)frames.add(row.slice(1,5).join());
  for(const row of calls.filter(v=>v[0]===art['village-props']))steps.add(row.slice(1,5).join());
 }
 assert.ok(frames.size>=5);assert.ok(steps.size>=15);
 assert.deepEqual(tiles(17.9),[10,9]);
 assert.equal(D.sequences.opening[4][0],'C01');
 assert.equal(D.titleHit,16.5);
 const sub=t=>D.titleCaptions.filter(([s])=>s<=t).at(-1)[1];
 assert.equal(sub(10.25),'');assert.equal(sub(11.74),'爹背着我往外跑。');
 assert.doesNotMatch(sub(12.72),/跑/);
 assert.equal(sub(15.3),'迎了上去。');assert.equal(sub(16.5),'');
});
test('orders, answering voices and timeline follow both players including reverse order and free challenge',()=>{
 for(const [ids,at,l1,l2,by] of [
   [['guan'],0,/云长破阵/,/大哥放心/,'关羽'],
   [['zhang'],43.25,/翼德开路/,/且看俺的/,'张飞'],
   [['guan','zhang'],48.25,/云长、翼德/,/驾/,'关羽 · 张飞'],
   [['zhang','guan'],48.25,/云长、翼德/,/驾/,'关羽 · 张飞'],
   [['guan','huang'],53.25,/诸位将军/,/护住乡亲/,'义兵出阵'],
   [['wei'],53.25,/诸位将军/,/跟我上/,'义兵出阵']
 ]){
  const party=ids.map(id=>({id})),plan=D.audioPlan('opening',party),c=D.start();
  c.index=7;assert.match(D.cue(c,party).line,l1);
  c.index=8;assert.match(D.cue(c,party).line,l2);
  assert.equal(D.cue(c,party).speaker,by);
  assert.deepEqual(plan,at?[[0,27.75],[at,5]]:[[0,32.75]]);
 }
 for(const kind of ['opening','ending','challenge']){
  assert.equal(D.audioPlan(kind,[{id:'zhang'}]).reduce((s,r)=>s+r[1],0),
    D.sequences[kind].reduce((s,r)=>s+r[1],0));
 }
 assert.deepEqual(D.audioPlan('ending'),[[32.75,7]]);
 assert.deepEqual(D.audioPlan('challenge'),[[39.75,3.5]]);
});
