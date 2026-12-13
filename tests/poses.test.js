const test=require('node:test'),assert=require('node:assert/strict'),K=require('../src/engine'),P=require('../src/poses'),S=require('../src/staging');
const ids=S.cast.filter(([id])=>P.frames[id].length===12).map(x=>x[0]),near=(a,b,t=.02)=>assert.ok(Math.abs(a-b)<=t,JSON.stringify([a,b,t]));
test('battle portraits stay in their own panels at both densities',()=>{
 for(const [w,h] of [[500,281],[1000,562]]){
  for(let i=0;i<8;i++){
   const [x,y,s,t]=S.panelFace({width:w*2,height:h*4},i);
   const l=x-i%2*w,top=y-(i>>1)*h;
   assert.ok(l>0&&top>0&&l+s<w&&top+t<h&&s===t);
   if(i===6){near((l+s*.5)/w,.825,.002);near((top+t*.421)/h,.273,.002)}
  }
 }
});
test('rider cache copies complete cells, reuses them, and releases offstage casts',()=>{
 const copies=[],art={strokes:{}};
 const prev=global.document;
 try{
  global.document={createElement(){return {getContext(){return {drawImage(...args){copies.push(args)}}}}}};
  S.prepareRiders(art,['guan','guan','yan',null]);
  assert.equal(art.riders.size,10);assert.equal(copies.length,10);
  for(const [pose,cell] of art.riders){
   const [,,w,h]=pose.crop;
   assert.deepEqual([cell.width,cell.height],[w,h]);
   assert.ok(copies.some(([image,...args])=>image===art.strokes&&String(args)===String([...pose.crop,0,0,w,h])));
  }
  S.prepareRiders(art,['zhang','guan']);
  assert.equal(copies.length,16);assert.equal(art.riders.size,12);
  S.prepareRiders(art,[]);assert.equal(art.riders.size,0);
 }finally{if(prev)global.document=prev;else delete global.document}
});
for(let id of ids)test('body scale and floor '+id,()=>{
 let m=P.frames[id];assert.equal(m.length,12);
 for(let [i,v] of m.entries()){
  near(v.trunk/m[0].trunk,1,.10);near(v.head/m[0].head,1,.10);
  if(i<4)near(v.face[1],m[0].face[1],2.01);
  if(i!==8&&i!==10)near(v.origin[1],v.crop[3]/P.density,2.4);
 }
});
test('rider and foot share a body reference',()=>{for(let m of [...P.frames.rider,...P.frames['guan-detail']]){near(m.trunk/P.frames.guan[0].trunk,1,.10);near(m.head/P.frames.guan[0].head,1,.10)}});
test('every horse keeps its trunk length and seat aligns with every rider frame',()=>{
 for(let i=0;i<8;i++){let m=P.frames.horse[i];near(Math.hypot(m.croup[0]-m.withers[0],m.croup[1]-m.withers[1]),106);
 for(let j=0;j<6;j++){let [horse,rider]=S.mounted(i,j),seat=P.frames.rider[j].origin;assert.deepEqual(horse,S.mounted(i)[0]);near(rider.x+seat[0],m.seat[0]);near(rider.y+seat[1],m.seat[1]);}}
});
test('unmount and mount transfer the actual same horse position and direction',()=>{let g=K.create();g.p.face=-1;K.tick(g,{b:true,y:1});let horse=g.items.find(o=>o.id==='horse');assert.equal(horse.face,-1);let [x,y]=[horse.x,horse.y];for(let i=0;i<50;i++)K.tick(g);K.tick(g,{a:true});assert.equal(g.p.x,x);assert.equal(g.p.y,y);assert.equal(g.p.face,-1);assert.ok(g.p.mount);});
test('normal and thrust reach derived from front of corresponding active frame',()=>{for(let h=0;h<3;h++)for(let chain of [0,1,2]){let a=K.move(h,'normal',chain);let f=S.plan({id:K.heroes[h].id,hp:100,attack:{...a,t:a.startup+1}})[0];near(f.x+f.w,a.reach,1.1);assert.ok(K.touches({x:0,y:0,face:1},{x:a.reach,y:0},a));assert.ok(!K.touches({x:0,y:0,face:1},{x:a.reach+1,y:0},a));}});
test('long painted shafts exceed standing eye to foot length',()=>{for(let id of ['guan','zhao','zhang','boss'])for(let i of [0,1,2,3,4,5,6,7])assert.ok(P.frames[id][i].gear > -1.3*P.frames[id][0].face[1]);});
test('ground props remain registered throughout the entire camera travel',()=>{for(let c=0;c<=1220;c+=.25)near(S.project(770,c)-S.project(-12,c),782);let p=['far','mid','ground','near'].map(l=>S.project(0,100,l));assert.deepEqual(p,[-15,-49,-100,-132]);});
test('camera tracks during locked encounters, independent of body scale',()=>{let g=K.create();for(let i=0;i<32;i++)K.tick(g,{x:1});assert.equal(g.locked,true);assert.ok(g.cam>22&&g.cam<40);});
test('Guan Yu is visibly taller in every grounded stride and retains a proportionate head',()=>{
 const v=P.frames.guan;
 for(let j=0;j<4;j++){
  for(let id of ['zhao','zhang'])assert.ok(-v[j].face[1]+P.frames[id][j].face[1]>=6);
 }
 near(-v[0].face[1],152);assert.ok(v[0].head<=22);assert.ok(v[0].trunk>56);
});

test('Zhang Fei far leg is drawn behind the horse for every seat and facing',()=>{
 for(let h=0;h<8;h++)for(let f=0;f<6;f++)for(const dir of [-1,1]){
  const calls=[],transforms=[];
  const ctx={save(){},restore(){},translate(){},scale(...v){transforms.push(v)},drawImage(...v){calls.push(v)}};
  const parts=S.mounted(h,f,0,0,'zhang-seat'),frame=P.frames['zhang-seat'][f];
  S.paint(ctx,{horse:'horse','zhang-seat':'rider'},parts,0,0,dir);
  assert.deepEqual(transforms,[[dir,1]]);
  assert.deepEqual(calls.map(([id])=>id),['rider','horse','rider']);
  assert.deepEqual(calls[0].slice(1,5),frame.farLeg.crop);
  assert.deepEqual(calls[2].slice(1,5),frame.crop);
 }
});
