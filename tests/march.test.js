const test=require('node:test'),A=require('node:assert/strict'),K=require('../src/engine'),S=require('../src/staging'),F=require('../src/poses').frames,D=require('../src/duel');
test('every stage has a longer road and coherent units',()=>{for(let s of K.stages){A.ok(s.zones.length>=6);A.ok(s.origins.at(-1)>=3200);A.ok(s.waves.length===s.zones.length);for(let row of [...s.waves,...s.backup])for(let k of row)A.ok(F[k]);}});
for(let kind of ['archer','huang','riding'])for(let dir of [-1,1])test(kind+' arrow continuity '+dir,()=>{
 let g=K.create(3,kind==='riding'?3:5),e=g.enemies[0],shooter=kind==='archer'?e:g.p,gap=230;
 g.enemies=[e];g.items=[];shooter.x=460;shooter.face=dir;shooter.y=375;
 if(kind==='archer'){e.id='archer';e.cd=0;g.p.x=e.x+gap*dir;}else{e.stun=300;e.x=g.p.x+gap*dir;}
 K.tick(g,{a:kind!=='archer'});let v;
 for(let n=0;n<90&&!g.shots.length;n++){if(S.aiming(shooter))v=S.nock(shooter);K.tick(g)}
 const [q]=g.shots;A.equal(q.kind,'arrow');A.equal(q.dir,dir);A.equal(q.x,v.x);A.equal(q.y-q.height,v.y);
 K.tick(g);A.equal(q.x,v.x+dir*(q.friendly?12:8));
});
test('boss guard is directional and recovery punishable',()=>{const e={id:'ren',x:0,face:1,phase:1,turn:0,command:true};e.attack=D.next(e);A.ok(D.resist(e,{x:55},{})<D.resist(e,{x:-55},{}));e.attack.t=e.attack.startup+e.attack.active;A.ok(D.resist(e,{x:55},{})>1)});
test('Zhao sword is rigid from hand across eighteen poses',()=>{for(let m of [...F['zhao-foot'],...F['zhao-sig']]){A.equal(m.blade,52);A.equal(m.gear,64);A.ok(m.grip);A.ok(m.gear/156>.38&&m.gear/156<.43)}});
test('cast neutral scale falls within shared adult range',()=>{for(let [id,ps] of Object.entries(F).filter(([id,m])=>m.length===12||S.infantry(id))){let m=ps[0],ratio=.5-m.face[1]/m.head;A.ok(m.head>=16&&m.head<=22.5,id);A.ok(ratio>=6.5&&ratio<=9,id)}A.equal(-F['zhao-foot'][0].face[1],146);A.ok(-F['zhao-foot'][0].belt[1]>90);A.equal(-F.huang[0].face[1],139);});
for(let [id,row] of Object.entries(D.book))test('readable two-phase action plan '+id,()=>{
 const pair=[];
 for(let phase of [1,2])for(let turn of [0,1]){
  const a=D.next({id,turn,phase,mount:phase===1});
  A.ok(a.startup>=19);A.ok(a.recovery>=25);A.ok(a.damage>0);pair.push(a.label);
 }
 A.notDeepEqual(pair.slice(0,2),pair.slice(2));
});
test('army line uses comparable head-to-body scale across five units',()=>{
 const heads=['guard','archer','elite','levy','retainer'].map(id=>F[id][0]);for(let m of heads){let n=.5-m.face[1]/m.head;A.ok(n>=7.25&&n<=7.8)}
});

test('Zhao Yun spear spans one standing body plus two and a half heads in every foot and mounted pose',()=>{
 const neutral=F.zhao[0];
 const crownHeight=-neutral.face[1]+neutral.head/2;
 const expected=Math.round(crownHeight+2.5*neutral.head);
 for(const frame of [...F.zhao,...F['zhao-seat']]) {
   A.equal(frame.propLength,expected);
   A.equal(frame.gear,expected);
 }
});
