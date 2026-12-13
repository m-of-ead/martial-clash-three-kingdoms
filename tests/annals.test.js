const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../src/annals'),K=require('../src/engine'),pilot=require('./pilot'),data=require('../references/historical-reference/world/atlas-data.json');
test('each battle has a named opponent, primary actor and event in the reviewed atlas',()=>{
 for(const s of A.stages){assert.ok(data.events.some(e=>e.id===s.eventId));assert.ok(data.places.some(p=>p.id===s.siteId));assert.ok(s.focus&&s.goal&&s.chief&&s.grade&&s.note);}
 assert.equal(A.chapters.length,17);assert.equal(new Set(A.chapters.map(s=>s.stage)).size,17);
});
test('all twelve legacy frontiers migrate with earned chapters and score, unplayed inserts stay open in order',()=>{
 for(let n=0;n<=11;n++){let p=A.profile({cleared:n,wei:n>=9,score:4200,hero:'zhang'});assert.equal(p.done.length,n);assert.ok(p.done.every(v=>v<n));assert.equal(p.score,4200);assert.deepEqual(A.profile(p),p);
 if(n<11)assert.ok(A.available(p,A.index(12+n)).length);
 for(let i=0;i<17;i++)if(!p.done.includes(A.stageAt(i)-12)){assert.equal(p.cleared,i);p=A.settle(p,i,p.score,A.available(p,i)[0],true);}
 assert.equal(p.cleared,17);}
});
test('role unlocks and optional replay remain separate',()=>{
 let p=A.profile(null);
 for(const s of A.chapters){
 const party=A.available(p,s.index);
 assert.equal(party.includes('zhao'),s.index>=5);assert.equal(party.includes('huang'),s.index>=11);assert.equal(party.includes('wei'),s.index>=12);assert.equal(party.includes('ma'),s.index>=15);
 assert.deepEqual(A.available(p,s.index,true),[]);
 p=A.settle(p,s.index,300,party[0],true);assert.ok(A.available(p,0,true).length>=2);
 }assert.equal(A.available(p,0,true).length,6);assert.equal(A.available(p,0).length,2);
});
for(const [stage,hero,titles,resolve] of [
 [23,2,['华雄','吕布']],[24,0,['颜良']],[25,0,['孔秀','韩福','孟坦','卞喜','王植','秦琪','蔡阳']],
 [19,0,['杨龄','黄忠'],'收弓相敬'],[26,2,['严颜'],'解缚释严颜'],[27,2,['马超'],'挑灯罢斗'],[28,2,['张郃'],'弃马遁山'],[29,5,['许褚'],'护主北渡'],[16,1,['曹纯']]
])test(K.stages[stage].name+' encounters and result via controls',()=>{
 const g=K.create(hero,stage),seen=new Set();let double=false,guard=false;
 for(let t=0;t<22000&&g.state!=='won';t++){if(g.state==='lost')K.resume(g);K.tick(g,pilot(g));let alive=g.enemies.filter(e=>e.command&&e.hp);for(const e of alive)seen.add(e.title);
 if(g.zone===1&&alive.length===2)double=true;if(g.rearguard)guard=true;
 if(resolve&&g.resolution)assert.ok(!g.enemies.some(e=>e.resolve&&e.dead&&!e.standing));}
 assert.deepEqual([...seen],titles);assert.equal(g.state,'won');assert.equal(g.resolution,resolve);
 if(stage===25){assert.equal(g.escorted,5);assert.ok(double);}
 if(stage===16){assert.ok(g.rescued&&guard);}
});
