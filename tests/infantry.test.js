const test = require('node:test');
const assert = require('node:assert/strict');
const K = require('../src/engine');
const S = require('../src/staging');
const F = require('../src/poses').frames;
const soldiers = ['guard','archer','elite','levy','retainer','en'];
const nearly = (a,b) => assert.ok(Math.abs(a-b)<.02, String([a,b]));

for (const id of soldiers) {
  test(id+' complete foot cycle and posture scale', () => {
    const order=S.poseOrder(id), frames=F[id], rest=frames[0];
    assert.equal(order.length,17);
    assert.equal(new Set(order).size,17);
    const gait=order.slice(1,9);
    for(const i of order){
      const f=frames[i];
      assert.ok(f.crop.every(Number.isFinite));
      assert.ok(f.head/rest.head>.89 && f.head/rest.head<1.11);
      assert.ok(f.trunk/rest.trunk>.83 && f.trunk/rest.trunk<1.13);
      if(gait.includes(i)){
        assert.ok(Math.abs(f.face[1]-rest.face[1])<5.5);
        assert.ok(Math.abs(f.origin[1]-f.crop[3]/1.5)<4.5);
      }
    }
    assert.equal(new Set(gait.map(i=>frames[i].crop.join(','))).size,8);
    const actions=[
      [{},0],[{attack:{t:2,startup:9,active:7}},4],
      [{attack:{t:10,startup:9,active:7}},5],[{attack:{t:18,startup:9,active:7}},6],
      [{attack:{t:10,startup:9,active:7,charge:true}},7],[{z:4},8],
      [{stun:12},9],[{stun:12,down:true},10],[{hp:0},10],
    ];
    for(const [state,index] of actions){
      const p=S.plan({id,hp:40,walk:state.attack||state.stun?2:0,...state})[0];
      assert.deepEqual([p.id,p.i],[id,index]);
    }
    assert.equal(S.plan({id,hp:40,walk:1},true)[0].i,11);
  });

  test(id+' planted shoe remains fixed for both halves and both facings', () => {
    const step=F[id][0].stepLength;
    for(const face of [-1,1])for(const direction of [-1,1]){
      const order=[];
      for(let half=0;half<2;half++){
        let contact;
        for(let t=0;t<step;t+=.5){
          const march=half*step+(direction===1?t:step-.25-t);
          const x=300+face*march;
          const p=S.plan({id,face,march,hp:40,walk:1})[0],f=F[id][p.i];
          const worldX=x+face*(p.x+f.origin[0]+f.plant);
          if(contact===undefined)contact=worldX;
          nearly(worldX,contact);
          if(order.at(-1)!==p.i)order.push(p.i);
        }
      }
      assert.equal(new Set(order).size,8);
    }
  });
}

test('real soldier movement advances by the distance left after clamping',()=>{
  const g=K.create(0,12),e=g.enemies[0];
  Object.assign(e,{id:'guard',big:false,command:false,mount:0,x:700,y:380,cd:600,face:-1});
  g.enemies=[e];g.p.x=200;g.p.y=e.y;
  K.tick(g);
  nearly(700-e.x,1.82*.9);
  nearly(e.march,700-e.x);
  // The sword runner initially exits left. Its boots stop cycling at the arena edge.
  Object.assign(e,{id:'en',x:38,age:1,walk:0});
  const previous=e.march;K.tick(g);
  assert.equal(e.x,38);assert.equal(e.walk,0);assert.equal(e.march,previous);
  assert.equal(S.plan(e)[0].i,0);
});
