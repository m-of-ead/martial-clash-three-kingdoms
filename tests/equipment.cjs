// Render full silhouettes from the packaged sprites and production compositor.
const fs=require('fs'),os=require('os'),path=require('path'),cp=require('child_process');
const {chromium}=require('playwright');
(async()=>{
 const t=fs.mkdtempSync(path.join(os.tmpdir(),'3k-gear-'));let b;
 try{
  cp.execFileSync('python3',['-m','zipfile','-e','dist/3K-Warriors.zip',t]);
  b=await chromium.launch({channel:'chrome'});
  const p=await b.newPage();
  await p.route('http://trial.test/**',r=>r.fulfill({path:path.join(t,new URL(r.request().url()).pathname)}));
  await p.goto('http://trial.test/index.html');
  for(const kind of ['equipment','zhao-sword']){
   const data=await p.evaluate(async kind=>{
    const overview=kind==='equipment';
    const poses=overview?StageArt.cast.filter(([id])=>Poses.frames[id]?.length===12||StageArt.infantry(id)).map(([id,n])=>[id,0,n+(['guan','zhao','zhang'].includes(id)?' · 别传':'')]):[0,5,6].map(i=>['zhao-foot',i,StageArt.name('zhao-foot',i)]);
    const w=overview?360:275,h=overview?310:222,floor=h-36,d=overview?1:1.5,canvas=document.createElement('canvas');
    canvas.width=3*w*d;canvas.height=Math.ceil(poses.length/3)*h*d;
    const c=canvas.getContext('2d');c.scale(d,d);c.fillStyle='#ddcbac';c.fillRect(0,0,canvas.width,canvas.height);
    for(let j=0;j<poses.length;j++){
     const [id,i,n]=poses[j],x=(j%3)*w,y=Math.floor(j/3)*h,part=StageArt.part(id,i),im=new Image();
     im.src='assets/'+id+'.webp';await im.decode();
     if(part.w>w || floor+part.y<0 || floor+part.y+part.h>floor+9)throw Error('outside frame '+id);
     c.fillStyle='#a96447';c.fillRect(x,y+floor,w,1);
     StageArt.paint(c,{[id]:im},[part],x+(w-part.w)*.5-part.x,y+floor);
     c.fillStyle='#36251d';c.textAlign='center';c.font='bold 16px serif';c.fillText(n,x+w*.5,y+h-13);
    }
    return canvas.toDataURL('image/jpeg',.96);
   },kind);
   fs.writeFileSync('docs/qa/'+kind+'.jpg',Buffer.from(data.split(',')[1],'base64'));
  }
 }finally{if(b)await b.close();fs.rmSync(t,{force:true,recursive:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
