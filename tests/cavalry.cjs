// Compare the packaged actors and scenery at the same world scale as the game.
const {chromium}=require('playwright'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),cp=require('node:child_process');
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'cavalry-'));
 cp.execFileSync('python3',['-m','zipfile','-e','dist/3K-Warriors.zip',tmp]);
 const b=await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:1100,height:780}});await p.route('http://study.test/**',r=>r.fulfill({path:path.join(tmp,new URL(r.request().url()).pathname)}));
  await p.goto('http://study.test/index.html');
  const files=await p.evaluate(async()=>{
   const F=Poses.frames,A=StageArt,out={};
   const all=A.cast.filter(r=>['武将','敌兵','主将','前锋'].includes(r[2])),riders=all.filter(([id])=>F[A.seat(id)]);
   const images={};const keys=new Set(['horse','hero-cuts','strokes','officer-forms','command-seats','officer-faces',...all.map(r=>r[0]),...riders.map(([id])=>A.sheet(A.seat(id)))]);
   await Promise.all([...keys].map(async key=>{const im=new Image;im.src='assets/'+key+'.webp';await im.decode();images[key]=im;}));
   function riding(id,pose){
    const chapter=Chronicle.chapters.find(s=>s.officer===id),o={id,hp:100,x:0,y:0,face:1,mount:650,walk:pose===1};
    if(chapter)o.portrait=chapter.portrait;
    if(pose>=2){
     const a={type:pose===5?'rear':'normal',mode:chapter?.plan.split(':')[0],t:pose===2?3:pose===4?17:10,startup:8,active:8,recovery:8};
     if(pose!==5)a.aim=A.mountedAim(o,a,{x:95,y:0});
     o.attack=a;
    }
    return A.plan(o);
   }
   function board(w,h){const el=document.createElement('canvas');el.width=w;el.height=h;const c=el.getContext('2d');c.fillStyle='#393732';c.fillRect(0,0,w,h);return c}
   function label(c,s,x,y,size=20){c.fillStyle='#f7e2bb';c.font='600 '+size+'px Georgia, "Songti SC", serif';c.fillText(s,x,y)}
   function line(c,x,y,w){c.fillStyle='#9d8064';c.fillRect(x,y,w,1)}
   function save(c,key){out[key]=c.canvas.toDataURL('image/jpeg',.89).split(',')[1];}
   const row=board(1960,Math.ceil(K.lineup().length/5)*316+72);
   label(row,'全员步战同尺　／　以足底对齐，头高不计发髻与盔缨',25,39,25);
   for(const [i,[id,name,role,portrait]] of K.lineup().entries()){
    const x=i%5*392,y=Math.floor(i/5)*316+68,foot=y+262;line(row,x,foot,390);
    A.paint(row,images,[A.part(id,0)],x+155,foot,1,portrait);
    label(row,name+'　'+role,x+14,foot+24);const f=F[id][0];
    label(row,'脚底至面中 '+(-f.face[1]).toFixed(0)+'　头高 '+f.head.toFixed(1)+' px',x+14,foot+48,15);
   }
   save(row,'cast-at-scale');
   const cast=K.lineup(),cell=215,rh=230,chart=board(8*cell,67+Math.ceil(cast.length/2)*rh);
   label(chart,'出场人物同尺　／　每组依次为待命、蓄势、击出、收势',18,36,24);
   for(const [j,[id,name,role,portrait]] of cast.entries()){
    const left=j%2*4*cell,top=67+Math.floor(j/2)*rh,ground=top+198;
    line(chart,left+5,ground,4*cell-10);
    for(const [k,pose] of [0,4,5,6].entries()){
     const x=left+cell*k;chart.save();chart.translate(x+89,ground);chart.scale(.69,.69);
     A.paint(chart,images,[A.part(id,pose)],0,0,1,portrait);chart.restore();
    }
    label(chart,name+' · '+role,left+8,ground+23,16);
   }
   save(chart,'combat-scale');
   const heights=[305,294,275,294,282,294,338];
   const pair=board(900,65+heights.reduce((sum,h)=>sum+h,0));
   label(pair,'关羽与张飞　／　同尺度、同落脚线',24,38,26);
   const ids=['guan','zhang'];
   for(let r=0;r<7;r++){
    const top=65+heights.slice(0,r).reduce((sum,h)=>sum+h,0),foot=top+heights[r]-36,pose=r-1;
    const ref=r?riding('guan',pose)[1]:A.part('guan',0),m=F[ref.id][ref.i];
    const targetY=foot+ref.y+m.origin[1]+m.face[1];
    pair.fillStyle=r%2?'#34332f':'#403c35';pair.fillRect(0,top,900,heights[r]);
    pair.save();pair.strokeStyle='#937752';pair.setLineDash([5,8]);pair.beginPath();
    pair.moveTo(18,targetY);pair.lineTo(882,targetY);pair.stroke();pair.restore();
    line(pair,18,foot,864);
    label(pair,r?A.name('rider',pose):'步战',20,top+24,16);
    for(const [col,id] of ids.entries()){
     const x=col?635:200,parts=r?riding(id,pose):[A.part(id,0)];
     A.paint(pair,images,parts,x,foot);
     label(pair,col?'张飞':'关羽',x-18,foot+24,18);
    }
   }
   save(pair,'guan-zhang-scale');
   for(const [group,entries] of [['heroes',riders.filter(r=>r[2]==='武将')],['commanders',riders.filter(r=>r[2]!=='武将')]]){
    const c=board(6*330,entries.length*211+52);
    for(let i=0;i<6;i++)label(c,A.name('rider',i),i*330+14,33);
    for(const [j,[id,name]] of entries.entries())for(let pose=0;pose<6;pose++){
     const x=pose*330,y=52+j*211;
     c.save();c.beginPath();c.rect(x,y,330,211);c.clip();line(c,x,y+177,328);
     c.translate(x+134,y+177);c.scale(.60,.60);A.paint(c,images,riding(id,pose),0,0);c.restore();if(!pose)label(c,name,x+7,y+201,18);
    }
    save(c,'saddles-'+group);
   }
   const swing=board(1440,570);
   for(let r=0;r<2;r++){
    const g=K.create(1,12),p=g.p,e=g.enemies[0];p.x=530;p.face=1;e.x=400;e.y=p.y;Object.assign(e,{id:r?'dun':'guard',mount:r?650:0,stun:300,hp:100});g.enemies=[e];g.items=[];
    for(let i=0;i<4;i++)K.tick(g,{x:1});K.tick(g,{x:-1,a:true});const a=p.attack;
    for(let step=0;step<3;step++){
     const goal=[0,a.startup,a.startup+a.active+a.recovery-2][step];while(p.attack&&a.t<goal)K.tick(g,{});
     const x=step*480,y=r*285;swing.save();swing.beginPath();swing.rect(x,y,480,285);swing.clip();line(swing,x,y+239,480);
     swing.translate(x+288,y+239);swing.scale(.83,.83);A.paint(swing,images,A.plan(e),e.x-p.x,0,e.face);A.paint(swing,images,A.plan(p),0,0,p.face);swing.restore();
     label(swing,(r?'骑将':'步兵')+'　'+['转肩','回击','归鞍'][step],x+12,y+270);
    }
   }
   save(swing,'return-strike');
   const scenes=board(1280,Math.ceil(K.stages.length/2)*148+48);
   label(scenes,'战场横卷　／　每关左、中、右三处取景',12,30);
   const src=document.querySelector('#screen canvas');
   for(const [n,s] of K.stages.entries()){
    await Paint.load(0,n);const g=K.create(0,n);g.items=[];g.enemies=[];g.p.x=-1500;g.t=180;
    const x=n%2*640,y=48+Math.floor(n/2)*148;label(scenes,s.name,x+6,y+19,16);
    for(const [j,k] of [0,.5,1].entries()){
     g.cam=g.endX*k;Paint.draw(g);scenes.drawImage(src,0,src.height*.13,src.width,src.height*.70,x+j*212,y+30,211,94);
    }
   }
   save(scenes,'battlefield-scrolls');return out;
  });
  for(const [key,value] of Object.entries(files))fs.writeFileSync('docs/qa/'+key+'.jpg',Buffer.from(value,'base64'));
  await p.goto('http://study.test/index.html?cavalry=pair');
  const caps=p.locator('#cavalry figcaption');
  await p.waitForFunction(()=>document.querySelector('#cavalry')?.dataset.ready==='yes');
  require('node:assert/strict').deepEqual(await caps.allTextContents(),['关羽','张飞']);
  await p.selectOption('#riding-pose','5');
  await p.selectOption('#rider-group','all');
  await p.waitForFunction(()=>document.querySelectorAll('#cavalry figure').length>2);
 }finally{await b.close();fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exit(1)});
