const test=require('node:test'),A=require('node:assert/strict'),K=require('../src/engine'),S=require('../src/staging');
function arena(n){
 const g=K.create(0,n),s=K.stages[n];g.zone=g.last-1;g.locked=false;g.enemies=[];
 g.p.x=g.endX+290;K.tick(g);g.cam=g.endX;g.p.inv=900;g.p.y=380;
 const e=g.enemies.find(e=>e.title===s.chief);
 Object.assign(e,{x:g.p.x+85,y:380,cd:0});return {g,e};
}
function fire(g,e,damage){g.freeze=0;g.shots.push({x:e.x-12,dir:1,y:e.y,ttl:2,damage,friendly:true});K.tick(g);}
function until(g,pred){for(let t=0;t<240;t++){if(pred())return;K.tick(g);}A.fail('cue was not reached');}
test('White Horse guard prevents normal damage until the retinue is gone',()=>{
 const a=arena(24),b=arena(24);b.g.enemies=[b.e];for(const {g,e} of [a,b])fire(g,e,80);
 A.ok(a.e.max-a.e.hp < (b.e.max-b.e.hp)*.5);
});
test('Hulao missed charge triggers allied drum and extended vulnerability',()=>{
 const {g,e}=arena(23);K.tick(g);const a=e.attack;A.ok(a.charge);
 g.p.y=300;const before=a.recovery;until(g,()=>a.recovery>before);A.equal(a.recovery-before,25);
});
test('Ma Chao returns in the opposite direction with a second warning',()=>{
 const {g,e}=arena(27);K.tick(g);const dir=e.face;A.equal(e.attack.returning,true);
 until(g,()=>e.attack?.label==='回马再驰');A.equal(e.face,-dir);A.equal(e.attack.startup,22);
 const copy={...e,id:'ma',title:null};A.deepEqual(S.plan(copy),S.plan(e));
});
test('Zhang He uses one readable rockfall when his rear force splits',()=>{
 const {g,e}=arena(28);e.hp=Math.floor(.59*e.max);K.tick(g);
 A.ok(e.split);A.equal(g.hazards.length,3);A.ok(g.hazards.every(h=>h.t>=60));
 const n=g.enemies.length;K.tick(g);A.equal(g.enemies.length,n);
});
test('Huang Zhong shoots a moving arrow and has a shorter second recovery',()=>{
 const {g,e}=arena(19);K.tick(g);const before=e.attack.recovery;until(g,()=>g.shots.some(q=>q.kind==='arrow'));
 A.ok(g.shots.every(q=>q.length>50));e.attack=null;e.hp=Math.floor(e.max*.5);e.mount=0;e.cd=0;K.tick(g);
 A.ok(e.attack.recovery<before);until(g,()=>e.attack?.t>=e.attack?.startup);
});
test('captured Yan Yan stands through the end-of-encounter interval',()=>{
 const {g,e}=arena(26);fire(g,e,9999);A.equal(g.resolution,'解缚释严颜');A.ok(e.dead>0&&e.standing);A.equal(S.plan(e)[0].i,0);
});
test('Five Passes carriage stops and accrues risk only when blocked',()=>{
 const g=K.create(0,25),w=g.gate;K.tick(g);A.ok(w.x>w.start);
 const before=w.x;Object.assign(g.enemies[0],{x:w.x,y:w.y,stun:900});K.tick(g);
 A.equal(w.x,before);A.equal(w.risk,1);
 for(const e of g.enemies)e.hp=0;K.tick(g);A.ok(w.passed);A.equal(g.escorted,1);
 K.tick(g);A.equal(g.escorted,1);A.ok(w.x>before);
});
