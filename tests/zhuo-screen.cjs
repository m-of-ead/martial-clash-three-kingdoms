// Sample the packed game's background at rest. The camera and the fighters
// are held fixed deliberately. Combat proof comes from the input-only runs.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
 try{
  const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  const errors=[];p.on('pageerror',e=>errors.push(String(e)));
  await p.goto(process.argv[2]);
  await p.tap('#start');await p.tap('#choose-two');await p.tap('#go');
  await p.waitForSelector('#battle.departing');
  const visibility=()=>p.evaluate(()=>['#touch','#touch2'].map(k=>getComputedStyle(document.querySelector(k)).visibility));
  assert.deepEqual(await visibility(),['hidden','hidden']);
  await p.tap('#skip-opening');await p.waitForSelector('#battle:not(.departing)');
  assert.deepEqual(await visibility(),['visible','visible']);
  const delta=await p.evaluate(()=>{
   const g=K.create(0,Annals.first);
   const cv=document.querySelector('#battle canvas'),ctx=cv.getContext('2d');
   g.enemies=[];g.items=[];g.p.x=25;
   function count(zone,x,y,w,h){
    g.zone=zone;g.cam=K.stages[g.stage].origins[zone];
    function sample(t){
     g.t=t;Paint.draw(g);const d=cv.width/960;
     return ctx.getImageData(x*d,y*d,w*d,h*d).data;
    }
    const a=sample(129),b=sample(163);
    let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])>5)n++;
    return n;
   }
   return {flag:count(0,326,120,105,63),water:count(3,340,237,65,38),
    beacon:count(4,114,20,52,48),brazier:count(5,712,179,60,63),
    tent:count(5,431,132,86,78),road:count(3,357,390,65,38)};
  });
  for(const k of ['flag','water','beacon','brazier'])assert.ok(delta[k]>8,k+' has no motion');
  assert.equal(delta.tent,0);assert.equal(delta.road,0);
  assert.deepEqual(errors,[]);
  const data={zip:require('../dist/inventory.json').sha256,delta,controls:'Both hidden in the prologue and visible after skip',errors};
  fs.writeFileSync('docs/qa/zhuo-screen.json',JSON.stringify(data,null,2)+'\n');console.log(data);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
