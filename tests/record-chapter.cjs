// Record and inspect the *packaged build* at real speed. Only local sound
// from the game goes into the video. No microphone or simulated battle state.
// Use a fresh output folder each time. Requires Playwright and Chrome.
const fs=require('node:fs'), path=require('node:path'), crypto=require('node:crypto'), http=require('node:http'), assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {chromium}=require('playwright');
const base=path.resolve(__dirname,'..');
const mode=process.argv[2]||'guan', full=mode==='guan', take=process.argv[3];
assert.ok(['guan','zhang','duo'].includes(mode)&&take,'node tests/record-chapter.cjs guan|zhang|duo <scratch-folder>');
const working=path.join(path.resolve(take),mode),play=path.join(working,'play');
fs.mkdirSync(play,{recursive:true});
const zip=path.join(base,'dist/3K-Warriors.zip'),hash=crypto.createHash('sha256').update(fs.readFileSync(zip)).digest('hex');
const dist=JSON.parse(fs.readFileSync(path.join(base,'dist/inventory.json'),'utf8'));
assert.strictEqual(hash,dist.sha256);
execFileSync('python3',['-m','zipfile','-e',zip,play]);
for(const [name,e] of Object.entries(dist.files)){
 const digest=crypto.createHash('sha256').update(fs.readFileSync(path.join(play,name))).digest('hex');
 assert.strictEqual(digest,e.sha256);
}
const server=http.createServer((req,res)=>{
 const part=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
 if(!(part in dist.files))return res.writeHead(404).end();
 const ext=part.split('.').pop();
 res.setHeader('Content-Type',({html:'text/html',css:'text/css',js:'text/javascript',webp:'image/webp',png:'image/png',m4a:'audio/mp4',webmanifest:'application/manifest+json'})[ext]||'text/plain');
 fs.createReadStream(path.join(play,part)).pipe(res);
});
const proofPath=path.join(working,mode+'-play.json');
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--autoplay-policy=no-user-gesture-required','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
 try{
 const viewport={width:844,height:390};
 const p=await browser.newPage({viewport,deviceScaleFactor:2,hasTouch:true,isMobile:true,locale:'zh-CN'});
 const errors=[];p.on('pageerror',e=>{errors.push(String(e));console.log('ERROR',e.stack)});
 p.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text());if(msg.text().startsWith('[shot]'))console.log(msg.text())});
 p.setDefaultTimeout(15000);
 const image=name=>p.screenshot({path:path.join(working,name+'.jpg'),quality:90,scale:'css'});
 const movie=path.join(working,mode+'.webm');fs.writeFileSync(movie,'');
 await p.exposeFunction('saveSlice',data=>fs.appendFileSync(movie,Buffer.from(data.split(',').at(-1),'base64')));
 await p.exposeFunction('saveFrame',(id,data)=>fs.writeFileSync(path.join(working,id+'.jpg'),Buffer.from(data.split(',').at(-1),'base64')));
 await p.addInitScript(()=>{
  const connect=AudioNode.prototype.connect;
  const start=AudioBufferSourceNode.prototype.start;
  window.reel=[];window.fieldStarts=[];window.clips={};
  AudioBufferSourceNode.prototype.start=function(at,offset,span){
   if(this.buffer?.duration>20&&this.buffer.duration<40)fieldStarts.push({offset,span,at});
   if(this.buffer?.duration>50)reel.push({offset,span,after:at-this.context.currentTime});
   if(Math.abs(this.buffer?.duration-9.98)<.12&&typeof offset==='number')
    clips[offset]=(clips[offset]||0)+1;
   return start.apply(this,arguments);
  };
  AudioNode.prototype.connect=function(dst,...args){
   if(dst===this.context.destination){
    if(!window.capturedSound){
     window.capturedSound=this.context.createMediaStreamDestination();
     // A silent input keeps the microphone-free capture clock running through rests.
     const silent=this.context.createConstantSource();silent.offset.value=0;
     silent.connect(window.capturedSound);silent.start();
    }
    return connect.call(this,window.capturedSound,...args);
   }
   return connect.call(this,dst,...args);
  }
 });
 await p.goto('http://127.0.0.1:'+server.address().port+'/');
 await p.tap('#start');
 if(mode==='zhang')await p.tap('[data-fighter="2"]');
 if(mode==='duo')await p.tap('#choose-two');
 await p.evaluate(async()=>{const im=new Image();im.src='assets/select-expressions.webp';await im.decode()});
 await p.waitForTimeout(380);
 await image('pick');
 await p.screenshot({path:path.join(working,'pick-2x.jpg'),quality:96});
 await p.addScriptTag({content:fs.readFileSync(path.join(base,'tests/pilot.js'),'utf8')});
 await p.evaluate(()=>{
  const orig=Paint.draw,seen=new Set(),canvas=document.querySelector('#battle canvas');
  const log=window.log={frames:0,cues:[],zones:[],officers:[],dismounted:[],delta:[],start:0,events:[]};
  const runTime=()=>+((performance.now()-log.start)/1000).toFixed(3);let queue=Promise.resolve();
  const snapshot=id=>{if(!seen.has(id)){seen.add(id);window.saveFrame(id,canvas.toDataURL('image/jpeg',.92));}};
  Paint.draw=g=>{
   orig(g);
   if(!window.recorder){
    const stream=canvas.captureStream(30);
    for(const track of capturedSound.stream.getAudioTracks())stream.addTrack(track);
    const r=window.recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp9,opus',videoBitsPerSecond:6400000,audioBitsPerSecond:160000});
    r.ondataavailable=e=>{queue=queue.then(()=>new Promise((resolve,reject)=>{
     const fr=new FileReader();fr.onload=()=>window.saveSlice(fr.result).then(resolve,reject);fr.onerror=reject;fr.readAsDataURL(e.data);
    }))};
    window.stopMovie=()=>new Promise((resolve,reject)=>{r.onstop=()=>queue.then(resolve,reject);r.stop()});
    r.start(1000);log.start=performance.now();log.audioTracks=stream.getAudioTracks().length;log.size=[canvas.width,canvas.height];
   }
   log.frames++;const now=performance.now();if(log.last)log.delta.push(now-log.last);log.last=now;
   if(g.opening){
    const cue=Director.cue(g.opening,K.party(g));const id=cue.id;
    if(!log.cues.some(e=>e.id===id)){log.cues.push({id,line:cue.line,at:runTime()});console.log('[shot]',id,runTime(),cue.line);}
    if(g.opening.local>=Math.floor(cue.length*.54))snapshot(id);
    if(id==='C02'){
     if(g.opening.local>=8)snapshot('order');
     if(g.opening.local>=48)snapshot('order-lift');
     if(g.opening.local>=94)snapshot('order-point');
    }
    if(id==='C05'&&g.opening.local>=116)snapshot('handoff');
    if(g.opening.kind==='opening'){
     for(const [id,t] of [['sky',1.1],['rice',3.15],['drum',4.53],['prophet',5.8],['crowd',7.64],['muster',10.52],['witness',11.86],['names',14.04],['rides',15.29],['title-in',16.15],['title',17.62],['title-out',18.56]])if(g.opening.t>=t*60)snapshot(id);
    }
   }else if(g.state==='fight'){
    let s=K.stages[g.stage];
    if(!log.zones[g.zone]){const entry={index:g.zone,name:s.zones[g.zone],t:g.t,at:runTime()};log.zones[g.zone]=entry;console.log('[shot]',entry.name,entry.at);}
    const tick=g.t-log.zones[g.zone].t;
    if(tick>=35)snapshot('zone-'+g.zone);
    if(tick>=150)snapshot('zone-'+g.zone+'-fight');
    if(g.moment&&(!log.events.length||log.events.at(-1).title!==g.moment.title)){log.events.push({title:g.moment.title,at:runTime()});snapshot('event-'+log.events.length);}
    if(g.frontRouted&&!log.frontRouted)log.frontRouted=g.t;
    for(const e of g.enemies.filter(e=>e.title&&e.hp)){
     if(!log.officers.includes(e.title))log.officers.push(e.title);
     if(!e.mount&&!log.dismounted.includes(e.title))log.dismounted.push(e.title);
     if(e.attack&&e.title==='邓茂')snapshot(e.mount?'deng-mounted':'deng-foot');
     if(e.attack&&e.title==='程远志')snapshot(e.mount?'cheng-mounted':'cheng-foot');
     if(e.title==='张角')snapshot('hidden-'+e.phase);
    }
   }
  };
  const keys=input;input=two=>(game.shownOpening&&!game.opening&&!two&&window.drive)?pilot(game):keys(two);
 });
 const start=Date.now();await p.tap('#go');
 await p.waitForFunction(()=>typeof game!=='undefined'&&game?.opening&&window.recorder);
 await p.evaluate(()=>{window.drive=true});
 let screen='';let done=false;
 while(Date.now()-start<310000){
  const state=await p.evaluate(()=>({kind,state:game.state,id:game.opening?Director.cue(game.opening,K.party(game)).id:'zone-'+game.zone,local:game.opening?.local||0,t:game.t,zone:game.zone,shown:game.shownOpening}));
  if(errors.length)throw Error(errors.join('\n'));
  if(state.state==='won'&&state.kind==='result'){
   await p.evaluate(()=>{window.log.atReport=+(0.001*(performance.now()-window.log.start)).toFixed(3)});
   await image('chapter-result');
   await p.screenshot({path:path.join(working,'chapter-result-2x.jpg'),quality:96});
   await p.locator('#modal').screenshot({path:path.join(working,'chapter-report.jpg'),quality:90});done=true;break;
  }
  if(state.state==='lost'&&state.kind==='result'){
   await p.getByRole('button',{name:/余命再起|原地续战/}).last().click();continue;
  }
  if(!full&&state.shown&&state.t>108){done=true;break;}
  if(screen!==state.id&&(state.id.startsWith('zone-')||state.local>75)){screen=state.id;await image('phone-'+screen);}
  await p.waitForTimeout(200);
 }
 assert.ok(done);await p.waitForTimeout(full?3150:450);
 await p.evaluate(()=>stopMovie());
 const record=await p.evaluate(()=>{
  const frames=log.delta.sort((a,b)=>a-b);const p={...log,reel,fieldStarts,party:K.party(game).map(x=>x.id),state:game.state,deaths:game.deaths,encounterTick:game.t,elapsedSeconds:(performance.now()-log.start)/1000,p50FrameMs:frames[Math.floor(frames.length*.5)],p95FrameMs:frames[Math.floor(frames.length*.95)]};
  p.clips=clips;delete p.delta;delete p.last;delete p.start;return p;
 });
 record.zip=hash;record.errors=errors;record.browser=browser.version();record.viewport=viewport;record.input='Real time at 60Hz using tests/pilot.js controls, no direct state edits. Touch through lobby, pick, deploy and revive.';
 fs.writeFileSync(proofPath,JSON.stringify(record,null,2)+'\n');
 assert.equal(record.audioTracks,1);assert.equal(errors.length,0);
 assert.ok(record.fieldStarts.length,'field music was not heard');
 assert.ok(Math.abs(record.fieldStarts[0].offset-1.315)<.01,'missed the crossfade from the final order');
 if(full){
  if(record.events.some(e=>e.title==='天公显圣'))
   assert.equal(record.reel.filter(p=>Math.abs(p.offset-18.521)<.02).length,1,'missing or double transformation call');
  assert.ok(record.clips[0]&&record.clips[.4],'missing gallop');
  if(record.events.some(e=>e.title==='万雷归地'))
   assert.ok(record.clips[5.04]&&record.clips[7.56],'missing rolling thunder or landing');
  assert.ok(record.reel.some(p=>Math.abs(p.offset-16.428)<.01&&p.span===2.08),'missing report reprise');
  assert.equal(record.state,'won');assert.equal(record.zones.length,6);assert.ok(record.officers.includes('邓茂')&&record.officers.includes('程远志'));
 }
 console.log('COMPLETE',record.state,record.cues.length,record.elapsedSeconds,record.size,record.officers,record.p95FrameMs,hash);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
