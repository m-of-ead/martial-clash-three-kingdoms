// Inspect only rider pixels. Horse, dust and shadows cannot hide a missing waist.
const {chromium}=require('playwright'),fs=require('node:fs'),cp=require('node:child_process');
const os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'rider-seams-'));
 cp.execFileSync('python3',['-m','zipfile','-e',process.env.RIDER_QA_ZIP||'dist/3K-Warriors.zip',dir]);
 const b=await chromium.launch({channel:'chrome',args:['--mute-audio']});
 try{
  const page=await b.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('http://riders.test/**',r=>r.fulfill({path:path.join(dir,new URL(r.request().url()).pathname)}));
  await page.goto('http://riders.test/index.html');
  const out=await page.evaluate(async()=>{
   const A=StageArt,F=Poses.frames,art={},cases=[];
   const first=['quake','lunge','counter','brace','ride','press','twincut','sweep','leap','gate','flank'];
   for(const s of Annals.chapters){
    cases.push([s.officer,s.chief,s.portrait,s.plan.split(':')[0]]);
    for(const r of Object.values(s.captains||{}).flat())cases.push([r.look,r.title,r.title==='杨龄'?7:-1,r.pattern.split(':')[0]]);
   }
   for(const [id,name] of A.cast.filter(([k])=>F[A.seat(k)])){
    if(!cases.some(([key,n])=>key===id&&n===name))cases.push([id,name,name==='曹操'?5:name==='张角'?12:undefined,null]);
   }
   const keys=new Set(['horse','hero-cuts','strokes','officer-forms','command-seats','officer-faces',...cases.map(([k])=>A.sheet(A.seat(k)))]);
   await Promise.all([...keys].map(async k=>{const im=new Image();im.src='assets/'+k+'.webp';await im.decode();art[k]=im}));
   const probe=document.createElement('canvas');probe.width=370;probe.height=286;
   const ctx=probe.getContext('2d',{willReadFrequently:true}),sx=185,sy=173;
   // Read painted boot pixels at the same depth below the saddle, independent
   // of weapon bounds, trailing hair or projected face-to-belt distance.
   const strip=document.createElement('canvas');strip.width=1024;strip.height=16;
   const sample=strip.getContext('2d',{willReadFrequently:true}),bootSpans={};
   for(const m of F['hero-cuts']){
    const [x,y,w,h]=m.crop;
    const base=Math.round((m.bootY+m.origin[1])*Poses.density);
    const top=base-12,height=Math.min(base+3,h)-top;
    sample.clearRect(0,0,strip.width,height);
    sample.drawImage(art['hero-cuts'],x,y+top,w,height,0,0,w,height);
    const pixels=sample.getImageData(0,0,w,height),width=pixels.width;
    let left=width,right=-1;
    for(let j=0;j<pixels.data.length/4;j++)if(pixels.data[j*4+3]>180){
     left=Math.min(left,j%width);right=Math.max(right,j%width);
    }
    if(right<=left)throw Error(m.study+' near boot absent');
    (bootSpans[m.study]??=[]).push(right-left+1);
   }
   for(const [study,widths] of Object.entries(bootSpans)){
    if(Math.max(...widths)/Math.min(...widths)>1.12)throw Error(study+' painted boot changes scale: '+widths);
   }
   function components(){
    const {width:w,height:h}=probe,alpha=ctx.getImageData(0,0,w,h).data;
    const seen=new Uint8Array(w*h),stack=new Int32Array(w*h),sizes=[];
    for(let i=0;i<w*h;i++){
     if(seen[i]||alpha[i*4+3]<42)continue;
     let size=0,n=1;stack[0]=i;seen[i]=1;
     while(n){const p=stack[--n];size++;
      for(const q of [p-1,p+1,p-w,p+w]){if(q<0||q>=w*h||seen[q]||alpha[q*4+3]<42)continue;seen[q]=1;stack[n++]=q;}
     }
     if(size>65)sizes.push(size);
    }
    return sizes.sort((a,b)=>b-a);
   }
   const focus=['程远志','夏侯渊','关羽','赵云','马超','文聘'];
   const proof=document.createElement('canvas');proof.width=1200;proof.height=6*219+70;
   const ink=proof.getContext('2d');ink.fillStyle='#272723';ink.fillRect(0,0,proof.width,proof.height);
   const label=(c,t,x,y,size)=>{c.fillStyle='#f3d6a1';c.font='bold '+size+'px "Songti SC",serif';c.fillText(t,x,y)};
   label(ink,'马上俯击　／　完整骑姿',16,31,25);
   ['起手','下斩或下刺','收势','回到鞍位'].forEach((s,i)=>label(ink,s,155+269*i,59,16));
   let worst=0,worstCase=null,checked=0;const breaks=[],names=[];
   for(const [id,name,portrait,mode] of cases){
    const o={id,look:id,portrait,hp:100,mount:650,face:1,x:0,y:0,walk:0};
    names.push(name);
    for(const level of [false,true])for(const back of [false,true]){
     if(back&&!K.heroes.some(h=>h.id===id))continue;
     const a={type:'normal',startup:12,active:9,recovery:15,t:0,mode,missile:id==='huang'};
     a.aim=A.mountedAim(o,a,{x:back?-105:105,y:0,mount:level?650:0},back);
     for(let t=0;t<=36;t++){
      a.t=t;const parts=A.plan({...o,attack:t===36?null:a}),r=parts[1],m=F[r.id][r.i];
      for(const face of [-1,1]){
       ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,probe.width,probe.height);
       A.paint(ctx,art,[r],sx,sy-F.horse[parts[0].i].seat[1],face,portrait);
       const comps=components(),ratio=(comps[1]||0)/comps[0];
       if(!comps.length||ratio>.13)breaks.push([name,t,back,face,+ratio.toFixed(3),r.id,r.i]);
       if(ratio>worst){worst=ratio;worstCase={name,t,back,face,level,frame:r.i};}checked++;
      }
      const row=focus.indexOf(name),col=[3,15,26,36].indexOf(t);
      if(!back&&!level&&row>=0&&col>=0){
       const y=70+row*219;if(col===0)label(ink,name,12,y+106,21);
       ink.save();ink.beginPath();ink.rect(121+col*269,y,266,216);ink.clip();
       ink.translate(250+col*269,y+200);ink.scale(.71,.71);A.paint(ink,art,parts,0,0,1,portrait);ink.restore();
      }
     }
    }
   }
   return {names,checked,bootSpans,worst,worstCase,breaks,jpg:proof.toDataURL('image/jpeg',.94).split(',')[1]};
  });
  const jpg=out.jpg;delete out.jpg;
  if(!process.env.RIDER_QA_ZIP){
   fs.writeFileSync('docs/qa/mounted-continuity.jpg',Buffer.from(jpg,'base64'));
   fs.writeFileSync('docs/qa/mounted-continuity.json',JSON.stringify({zip:require('../dist/inventory.json').sha256,...out},null,2)+'\n');
  }
  console.log(JSON.stringify(out));assert.deepEqual(errors,[]);assert.deepEqual(out.breaks,[]);
 }finally{await b.close();fs.rmSync(dir,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exit(1)});