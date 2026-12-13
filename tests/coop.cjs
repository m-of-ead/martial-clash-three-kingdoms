const {chromium}=require('playwright'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),cp=require('node:child_process'),assert=require('node:assert/strict');
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'duo-'));cp.execFileSync('python3',['-m','zipfile','-e','dist/3K-Warriors.zip',tmp]);
 const browser=await chromium.launch({channel:'chrome'}),errors=[];
 try{
  const ctx=await browser.newContext({viewport:{width:1280,height:840},hasTouch:true});
  const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));
  await p.route('http://play.test/**',r=>r.fulfill({path:path.join(tmp,new URL(r.request().url()).pathname)}));
  await p.goto('http://play.test/index.html');await p.click('#start');await p.click('#choose-two');
  assert.equal(await p.locator('.pick[aria-pressed=true]').count(),2);
  assert.equal(await p.locator('.pick:disabled').count(),5);
  assert.ok(await p.locator('[data-fighter="0"]').isDisabled());await p.click('#choose-one');
  assert.ok(await p.locator('[data-fighter="2"]').isDisabled());await p.click('#choose-two');
  for(const viewport of [{width:1280,height:840},{width:390,height:844},{width:844,height:390}]){
   await p.setViewportSize(viewport);const faces=await p.locator('.pick .face').evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect();return r.width/r.height}));
   assert.ok(faces.every(v=>Math.abs(v-.75)<.015));
  }
  await p.setViewportSize({width:1280,height:840});await p.locator('.versus').screenshot({path:'docs/qa/duo-select.jpg',quality:90});
  await p.click('#go');await p.waitForSelector('#battle:visible');if(await p.locator('#skip-opening').isVisible())await p.click('#skip-opening');await p.waitForFunction(()=>game?.p2&&!kind);
  const pos=()=>p.evaluate(()=>[game.p.x,game.p2.x]);const start=await pos();
  await p.keyboard.down('a');await p.keyboard.down('ArrowRight');await p.waitForTimeout(120);
  await p.keyboard.up('a');await p.keyboard.up('ArrowRight');const moved=await pos();assert.ok(moved[0]<start[0]&&moved[1]>start[1]);
  await p.keyboard.down('j');await p.keyboard.down('Comma');await p.waitForFunction(()=>game.p.attack&&game.p2.attack);await p.keyboard.up('j');await p.keyboard.up('Comma');
  await p.locator('#screen').screenshot({path:'docs/qa/duo-battle.jpg',quality:90});
  await p.click('#pause');await p.click('#modal .secondary');await p.reload();await p.click('#resume');await p.waitForFunction(()=>game?.p2?.id==='zhang'&&!kind);
  await p.evaluate(()=>{
   window.pads=[0,1].map(index=>({index,mapping:'standard',axes:[0,0],buttons:Array.from({length:16},()=>({pressed:false}))}));
   Object.defineProperty(navigator,'getGamepads',{value:()=>window.pads,configurable:true});
   window.pads[0].axes[0]=-1;window.pads[1].axes[0]=1;
  });
  await p.waitForFunction(()=>pad.x===-1&&pad2.x===1);
  async function fall(slot){
   await p.evaluate(slot=>{
    const target=slot===1?game.p:game.p2,ally=slot===1?game.p2:game.p;
    game.enemies.forEach(e=>e.stun=2000);target.x=game.cam+440;ally.x=game.cam+290;
    target.inv=0;target.hp=1;game.shots.push({x:target.x-8,dir:1,y:target.y,ttl:2,damage:35});
   },slot);
   await p.locator('#rejoin'+slot).waitFor({state:'visible'});
   assert.equal(await p.evaluate(()=>game.state==='fight'&&!paused&&!kind),true);
  }
  await fall(1);await p.keyboard.press('1');await p.waitForFunction(()=>game.p.hp===game.p.max);
  await fall(2);await p.evaluate(()=>window.pads[1].buttons[9].pressed=true);
  await p.waitForFunction(()=>game.p2.hp===game.p2.max&&!paused);
  await p.evaluate(()=>window.pads[1].buttons[9].pressed=false);
  await fall(2);await p.locator('#screen').screenshot({path:'docs/qa/duo-revive.jpg',quality:89});
  await p.locator('#rejoin2').tap();await p.waitForFunction(()=>game.p2.hp>0&&game.deaths===3);
  assert.equal(await p.evaluate(()=>read('chronicle-entry.v1').deaths),3);
  await p.evaluate(()=>{window.pads=[];});await p.waitForFunction(()=>!pad.x&&!pad2.x);
  await p.setViewportSize({width:844,height:390});
  const cdp=await ctx.newCDPSession(p);
  const left=await p.locator('#stick').boundingBox(),right=await p.locator('#stick2').boundingBox();
  assert.ok(left&&right&&right.x>left.x+left.width);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:left.x+left.width*.2,y:left.y+left.height/2,id:5},{x:right.x+right.width*.8,y:right.y+right.height/2,id:6}]});
  await p.waitForFunction(()=>dx===-1&&dx2===1);await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
  await p.waitForFunction(()=>!dx&&!dx2);await p.screenshot({path:'docs/qa/duo-touch.jpg',quality:90});
  await p.click('#pause');await p.click('#modal .secondary');await p.click('#start');await p.click('#leave-two');await p.click('#go');await p.waitForSelector('#battle:visible');if(await p.locator('#skip-opening').isVisible())await p.click('#skip-opening');await p.waitForFunction(()=>game&&!game.p2&&!kind);
  await p.click('#pause');await p.click('#join-midway');await p.waitForFunction(()=>game?.p2&&!kind&&!paused);
  await p.evaluate(()=>write('chronicle-entry.v1',{hero:0,stage:Chronicle.first,score:0,free:false,secondHero:0}));
  await p.reload();await p.click('#resume');await p.waitForFunction(()=>game?.p2&&!kind);
  assert.deepEqual(await p.evaluate(()=>[game.p.id,game.p2.id,read('chronicle-entry.v1').secondHero]),['guan','zhang',2]);
  assert.deepEqual(errors,[]);console.log('3:4 portraits, two-person selection, simultaneous keyboard and touch, gamepad routing, checkpoint and drop-in passed.');
 }finally{await browser.close();fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exit(1)});
