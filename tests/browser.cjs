// Run against a fresh extraction of the release ZIP, including a subdirectory URL.
const {chromium}=require('playwright'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'warriors-')),out='docs/qa/',pilot=fs.readFileSync('tests/pilot.js','utf8');
execFileSync('python3',['-m','zipfile','-e','dist/3K-Warriors.zip',tmp]);
const server=http.createServer((req,res)=>{let f=req.url.split('?')[0].replace(/^\/play\//,'')||'index.html';
 if(!/^[a-z0-9./_-]+$/i.test(f)||f.includes('..')){res.writeHead(400);res.end();return}
 fs.readFile(path.join(tmp,f),(err,b)=>{if(err){res.writeHead(404);res.end();return}res.setHeader('Content-Type',({html:'text/html',css:'text/css',js:'text/javascript',webp:'image/webp',png:'image/png',webmanifest:'application/manifest+json'})[f.split('.').pop()]||'text/plain');res.end(b)})});
const errors=[],external=[],checks=[],report={zip:JSON.parse(fs.readFileSync('dist/inventory.json')).sha256,errors,external,checks,runs:[]};
let browser;
// A local observer can watch checkpoints without affecting the frame-rate samples.
const liveDir=process.env.WARRIORS_QA_LIVE;
async function progress(page,title){
 if(!liveDir)return;
 const image='browser.jpg',statusPath=path.join(liveDir,'status.json');
 const prev=fs.existsSync(statusPath)?JSON.parse(fs.readFileSync(statusPath,'utf8')):{};
 if(page){const data=await page.screenshot({type:'jpeg',quality:78,scale:'css'});fs.writeFileSync(path.join(liveDir,'frame.tmp'),data);fs.renameSync(path.join(liveDir,'frame.tmp'),path.join(liveDir,image));}
 const status={title,stamp:new Date().toISOString(),image:page?image:prev.image,caption:page?'当前测试步骤的浏览器截屏':prev.caption,checks:prev.checks||[]};
 fs.writeFileSync(statusPath+'.tmp',JSON.stringify(status));fs.renameSync(statusPath+'.tmp',statusPath);
}
const shot=(p,n)=>p.screenshot({path:out+n+'.jpg',quality:88,fullPage:true});
const start=async p=>{await p.click('#start');await p.click('#go');await p.waitForSelector('#battle:visible');if(await p.locator('#skip-opening').isVisible())await p.click('#skip-opening')};
function watch(p){p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});p.on('request',r=>{if(/^https?:/.test(r.url())&&new URL(r.url()).hostname!=='127.0.0.1')external.push(r.url())});p.on('response',r=>{if(r.status()>=400)errors.push(r.url()+' '+r.status())});p.setDefaultTimeout(6000);}
async function measure(p){return p.evaluate(async()=>{let ts=[],cost=[],last=null;const draw=Paint.draw;Paint.draw=g=>{let t=performance.now();draw(g);cost.push(performance.now()-t)};await new Promise(ok=>{function f(t){if(last)ts.push(t-last);last=t;if(ts.length>=180)ok();else requestAnimationFrame(f)}requestAnimationFrame(f)});let sum=ts.reduce((a,b)=>a+b);ts.sort((a,b)=>a-b);Paint.draw=draw;cost.sort((a,b)=>a-b);return {draws:cost.length,drawCallsPerSecond:cost.length*1000/sum,drawCpuP95Ms:cost[Math.floor(cost.length*.95)],samples:ts.length,meanRafHz:180000/sum,p95Ms:ts[170],maxMs:ts[179]}})}
(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let url='http://127.0.0.1:'+server.address().port+'/play/';
browser=await chromium.launch({args:['--mute-audio'],...(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'})});report.browser=browser.version();
let ctx=await browser.newContext({viewport:{width:1440,height:900}}),p=await ctx.newPage();watch(p);await p.goto(url);await shot(p,'lobby');await progress(p,'正在检查大厅与章节锁定状态');assert.equal(await p.locator('.chapter:disabled .chapter-state svg').count(),16);assert.match(await p.getAttribute('[data-stage="23"]','aria-label'),/未解锁，通关「涿郡破黄巾」/);await p.locator('#road').screenshot({path:out+'chapter-locks.jpg'});await p.click('[data-page=roster]');assert.equal(await p.locator('.record:visible').count(),6);await p.waitForFunction(()=>document.querySelectorAll('[data-stance][data-ready]').length===12);await p.locator('.gallery').screenshot({path:out+'lineup.jpg'});await p.click('#ink');await p.locator('.gallery').screenshot({path:out+'silhouettes.jpg'});await p.click('#ink');await p.click('#arsenal summary');await p.waitForSelector('#arsenal[data-ready=yes]');await p.locator('#arsenal canvas').screenshot({path:out+'polearm-scale.jpg',quality:94});await p.click('#arsenal summary');await p.click('#census summary');await p.waitForSelector('#census[data-ready=yes]');await p.locator('.all-people').screenshot({path:out+'all-people.jpg'});await p.click('#census summary');await p.click('.review-open');await p.waitForSelector('#studio[aria-busy=false]');await p.selectOption('#ref','zhao');await p.waitForSelector('#studio[aria-busy=false]');assert.match(await p.textContent('#reference-label'),/赵云/);assert.match(await p.textContent('#metrics'),/152 px/);await p.uncheck('#lines');await shot(p,'heights');await p.check('#lines');await p.selectOption('#ref','');await p.waitForSelector('#studio[aria-busy=false]');checks.push('Guan Yu and Zhao Yun share baseline and comparison viewport');let frameCount=0;await progress(p,'正在逐一切换图鉴里的 566 个姿势');
for(let b of await p.locator('[data-model]').all()){
 await b.click();await p.waitForSelector('#studio[aria-busy=false]');let n=await p.locator('#pose-buttons button').count();assert.ok(n>=3);
 for(let j=0;j<n;j++){await p.locator('#pose-buttons button').nth(j).evaluate(b=>b.click());assert.match(await p.textContent('#metrics'),/px/);frameCount++}
}
assert.equal(frameCount,566);await p.click('[data-model=guan]');await p.waitForSelector('#studio[aria-busy=false]');await p.locator('#pose-buttons button').nth(5).click();await shot(p,'review');await p.click('#cycle');await p.waitForTimeout(380);assert.ok(!((await p.textContent('#action-name')).includes('挥击')));await p.click('#cycle');await p.uncheck('#lines');await p.click('#studio-close');checks.push('all '+frameCount+' poses in review, play, pause, guide lines and exit');
assert.ok(await p.locator('.record:nth-child(2) button').isDisabled());await p.click('.record:nth-child(3) button');assert.equal(await p.locator('.pick[aria-pressed=true] b').textContent(),'张飞');await p.keyboard.press('Escape');await p.click('[data-page=guide]');await p.selectOption('#size','1.15');await p.check('#left');await p.click('#sound');await p.reload();assert.equal(await p.getAttribute('#sound','aria-pressed'),'false');assert.equal(await p.isChecked('#left'),true);checks.push('codex, selection, guide, settings persist');
await p.click('#start');assert.equal(await p.locator('.pick:enabled').count(),2);assert.equal(await p.locator('.pick:disabled').count(),4);assert.equal(await p.locator('.pick:disabled .pick-state svg').count(),4);assert.match(await p.locator('[data-fighter="1"]').getAttribute('aria-label'),/未解锁，通关「千里走单骑」/);await p.keyboard.press('Escape');assert.equal(await p.locator('#road button:enabled').count(),1);
await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForFunction(()=>navigator.serviceWorker.controller);await ctx.setOffline(true);await p.reload();await p.click('#start');await p.keyboard.press('ArrowRight');assert.equal(await p.locator('.pick[aria-pressed=true] b').textContent(),'张飞');await p.locator('.versus').screenshot({path:out+'chronicle-select.jpg'});await p.keyboard.press('ArrowLeft');await p.click('#go');await p.waitForSelector('#battle:visible');if(await p.locator('#skip-opening').isVisible())await p.click('#skip-opening');
await p.keyboard.down('ArrowRight');await p.waitForTimeout(180);await p.keyboard.up('ArrowRight');assert.ok(await p.evaluate(()=>game.p.x>220));await p.keyboard.press('Escape');let t=await p.evaluate(()=>game.t);await p.waitForTimeout(100);assert.equal(t,await p.evaluate(()=>game.t));await p.click('dialog .secondary');await p.reload();await p.click('#resume');await p.waitForSelector('#battle:visible');if(await p.locator('#skip-opening').isVisible())await p.click('#skip-opening');checks.push('offline launch, chapter checkpoint, horizontal movement, pause');
await p.addScriptTag({content:pilot});await p.evaluate(()=>input=()=>pilot(game));
async function beat(){
 return await p.evaluate(()=>{const frame=requestAnimationFrame,draw=Paint.draw;window.requestAnimationFrame=()=>0;
 try{let n=0;Paint.draw=g=>{if(++n%100===0||g.state!=='fight')draw(g)};
 while(game.state!=='won'&&n<7000){if(game.state==='lost'){let b=[...modal.querySelectorAll('button')].find(b=>/余命再起|原地续战/.test(b.textContent));if(!b)throw Error('revive');b.click();}loop(last+100);}
 return {stage:game.stage,hero:game.p.id,score:game.score,kills:game.kills,state:game.state,ticks:game.t,reserves:game.reserves,continues:game.continues||0,convoy:!!game.convoyWon};
 }finally{window.requestAnimationFrame=frame;Paint.draw=draw;last=performance.now()}});}
for(let i=0;i<17;i++){
 await p.waitForFunction(i=>game?.stage===Annals.stageAt(i)&&!kind,i);const run=await beat();assert.equal(run.state,'won');report.runs.push(run);await progress(p,'主线通关复测　'+(i+1)+' / 17');
 const journal=await p.evaluate(()=>read('chronicle.v2'));assert.equal(journal.cleared,i+1);assert.equal(journal.wei,false);
 if(i===4||i===10||i===14)assert.match(await p.textContent('.joined'),new RegExp({4:'赵云',10:'黄忠',14:'马超'}[i]));
 if(i===11)assert.ok(await p.getByRole('button',{name:'重返粮关 · 招募魏延'}).isVisible());
 if(i<16){await p.click('dialog .primary');assert.equal(await p.locator('.pick:enabled').count(),i>=14?4:i>=4?3:2);
 await p.locator('.pick:enabled').last().click();if(i+1===11){assert.ok(await p.isChecked('#convoy'));await p.uncheck('#convoy');}await p.click('#go');}
}
assert.match(await p.textContent('dialog'),/定军凯旋/);await shot(p,'chronicle-victory');await p.click('dialog .primary');await p.locator('[data-fighter="5"]').click();await p.click('#go');await p.waitForFunction(()=>game?.free&&game.stage===12&&!kind);assert.equal(await p.evaluate(()=>game.p.id),'ma');
await p.click('#pause');await p.click('dialog .secondary');await p.click('[data-page=roster]');await p.getByRole('button',{name:'查找西川援粮 →'}).click();
assert.equal(await p.locator('.map-info h3').innerText(),'进兵西川');await p.click('.map-deploy');
assert.ok(await p.isChecked('#convoy'));await p.click('#go');await p.waitForFunction(()=>game?.stage===20&&!kind);const extra=await beat();assert.equal(extra.convoy,true);assert.equal(await p.evaluate(()=>read('chronicle.v2').wei),true);await p.click('dialog .secondary');await p.reload();await p.click('#freeplay');await p.click('[data-stage="12"]');assert.equal(await p.locator('.pick:enabled').count(),6);for(const card of await p.locator('.pick:enabled').all()){
 await card.click();const selected=await card.locator('.headshot').evaluate(n=>getComputedStyle(n).backgroundPositionY);
 assert.equal(selected,'100%');assert.deepEqual(await p.locator('.pick[aria-pressed=false] .headshot').evaluateAll(nodes=>[...new Set(nodes.map(n=>getComputedStyle(n).backgroundPositionY))]),['0%']);
}
await p.locator('[data-fighter="0"]').click();
await p.locator('.versus').screenshot({path:out+'guan-selected.jpg'});
await p.locator('[data-fighter="2"]').click();await p.locator('.versus').screenshot({path:out+'chronicle-free.jpg'});await p.keyboard.press('Escape');
checks.push('seventeen chapter briefings, actual input-only battles, rewards, recruitment, historical reselection, optional convoy missed then won, reload and free selection');await ctx.close();
for(let [name,w,h,dpr] of [['phone',393,852,3],['landscape',852,393,3],['android',800,360,2.5]]){
 let m=await browser.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,deviceScaleFactor:dpr}),q=await m.newPage();watch(q);await q.goto(url);assert.equal(await q.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true);
 if(name==='phone')await q.screenshot({path:out+'portrait.jpg',quality:85,scale:'css',fullPage:true});
 await start(q);let cd=await m.newCDPSession(q);let at=async(sel,id)=>{let b=await q.locator(sel).boundingBox();assert.ok(b.y>=0&&b.y+b.height<=h+1&&b.x>=0&&b.x+b.width<=w+1);return{x:b.x+b.width/2,y:b.y+b.height/2,id}};let a=await at('#stick',1),b=await at('[data-key=a]',2),j=await at('[data-key=b]',3);a.x+=18;
 const touch=(type,touchPoints)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints});
 await touch('touchStart',[a]);await q.waitForTimeout(160);await touch('touchStart',[a,b,j]);await q.waitForFunction(()=>game.p.attack?.type==='special');assert.ok(await q.evaluate(()=>game.p.x>220));await touch('touchCancel',[]);assert.equal(await q.evaluate(()=>held.size+dx),0);await q.addScriptTag({content:pilot});await q.evaluate(()=>input=()=>pilot(game));report[name]=await measure(q);
 await progress(q,'已检查触控与帧率 · '+({phone:'竖屏',landscape:'横屏',android:'Android 视口'})[name]);
 if(name==='landscape')await q.screenshot({path:out+'touch.jpg',quality:89,scale:'css'});
 await q.evaluate(()=>window.dispatchEvent(new Event('blur')));assert.match(await q.textContent('dialog'),/暂歇整军/);await m.close();}
