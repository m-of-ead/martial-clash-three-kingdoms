// Point at an existing review deployment. This check never publishes anything.
// Usage: node tests/published-screening.cjs https://.../preview/ink-.../ tmp-output
const {chromium}=require('playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const manifest=JSON.parse(fs.readFileSync('dist/inventory.json','utf8'));
const base=process.argv[2],out=process.argv[3];
assert(base&&base.endsWith('/')&&out,'supply URL ending in /, then output directory');
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--mute-audio']});
 try {
  const ctx=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,locale:'zh-CN'});
  const p=await ctx.newPage(),errors=[];
  p.setDefaultTimeout(135000);
  p.on('pageerror',e=>errors.push(e.message));
  const shot=async name=>p.screenshot({path:out+'/web-'+name+'.jpg',quality:92,scale:'css'});
  const response=await p.goto(base,{waitUntil:'domcontentloaded'});
  assert.equal(response.status(),200);
  await p.waitForSelector('#watch-opening');
  const edition=await p.evaluate(()=>document.documentElement.dataset.edition);
  console.log('Checking '+edition+' with service worker enabled');
  await p.waitForFunction(()=>navigator.serviceWorker.controller);
  // Hash all bytes received from this scope, including the worker itself.
  const checks=await p.evaluate(async paths=>{
   const checks={};
   for (const path of paths) {
    const r=await fetch(path);
    if(!r.ok)throw Error(path+' '+r.status);
    const bytes=await r.arrayBuffer();
    checks[path]=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
   }
   return checks;
  },Object.keys(manifest.files));
  const mismatch=Object.keys(checks).filter(k=>checks[k]!==manifest.files[k].sha256);
  assert.deepEqual(mismatch,[]);
  console.log('sha256 matched',Object.keys(checks).length);
  await shot('lobby');
  await p.tap('#watch-opening');
  await p.waitForFunction(()=>game?.screening&&game.opening?.t>20);
  await p.tap('#skip-opening');
  await p.waitForSelector('#home:visible');
  await ctx.setOffline(true);await p.reload();
  await p.tap('#start');await p.tap('#choose-two');await p.tap('#go');
  await p.waitForFunction(()=>game?.opening?.t>28);
  const opening=await p.evaluate(()=>Director.cue(game.opening,K.party(game)).line);
  for (const [t,name] of [[190,'bowl'],[1044,'title'],[1812,'duo']]){
   await p.waitForFunction(t=>game?.opening?.t>=t,t,{timeout:30000});
   await shot(name);
  }
  await p.waitForFunction(()=>game&&!game.opening&&game.t>30);
  const take=await p.evaluate(()=>({party:K.party(game).map(p=>p.id),time:game.t,controls:['#touch','#touch2'].map(s=>getComputedStyle(document.querySelector(s)).visibility)}));
  await shot('battle');
  assert.deepEqual(errors,[]);assert.deepEqual(take.controls,['visible','visible']);
  assert.match(opening,/我爹说/);assert.equal(new Set(take.party).size,2);
  const proof={base,edition,zip:manifest.sha256,browser:b.version(),matched:Object.keys(checks).length,mismatch,screening:'open, skip, return',offlineAfterReload:true,opening,...take,errors};
  console.log(proof);
  fs.writeFileSync(out+'/web-check.json',JSON.stringify(proof,null,2)+'\n');
 } finally {await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
