// Exercise the same archive, canvas compositor and chapter selection as a player.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const cp = require('node:child_process');

(async () => {
 const root = fs.mkdtempSync(path.join(os.tmpdir(), 'campaign-art-'));
 cp.execFileSync('python3', ['-m', 'zipfile', '-e', 'dist/3K-Warriors.zip', root]);
 const browser = await chromium.launch({ channel: 'chrome', args:['--mute-audio'] });
 try {
  const page = await browser.newPage({ viewport: { width: 1360, height: 900 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('http://art.test/**', r => r.fulfill({ path: path.join(root, new URL(r.request().url()).pathname) }));
  await page.goto('http://art.test/index.html');
  const chiefs = await page.locator('.chron-foot strong').allTextContents();
  assert.deepEqual(chiefs.map(t => t.trim().split(/\s+/u).at(-1)), ['程远志','吕布','车胄','颜良','蔡阳','李典','曹仁','曹纯','文聘','张辽','黄忠','张任','严颜','马超','刘循','张郃','夏侯渊']);
  await page.locator('.hero').screenshot({ path: 'docs/qa/six-generals.jpg', quality: 93 });
  await page.click('#view-map');
  assert.equal(await page.locator('.map-pin').count(), 17);
  await page.locator('.map-info select').selectOption('14');
  assert.match(await page.locator('.map-place').innerText(), /雒城至成都.*刘循/);
  assert.equal(await page.locator('.map-deploy').isDisabled(), true);
  await page.reload();
  assert.equal(await page.locator('#campaign-map').isVisible(), true);
  await page.locator('[data-pin="0"]').click();
  await page.locator('#campaign-map').screenshot({ path: 'docs/qa/campaign-map.jpg', quality: 90 });
  await page.click('.map-deploy');
  assert.match(await page.locator('.briefing').innerText(), /程远志[\s\S]*黄巾/);
  await page.keyboard.press('Escape');
  await page.click('[data-page="roster"]');
  await page.waitForFunction(()=>document.querySelectorAll('[data-stance][data-ready]').length===12);
  for (const card of await page.locator('.lineup button').all()) {
   await card.hover();
   await card.locator('canvas.demo').waitFor({state:'visible'});
   assert.equal(await page.locator('.lineup button[data-pose]').count(), 1);
   await page.mouse.move(0,0);
   await card.locator('canvas.demo').waitFor({state:'hidden'});
  }
  const result = await page.evaluate(async () => {
   const sheet = document.createElement('canvas'); sheet.width = 1250; sheet.height = 6 * 305 + 48;
   const ctx = sheet.getContext('2d'); ctx.fillStyle='#28251f';ctx.fillRect(0,0,sheet.width,sheet.height);
   ctx.font='bold 23px "Songti SC",serif';ctx.fillStyle='#f8ddb1';ctx.fillText('十七回敌将　／　阵前容貌与实战骑姿',18,32);
   const titles = [];
   const images = {};
   async function loadKey(key) {
    if (images[key]) return;
    const im = new Image(); im.src = 'assets/'+key+'.webp'; await im.decode(); images[key]=im;
   }
   await Promise.all(['horse','officer-faces','annal-battles','command-seats','officer-forms','strokes','hero-cuts','chapter-cast'].map(loadKey));
   for (const [i,s] of Annals.chapters.entries()) {
    const n = s.stage, g = K.create(0,n);
    g.zone=g.last-1;g.enemies=[];g.locked=false;g.p.x=g.endX+290;K.tick(g);
    let boss = g.enemies.find(e => e.big);
    if(s.opener){
     if(boss.title!=='曹操')throw Error('赤壁开场');
     g.shots.push({friendly:true,x:boss.x-12,y:boss.y,dir:1,ttl:2,damage:900});
     for(let j=0;j<65;j++)K.tick(g);
     boss=g.enemies.find(e=>e.big);
    }
    if (boss.title!==s.chief || boss.look!==s.officer || boss.portrait!==s.portrait || !boss.mount || boss.panel!==s.panel)
     throw Error(s.name+' '+[boss.title,boss.look,boss.portrait,boss.mount,boss.panel]);
    await Paint.load(0,n);
    Paint.draw(g);
    const x=i%3*416, y=48+Math.floor(i/3)*305;
    await loadKey(s.officer);await loadKey(StageArt.sheet(StageArt.seat(s.officer)));
    if(s.panel!=null){
     const im=images['annal-battles'],w=im.width/2,h=im.height/4,j=s.panel;
     const [cx,cy]=[[.665,.205],[.665,.18],[.633,.206],[.596,.23],[.685,.219],[.685,.20],[.616,.185]][j];
     ctx.drawImage(im,(j%2+cx)*w-h*.17,(Math.floor(j/2)+cy-.17)*h,h*.34,h*.34,x+7,y+6,100,100);
    }else ctx.drawImage(images['officer-faces'],s.portrait%4*128,Math.floor(s.portrait/4)*192,128,128,x+7,y+6,100,100);
    ctx.fillStyle='#f8da9e';ctx.font='bold 22px "Songti SC",serif';ctx.fillText(s.chief,x+7,y+133);
    ctx.font='15px "Songti SC",serif';ctx.fillText(s.name,x+7,y+156);
    ctx.save();ctx.translate(x+267,y+270);ctx.scale(.88,.88);StageArt.paint(ctx,images,StageArt.plan(boss),0,0,1,s.portrait,s.chief);ctx.restore();
    boss.mount=0;ctx.save();ctx.translate(x+68,y+290);ctx.scale(.74,.74);StageArt.paint(ctx,images,StageArt.plan(boss),0,0,1,s.portrait,s.chief);ctx.restore();
    titles.push(boss.title);
   }
   return { titles, jpg: sheet.toDataURL('image/jpeg',.9).split(',')[1] };
  });
  assert.equal(new Set(result.titles).size,17);
  fs.writeFileSync('docs/qa/enemy-faces.jpg',Buffer.from(result.jpg,'base64'));
  await page.setViewportSize({width:390,height:844});
  await page.click('[data-page="lobby"]');await page.click('#view-tales');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await page.locator('.hero').screenshot({path:'docs/qa/six-generals-phone.jpg',quality:88});
  await page.click('#view-map'); await page.locator('.map-info select').selectOption('16');
  assert.match(await page.locator('.map-place').innerText(),/夏侯渊/);
  assert.deepEqual(errors,[]);
  console.log('Seventeen chapter entries, seventeen mounted and standing rivals, map, hover and mobile pages passed.');
 } finally { await browser.close();fs.rmSync(root,{recursive:true,force:true}); }
})().catch(e=>{console.error(e);process.exit(1)});
