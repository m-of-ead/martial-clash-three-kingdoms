// node tests/annal-visual.cjs PACKAGE_URL [PREVIOUS_PACKAGE_URL]
const fs=require('fs'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const url=process.argv[2],old=process.argv[3],out='docs/qa/',errors=[];
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--mute-audio']});
 try{
 const p=await b.newPage({viewport:{width:1200,height:700},deviceScaleFactor:2});
 const run=(fn,arg)=>p.evaluate(fn,arg);
 p.on('pageerror',e=>errors.push(String(e)));
 const write=(file,data)=>fs.writeFileSync(file,Buffer.from(data.split(',')[1],'base64'));
 async function start(u){
  await p.goto(u);await p.click('#start');await p.click('#go');await p.waitForSelector('#battle:visible');
  await run(()=>{window.grab=(g,x=0,y=0,w=960,h=480,size=960)=>{
   Paint.draw(g);const src=document.querySelector('#battle canvas'),d=src.width/960;
   const tmp=document.createElement('canvas');tmp.width=size;tmp.height=size*h/w;
   tmp.getContext('2d').drawImage(src,x*d,y*d,w*d,h*d,0,0,tmp.width,tmp.height);
   return tmp.toDataURL('image/jpeg',.94);
  };});
 }
 async function guan(n){
  const arr=await run(()=>{const g=K.create(0,12);g.t=210;g.notice=0;g.p.x=235;g.p.y=415;g.enemies=[];
   const snap=()=>grab(g,30,70,500,365,850);
   const idle=snap(),film=[];K.tick(g,{a:true});
   for(let i=0;i<27;i++){film.push(snap());K.tick(g);}
   return [idle,...film];});
  arr.forEach((v,i)=>write('/tmp/annal-guan-'+n+'-'+i+'.jpg',v));
 }
 if(old){await start(old);await guan('old');}
 await start(url);let t=await run(()=>game.opening.t);await p.waitForTimeout(180);
 assert.ok(await run(()=>game.opening.t)>t);await p.click('#pause');t=await run(()=>game.opening.t);await p.waitForTimeout(90);assert.equal(await run(()=>game.opening.t),t);
 await p.click('dialog .primary');await p.click('#skip-opening');assert.equal(await run(()=>!!game.opening),false);await run(()=>{paused=true;});
 await guan('new');
 const intro=await run(()=>{const g=K.create(0,12,0,{opening:true}),frames=[];
 for(let t=0;t<=352;t++){if(t%5===0)frames.push(grab(g,0,0,960,480,640));K.tick(g);}
 return frames;});
 intro.forEach((v,i)=>write('/tmp/annal-intro-'+i+'.jpg',v));
 write(out+'village-store.jpg',await run(()=>{const g=K.create(0,12);g.cam=720;g.t=300;g.notice=0;g.p.x=970;g.p.mount=0;g.enemies=[];return grab(g);}));
 await p.addScriptTag({content:fs.readFileSync('tests/pilot.js','utf8')});
 const results=[];
 for(const s of await run(()=>[...Annals.chapters,Annals.prelude].map(x=>({id:x.stage,chief:x.chief})))){
  const r=await run(async s=>{
   const hero=({29:5,19:0,22:3,26:2,27:2,28:2,16:1})[s.id]??(s.id===20||s.id===21?3:0);
   await Paint.load(hero,s.id);const g=K.create(hero,s.id),seen=new Set(),views={};
   for(let i=0;i<22000&&g.state!=='won';i++){
    if(g.state==='lost')K.resume(g);
    K.tick(g,pilot(g));
    for(const e of g.enemies.filter(x=>x.title&&x.hp)){
     seen.add(e.title);
     if(e.title===s.chief&&e.attack&&!views.final)views.final=grab(g);
    }
    if(g.t%12===0)Paint.draw(g);
    if(g.stage===25&&g.zone===1&&g.enemies.some(e=>e.command&&e.attack)&&!views.luoyang)views.luoyang=grab(g);
   }
   return {...s,seen:[...seen],state:g.state,views,escorted:g.escorted,rescued:g.rescued,resolution:g.resolution};
  },s);assert.equal(r.state,'won');assert.ok(r.seen.includes(s.chief));
  for(const [k,v] of Object.entries(r.views))write('/tmp/annal-'+s.id+'-'+k+'.jpg',v);
  delete r.views;results.push(r);
 }
 await p.goto(url+'?map');await p.click('[data-pin="4"]');await p.locator('#campaign-map').screenshot({path:out+'annal-map.jpg',scale:'css'});
 assert.equal(await p.locator('[data-pin]').count(),17);
 assert.equal(await p.locator('.gate-roll figure').count(),6);await p.click('.map-notes summary');await p.locator('.map-notes button').first().click();assert.equal(await p.locator('.chron-stamp').isVisible(),false);await p.locator('.map-notes button').last().click();assert.equal(await p.locator('.chron-stamp').isVisible(),true);
 await run(()=>write('chronicle.v1',{cleared:11,wei:true,hero:'ma',score:4200}));await p.reload();assert.equal(await run(()=>journal.done.length),11);
 await run(()=>write('chronicle.v2',Annals.profile({version:2,done:Annals.chapters.map(s=>s.stage-12)})));await p.goto(url);await p.click('#view-tales');await p.click('[data-stage="27"]');await p.click('#prelude');await p.waitForSelector('#battle:visible');assert.deepEqual(await run(()=>[game.stage,game.p.id]),[29,'ma']);
 assert.deepEqual(errors,[]);
 fs.writeFileSync(out+'annals.json',JSON.stringify({zip:require('../dist/inventory.json').sha256,results,errors},null,2));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1)});
