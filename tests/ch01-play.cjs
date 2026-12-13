// Real-time capture from the unpacked build. The pilot supplies ordinary controls
// on the same fixed-step path as the keyboard. It never writes combat state.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const url=process.argv[2],mode=process.argv[3]||'guan';
const out='docs/narrative/evidence',full=mode==='guan';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:process.env.VISIBLE!=='1',args:['--mute-audio','--autoplay-policy=no-user-gesture-required','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
 try{
  const page=await browser.newPage({viewport:{width:900,height:450},deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   const orig=AudioNode.prototype.connect;
   AudioNode.prototype.connect=function(target,...args){
    if(target===this.context.destination&&!window.captureAudio){
     window.captureAudio=this.context.createMediaStreamDestination();
     orig.call(this,window.captureAudio);
    }
    return orig.call(this,target,...args);
   };
  });
  await page.goto(url);await page.click('#start');
  if(mode==='zhang'){await page.keyboard.press('ArrowRight');assert.equal(await page.locator('.pick[aria-pressed=true] b').textContent(),'张飞');}
  if(mode==='duo')await page.click('#choose-two');
  await page.addScriptTag({content:fs.readFileSync('tests/pilot.js','utf8')});
  await page.evaluate(()=>{
   const original=Paint.draw,seen=new Set();
   window.proof={frames:0,cues:[],officers:[],dismounted:[],snaps:{},delta:[],start:0,finish:0};
   const canvas=document.querySelector('#battle canvas');
   function snap(id){if(!proof.snaps[id])proof.snaps[id]=canvas.toDataURL('image/jpeg',.88);}
   Paint.draw=(g)=>{
    original(g);
    if(!window.recorder){
     const stream=canvas.captureStream(25);
     for(const track of window.captureAudio.stream.getAudioTracks())stream.addTrack(track);
     const r=window.recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp9,opus',videoBitsPerSecond:900000,audioBitsPerSecond:64000});
     const chunks=[];r.ondataavailable=e=>chunks.push(e.data);
     window.endMovie=()=>new Promise(resolve=>{r.onstop=async()=>{
      const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsDataURL(new Blob(chunks,{type:'video/webm'}));
     };r.stop()});r.start(1000);proof.start=performance.now();proof.audioTracks=stream.getAudioTracks().length;
    }
    proof.frames++;const now=performance.now();if(proof.last)proof.delta.push(now-proof.last);proof.last=now;
    if(g.opening){
     const shot=Director.cue(g.opening,K.party(g)),id=shot.id;
     if(!seen.has(id)){seen.add(id);proof.cues.push({id,line:shot.line,at:+((now-proof.start)/1000).toFixed(2)});}
     if(g.opening.local>=(id==='C04'?150:80))snap(id);
    }else{
     if(g.frontRouted&&!seen.has('rout')){seen.add('rout');proof.rout=g.t;}
     for(const e of g.enemies.filter(e=>e.title&&e.hp)){
      if(!proof.officers.includes(e.title))proof.officers.push(e.title);
      if(!e.mount&&!proof.dismounted.includes(e.title))proof.dismounted.push(e.title);
      if(e.title==='邓茂'&&e.attack)snap(e.mount?'deng-mounted':'deng-foot');
      if(e.title==='程远志'&&e.attack)snap(e.mount?'cheng-mounted':'cheng-foot');
     }
    }
   };
   const keys=input;input=two=>(game.shownOpening&&!game.opening&&!two&&window.drive)?pilot(game):keys(two);
  });
  await page.click('#go');await page.waitForFunction(()=>typeof game!=='undefined'&&game?.opening&&window.recorder);
  await page.evaluate(()=>{window.drive=true});
  if(full){
   await page.waitForFunction(()=>!game.opening&&game.t>0,null,{timeout:90000});
   await page.keyboard.down('KeyD');await page.keyboard.press('KeyJ');await page.keyboard.up('KeyD');
   const until=Date.now()+420000;
   while(Date.now()<until){
    const status=await page.evaluate(()=>({kind,state:game.state,t:game.t,zone:game.zone}));
    if(status.state==='won'&&status.kind==='result')break;
    if(status.state==='lost'&&status.kind==='result')await page.locator('#modal .secondary').last().click();
    await page.waitForTimeout(350);
   }
   assert.equal(await page.evaluate(()=>game.state),'won');await page.locator('#modal').screenshot({path:path.join(out,'chapter-report.jpg')});
  }else await page.waitForFunction(()=>game.shownOpening&&game.t>=28,null,{timeout:60000});
  const movie=await page.evaluate(()=>endMovie());
  fs.writeFileSync(path.join(out,'play-'+mode+'.webm'),Buffer.from(movie.split(',')[1],'base64'));
  const result=await page.evaluate(()=>{
   const p=proof;p.finish=performance.now();const d=p.delta.slice().sort((a,b)=>a-b);
   return {party:K.party(game).map(x=>x.id),cues:p.cues,officers:p.officers,dismounted:p.dismounted,frontRouted:p.rout||null,
    state:game.state,deaths:game.deaths,encounterTick:game.t,frames:p.frames,elapsedSeconds:(p.finish-p.start)/1000,
    p50FrameMs:d[Math.floor(d.length*.5)],p95FrameMs:d[Math.floor(d.length*.95)],audioTracks:p.audioTracks,snaps:p.snaps};
  });
  for(const [id,data] of Object.entries(result.snaps)){
   if(full||id==='C04'||id==='C05')fs.writeFileSync(path.join(out,mode+'-'+id+'.jpg'),Buffer.from(data.split(',')[1],'base64'));
  }
  delete result.snaps;result.errors=errors;result.zip=require('../dist/inventory.json').sha256;
  fs.writeFileSync(path.join(out,mode+'.json'),JSON.stringify(result,null,2)+'\n');
  assert.equal(errors.length,0);assert.equal(result.audioTracks,1);
  console.log(mode,result.state,result.cues.length,result.officers,result.elapsedSeconds);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
