// Run against an extracted package. Capture the renderer at simulation speed.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const url=process.argv[2],out=process.argv[3]||'docs/qa';
const ids=['guard','archer','elite','levy','retainer','en'];
function save(name,data){fs.writeFileSync(path.join(out,name),Buffer.from(data.split(',')[1],'base64'))}

(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  const errors=[];
  try{
    const page=await browser.newPage({viewport:{width:1280,height:800}});
    page.on('pageerror',e=>errors.push(String(e)));
    await page.goto(url+'?infantry=guard');
    await page.waitForSelector('#studio[aria-busy=false]:visible');
    for(const id of ids){
      await page.click('[data-model="'+id+'"]');
      await page.waitForSelector('#studio[aria-busy=false]');
      assert.equal(await page.locator('#pose-buttons button').count(),17);
      assert.equal(await page.locator('#pose-buttons button').nth(8).textContent(),'近脚前送');
    }
    const boards=await page.evaluate(async ids=>{
      const art={};
      for(const id of ids){const im=new Image();im.src='assets/'+id+'.webp';await im.decode();art[id]=im}
      // Check the painted alpha, independent of the contact arithmetic in the engine.
      const pixel=document.createElement('canvas');pixel.width=12;pixel.height=12;
      const pc=pixel.getContext('2d',{willReadFrequently:true});
      for(const id of ids)for(const i of StageArt.poseOrder(id).slice(1,9)){
        const f=Poses.frames[id][i];
        pc.clearRect(0,0,12,12);
        StageArt.paint(pc,art,[StageArt.part(id,i)],6-f.plant,6);
        const mask=pc.getImageData(3,3,6,4).data;
        if(!Array.from(mask).some((a,j)=>j%4===3&&a>160))throw Error(id+' missing contact in painted boot '+i);
      }
      function sheet(indices,title){
        const cw=192,rh=192,margin=78;
        const canvas=document.createElement('canvas');canvas.width=margin+indices.length*cw;canvas.height=70+ids.length*rh;
        const c=canvas.getContext('2d');c.fillStyle='#302d27';c.fillRect(0,0,canvas.width,canvas.height);
        c.fillStyle='#f6e9cd';c.font='bold 21px serif';c.fillText(title,15,27);
        c.font='16px serif';
        indices.forEach((i,k)=>c.fillText(StageArt.name(ids[0],i),margin+k*cw+15,57));
        for(const [j,id] of ids.entries()){
          const baseline=70+(j+1)*rh-10;
          c.fillStyle='#e6d2aa';c.fillText(StageArt.cast.find(r=>r[0]===id)[1],12,baseline-67);
          c.fillStyle='#9c835d';c.fillRect(margin,baseline,canvas.width-margin,1);
          c.save();c.strokeStyle='#766e5c';c.setLineDash([3,7]);const line=baseline+Poses.frames[id][0].face[1];
          c.beginPath();c.moveTo(margin,line);c.lineTo(canvas.width,line);c.stroke();c.restore();
          for(const [k,i] of indices.entries()){
            const f=Poses.frames[id][i],x=margin+k*cw+75;
            StageArt.paint(c,art,[StageArt.part(id,i)],x,baseline);
            if(f.plant!=null){c.fillStyle='#ffbd65';c.fillRect(x+f.plant-3,baseline+1,6,2)}
          }
        }
        return canvas.toDataURL('image/jpeg',.93);
      }
      return [sheet([0,4,5,6,7,8,9,10,11],'步兵姿态  ·  同一倍率与脚线   /   虚线为各人待机脸高'),sheet([1,2,3,12,13,14,15,16],'步兵行走  ·  同一倍率与脚线   /   金点为承重脚')];
    },ids);
    save('infantry-poses.jpg',boards[0]);save('infantry-strides.jpg',boards[1]);
    // Real input and encounter AI. The player remains stationary while the units advance.
    await page.goto(url);await page.click('#start');await page.click('#go');
    if(await page.locator('#skip-opening').isVisible())await page.click('#skip-opening');
    const frames=await page.evaluate(()=>{
      paused=true;
      const g=K.create(0,12);g.notice=0;g.t=260;g.p.x=150;g.p.y=400;g.p.mount=0;
      const canvas=document.querySelector('#battle canvas'),clip=document.createElement('canvas');
      clip.width=640;clip.height=256;
      const ctx=clip.getContext('2d'),result=[];
      for(let t=0;t<=108;t++){
        if(t%3===0){
          Paint.draw(g);const d=canvas.width/960;
          ctx.drawImage(canvas,236*d,185*d,704*d,282*d,0,0,640,256);result.push(clip.toDataURL('image/jpeg',.91));
        }
        K.tick(g);
      }
      return result;
    });
    const temp=fs.mkdtempSync(path.join(os.tmpdir(),'infantry-film-'));
    try{
      frames.forEach((data,i)=>fs.writeFileSync(path.join(temp,i+'.jpg'),Buffer.from(data.split(',')[1],'base64')));
      require('node:child_process').execFileSync(process.env.PIL_PYTHON||'python3',['-c',
        'from pathlib import Path\nfrom PIL import Image\nimport sys\np=Path(sys.argv[1]); fs=[Image.open(i).convert("RGB") for i in sorted(p.glob("*.jpg"),key=lambda i:int(i.stem))]; palette=fs[len(fs)//2].quantize(colors=255); fs=[im.quantize(palette=palette,dither=0) for im in fs]; fs[0].save(sys.argv[2],save_all=True,append_images=fs[1:],duration=50,loop=0)',temp,path.join(out,'infantry-field.gif')]);
    }finally{fs.rmSync(temp,{recursive:true,force:true})}
    assert.deepEqual(errors,[]);
    console.log('6 roles, 102 studio poses, 48 painted boot contacts, 37 real-time field samples');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
