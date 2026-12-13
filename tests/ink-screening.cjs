// Run against a local, unpacked release, with ordinary service workers enabled.
// The only save seeded in this fresh browser belongs to a fictional returning pair.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const base=process.argv[2],out=process.argv[3]||'docs/qa';
const save={'3kw1.chronicle.v2':{version:2,done:[0],hero:'zhang',score:2640,legacy:0},
 '3kw1.chronicle-entry.v1':{stage:23,hero:2,secondHero:0,free:false,score:2640,deaths:1}};
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});
 try{
  const ctx=await b.newContext({viewport:{width:844,height:390},locale:'zh-CN',hasTouch:true,isMobile:true});
  const p=await ctx.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(String(e)));p.setDefaultTimeout(15000);
  const shot=async tag=>p.screenshot({path:out+'/ink-'+tag+'.jpg',quality:91,scale:'css'});
  const oldStorage=()=>p.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
  await p.goto(base);
  await p.waitForFunction(()=>navigator.serviceWorker.controller);
  await p.evaluate(()=>document.fonts.ready);
  const edition=await p.evaluate(()=>document.documentElement.dataset.edition);
  assert.match(edition,/^ink-[a-f0-9]{16}$/);
  await shot('launch');
  assert.ok(!await p.isVisible('#resume'));
  await p.evaluate(items=>{for(const [k,v] of Object.entries(items))localStorage.setItem(k,JSON.stringify(v))},save);
  await p.reload();
  const stored=await oldStorage();
  for(const [width,height] of [[1340,820],[390,844],[667,375],[844,390]]){
   await p.setViewportSize({width,height});
   await p.evaluate(()=>document.fonts.ready);
   await p.waitForTimeout(300);
   assert.ok(await p.evaluate(()=>document.querySelector('#watch-opening').getBoundingClientRect().bottom<=innerHeight));
   await shot('home-'+width);
   assert.ok(await p.isVisible('#resume'));
   assert.ok(await p.isVisible('#watch-opening'));
   assert.ok(await p.isVisible('#play-first'));
   assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth));
  }
  // Count buffer starts in the real app. Suspends/resumes should seek rather
  // than restarting the score from zero. SFX use shorter, independent buffers.
  const trace=()=>{
   window.starts=[];
   const start=AudioBufferSourceNode.prototype.start;
   AudioBufferSourceNode.prototype.start=function(...args){
    if(this.buffer?.duration>50)starts.push({offset:args[1],span:args[2],source:this.buffer.duration});
    return start.apply(this,args);
   };
  };
  await p.addInitScript(trace);
  await p.evaluate(trace);
  await p.tap('#watch-opening');await p.waitForFunction(()=>game?.screening&&game.opening.t>25);
  await p.tap('#pause');await p.waitForSelector('#modal .primary');
  const mark=await p.evaluate(()=>game.opening.t);
  await p.waitForTimeout(300);
  assert.equal(await p.evaluate(()=>game.opening.t),mark);
  assert.ok(!await p.isVisible('#join-midway'));
  await p.tap('#modal .primary');
  await p.waitForFunction(t=>game?.opening.t>t+9,mark);
  await p.tap('#skip-opening');await p.waitForSelector('#home:visible');
  assert.equal(await oldStorage(),stored);
  const initial=await p.evaluate(()=>starts);
  assert.ok(initial.length>=2);
  assert.ok(initial[1].offset>=mark/60);
  await ctx.setOffline(true);await p.reload();
  const start=Date.now();
  await p.tap('#watch-opening');
  await p.waitForFunction(()=>game?.screening&&game.opening.t>=130);
  await p.waitForFunction(()=>document.querySelector('#battle').classList.contains('quiet'));
  await shot('bowl');
  // Force one dropped set of video frames. The mixer must not seek backwards
  // and play the end of the preceding word a second time.
  await p.evaluate(()=>{const end=performance.now()+305;while(performance.now()<end){}});
  await p.waitForFunction(()=>game.opening.t>185);
  const drift=await p.evaluate(()=>Math.abs(Music.filmTime(game.opening)-game.opening.t/60));
  assert.ok(drift<.09,'seconds of sound/picture drift '+drift);
  const cues=[];
  for(const [time,tag] of [[5.8,'call'],[7.73,'tide'],[10.41,'poster'],[11.74,'witness'],[14,'pledge'],[15.18,'riders'],[17.65,'logo'],[20.4,'tent'],[23.08,'front'],[26.5,'escape'],[29.89,'ride'],[32.11,'entry']]){
   await p.waitForFunction(t=>game?.opening?.t>=t*60,time);
   const cue=await p.evaluate(()=>Director.cue(game.opening,K.party(game)).id);
   cues.push(cue);
   await shot(tag);
  }
  await p.waitForSelector('#home:visible');
  const elapsed=(Date.now()-start)/1000;
  assert.deepEqual(cues,['P02','P02','P03','P04','P04','P04','P04','C01','C02','C03','C04','C05']);
  const atReturn=await oldStorage();
  assert.equal(atReturn,stored);
  const values=Object.fromEntries(JSON.parse(atReturn));
  for(const [k,v] of Object.entries(save))assert.deepEqual(JSON.parse(values[k]),v);
  const rec=await p.evaluate(()=>({game:game===null,chosen,focus:document.activeElement.id,source:starts}));
  assert.equal(rec.focus,'watch-opening');assert.ok(rec.game);assert.equal(rec.chosen,2);
  assert.equal(rec.source.length,1,'continuous playback must never re-seek the score');
  assert.ok(rec.source.every(x=>Math.abs(x.source-58.25)<.05&&Math.abs(x.offset+x.span-32.75)<.05));
  await p.tap('#play-first');await p.waitForSelector('#go');
  const screens=[];
  for(const [width,height] of [[844,390],[320,568],[375,667],[390,844],[568,320],[667,375],[740,340],[896,414],[1024,600],[1366,768],[768,1024]]){
   await p.setViewportSize({width,height});
   if(width===320)await p.tap('#choose-two');
   await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   const metrics=await p.evaluate(()=>{
    const root=document.querySelector('#modal');
    const visible=[...document.querySelectorAll('.versus .briefing,.versus .face,.versus .player-slots,#find-relief,#go,.versus .close')].map(n=>n.getBoundingClientRect());
    const faces=[...root.querySelectorAll('.face')].map(f=>f.getBoundingClientRect());
    return {screen:[innerWidth,innerHeight],offset:root.scrollTop,overflow:[root.scrollWidth-root.clientWidth,root.scrollHeight-root.clientHeight],
     visible:visible.every(x=>x.top>=0&&x.bottom<=innerHeight&&x.left>=0&&x.right<=innerWidth&&x.height>0),
     faces:faces.length===6&&faces.every(f=>Math.abs(f.width/f.height-.75)<.01)};
   });
   screens.push(metrics);
   assert.equal(metrics.offset,0);assert.ok(metrics.faces&&metrics.visible,JSON.stringify(metrics));
   assert.ok(Math.max(...metrics.overflow)<=1,JSON.stringify(metrics));
   if([320,568,844,896].includes(width))await shot('pick-'+width);
  }
  await p.setViewportSize({width:844,height:390});await p.keyboard.press('Escape');
  await p.tap('#resume');await p.waitForFunction(()=>game?.p2&&game.stage===23);
  assert.deepEqual(await p.evaluate(()=>K.party(game).map(o=>o.id)),['zhang','guan']);
  assert.deepEqual(errors,[]);
  const evidence={zip:require('../dist/inventory.json').sha256,edition,scenarios:['new player','paused and resumed','early return','offline full replay','first chapter pick','saved 2P restored'],cues,elapsed,drift,
   saveUnchanged:stored===atReturn,audio:rec.source,screens,errors};
  assert.ok(evidence.saveUnchanged);
  fs.writeFileSync(out+'/ink-screening.json',JSON.stringify(evidence,null,2)+'\n');
  console.log(evidence);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