checks.push('three mobile Chromium profiles, joystick + A+B, touchCancel, blur pause');
const legacy=await browser.newPage();watch(legacy);await legacy.goto(url);await legacy.evaluate(()=>{write('journey',{stage:5,hero:3,score:500,from:3});write('save',{stage:2,hero:2,score:100,from:0})});await legacy.reload();await legacy.click('#legacy-road');await legacy.waitForFunction(()=>game?.stage===5);assert.equal(await legacy.evaluate(()=>read('chronicle.v2')),null);await legacy.click('#pause');await legacy.click('dialog .secondary');await legacy.click('#legacy-save');await legacy.waitForFunction(()=>game?.stage===2);await legacy.close();checks.push('legacy checkpoints remain playable and isolated');
const phaseView=await browser.newPage({viewport:{width:960,height:480}});watch(phaseView);await phaseView.goto(url);
const mountedBoard=await phaseView.evaluate(async()=>{
 await Paint.load(2,Chronicle.first,true);
 const g=K.create(2,Chronicle.first);g.p.x=475;g.p.y=404;g.t=150;g.notice=0;g.enemies=[];g.items=[];
 const board=document.createElement('canvas');board.width=960;board.height=930;
 const ctx=board.getContext('2d'),screen=document.querySelector('#screen canvas');
 const cases=[{face:-1},{face:1,walk:true,stride:65},{face:-1,attack:{type:'normal',t:3,startup:5,active:5}},{face:1,attack:{type:'normal',t:7,startup:5,active:5}},{face:1,attack:{type:'normal',t:13,startup:5,active:5}},{face:-1,attack:{type:'rear',t:7,startup:5,active:5}}];
 for(const [i,pose] of cases.entries()){
  Object.assign(g.p,{walk:false,attack:null,stride:0},pose);Paint.draw(g);const scale=screen.width/960;
  ctx.drawImage(screen,240*scale,99*scale,480*scale,310*scale,(i%2)*480,Math.floor(i/2)*310,480,310);
 }
 return board.toDataURL('image/jpeg',.94);
});fs.writeFileSync(out+'zhang-cavalry.jpg',Buffer.from(mountedBoard.split(',')[1],'base64'));
const states=await phaseView.evaluate(async()=>{
 const board=document.createElement('canvas');board.width=1008;board.height=6*230+45;const ctx=board.getContext('2d');
 ctx.fillStyle='#231f1a';ctx.fillRect(0,0,board.width,board.height);ctx.font='bold 18px serif';ctx.fillStyle='#f2dfba';
 ['骑乘 · 满血','步战 · 持专兵','失械 · 徒手'].forEach((v,j)=>ctx.fillText(v,22+j*336,29));
 const names=[];for(let h=0;h<K.heroes.length;h++){
  const g=K.create(h,12),p=g.p;g.enemies.length=1;Object.assign(g.enemies[0],{stun:20000,x:870,y:305});g.items=[];
  await Paint.load(h,12,true);
  const hit=d=>{g.freeze=p.inv=0;g.shots.push({x:p.x-8,dir:1,y:p.y,ttl:4,damage:d});K.tick(g);};
  const step=n=>{for(let j=0;j<n;j++)K.tick(g)};
  for(let j=0;j<3;j++){
   if(j){hit(p.hp-Math.floor(p.max*(j===1?.66:.22)));step(80);if(j===1)for(let n=0;n<38;n++)K.tick(g,{x:1});}
   if(!!p.mount!==(j===0)||p.armed!==(j!==2))throw Error('equipment state');
   if(j===2){const item=g.items.find(q=>q.id==='weapon');if(item?.owner!==p.id)throw Error('own gear');}
   Paint.draw(g);
   const c=document.querySelector('#screen canvas'),factor=c.width/960;
   const y=45+h*230,x=336*j,middle=p.x-g.cam+15;
   ctx.drawImage(c,(middle-210)*factor,(p.y-250)*factor,420*factor,275*factor,x,y,332,275*332/420);
   ctx.fillStyle='#261d14dd';ctx.fillRect(x,y,102,22);ctx.font='bold 13px serif';ctx.fillStyle='#fff0d0';ctx.fillText(K.heroes[h].name+' · '+p.hp+'/'+p.max,x+6,y+16);
  }names.push(p.id);
 }return {image:board.toDataURL('image/jpeg',.9),names};
});fs.writeFileSync(out+'equipment-states.jpg',Buffer.from(states.image.split(',')[1],'base64'));assert.equal(states.names.length,6);checks.push('all six riders transition to armed feet and unarmed combat, with their own equipment visible on the ground');await phaseView.close();
let direct=await browser.newPage();watch(direct);await direct.goto('file://'+tmp+'/index.html');await start(direct);await direct.close();checks.push('extracted file:// launch');
if(!process.env.SKIP_VIDEO){
let m=await browser.newContext({viewport:{width:960,height:540},recordVideo:{dir:tmp,size:{width:960,height:540}}}),q=await m.newPage();watch(q);await q.goto(url);await start(q);await q.addScriptTag({content:pilot});await q.evaluate(()=>input=()=>pilot(game));await q.waitForFunction(()=>game.p.x>350);await shot(q,'cavalry');await q.waitForFunction(()=>game.zone===1&&game.freeze>0,{},{timeout:30000});await shot(q,'combat');await q.waitForFunction(()=>game.zone===game.last,{},{timeout:55000});await q.waitForFunction(()=>game.zone===game.last&&game.freeze>0);await shot(q,'boss');await progress(q,'正在录制首关实战 · 章末决战');
 for(let continues=0;continues<4;continues++){
  await q.waitForFunction(()=>game.state==='won'||game.state==='lost',undefined,{timeout:90000});
  if(await q.evaluate(()=>game.state==='won'))break;
  await q.getByRole('button',{name:/原地续战|余命再起/}).click();
 }
 assert.equal(await q.evaluate(()=>game.state),'won');
 let v=q.video();await m.close();await v.saveAs(out+'battle.webm');}
assert.deepEqual(external,[]);assert.deepEqual(errors,[]);await progress(null,'浏览器测试已通过 · 十七章与三种手机视口');console.log(JSON.stringify(report,null,2));fs.writeFileSync(out+'browser.json',JSON.stringify(report,null,2)+'\n');
})().catch(async e=>{console.error(e,errors);await progress(null,'浏览器测试中断 · 正在检查');process.exitCode=1}).finally(async()=>{if(browser)await browser.close();server.close();fs.rmSync(tmp,{recursive:true,force:true})});
