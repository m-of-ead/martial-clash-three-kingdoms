// In-game pose review. Uses the combat compositor and the exact packaged atlas.
(()=>{
const rows=StageArt.cast,open=document.createElement('button');open.className='secondary review-open';open.textContent='逐帧校阅 →';$('#roster .heading').append(open);
const pane=document.createElement('section');pane.id='studio';pane.hidden=true;$('#roster').append(pane);
pane.innerHTML='<div class="studio-top"><small>POSE STUDY　/　动作校阅</small><button class="secondary" id="studio-close">返回图鉴</button></div><div class="studio-layout"><div class="roster-list" aria-label="角色名单"></div><div class="bench"><small id="class-name"></small><h2 id="model-name"></h2><div class="twins"><figure><figcaption id="reference-label">基准姿势</figcaption><canvas id="neutral" width="500" height="315" aria-label="基准姿势"></canvas></figure><figure><figcaption id="action-name"></figcaption><canvas id="pose" width="500" height="315" aria-label="当前动作"></canvas></figure></div><div id="pose-buttons"></div><div class="transport"><label>身高对照 <select id="ref"><option value="">本角色</option><option value="guan">关羽</option><option value="zhao">赵云</option><option value="zhang">张飞</option><option value="guan-foot">关羽步战</option><option value="zhao-foot">赵云步战</option><option value="zhang-foot">张飞步战</option><option value="huang">黄忠</option><option value="wei">魏延</option><option value="ma">马超</option></select></label><button class="secondary" id="cycle">连播</button><label><input type="checkbox" id="lines" checked> 标定线</label><output id="metrics"></output></div><p>朱红线为落脚基准，金色标记为面部与腰带。战马标示马背与鞍点。左右共用相同画幅与比例。</p><p>按姿势逐张查看，连播用于检查尺寸变化。实战节奏以战场为准。</p></div></div>';
const requestedModel=new URLSearchParams(location.search).get('model');
let selected=rows.some(([key])=>key===requestedModel)?requestedModel:'guan',i=0,frames=[],gen=0,images={},timer=null;
for(let [id,n,cat] of rows){let b=document.createElement('button');b.dataset.model=id;b.innerHTML='<span>'+n+'</span><small>'+cat+'</small>';b.onclick=()=>choose(id);$('.roster-list').append(b)}
let grid=$('#roster .grid');
const gallery=document.createElement('section');gallery.className='gallery';grid.before(gallery);
gallery.innerHTML='<div class="studio-top"><small>WARRIORS　/　六将同尺</small><button class="secondary" id="ink" aria-pressed="false">查看剪影</button></div><div class="lineup">'+K.heroes.map(h=>'<button data-who="'+h.id+'"><span class="stance-view"><canvas aria-label="'+h.name+'待命" data-stance="'+h.id+'" width="510" height="405"></canvas><canvas class="demo" width="510" height="405" aria-hidden="true" hidden></canvas></span><b>'+h.name+'</b><small>'+h.signature+' ↗</small></button>').join('')+'</div><p>移到武将上可看出招，点选可查名技。触屏轻点预演，再点查看。</p>';
$('#ink').onclick=e=>{let on=gallery.classList.toggle('ink');e.target.setAttribute('aria-pressed',on);e.target.textContent=on?'查看原画':'查看剪影'};
const demoAtlases=new Map();
function atlasFor(id){
 if(!demoAtlases.has(id)){const im=new Image();im.src='assets/'+id+'.webp';demoAtlases.set(id,im.decode().then(()=>im).catch(e=>{demoAtlases.delete(id);throw e}));}
 return demoAtlases.get(id);
}
// The gallery and dossier use the very same frame as an idle combatant.
// Do not decode all six large sheets when the player enters the lobby.
$('#roster').addEventListener('draw-stances',async()=>{
 const pending=$$('canvas[data-stance]:not([data-ready])');
 if(!pending.length)return;
 await Promise.all(pending.map(async canvas=>{
  const id=canvas.dataset.stance;
  try{
   const im=await atlasFor(id),c=canvas.getContext('2d');
   const m=Poses.frames[id][0],d=m.density||Poses.density;
   c.clearRect(0,0,510,405);
   c.drawImage(im,...m.crop,Math.round((126-m.origin[0])*d),Math.round((263-m.origin[1])*d),m.crop[2],m.crop[3]);
   canvas.dataset.ready='1';
  }catch{toast('武将图鉴暂未加载完整，重进可再试');}
 }));
});
let activePreview,armedTap;
for(const b of $$('[data-who]')){
 const id=b.dataset.who,canvas=b.querySelector('.demo'),ctx=canvas.getContext('2d');
 let generation=0,handle=0;
 const stop=()=>{generation++;clearTimeout(handle);canvas.hidden=true;delete b.dataset.pose;if(activePreview===stop)activePreview=null;};
 async function demonstrate(){
  if(activePreview===stop)return;
  activePreview?.();activePreview=stop;const current=++generation;
  let im;try{im=await atlasFor(id)}catch{stop();return}
  if(current!==generation||gallery.hidden||page!=='roster')return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const frames=reduced?[[5,500]]:[[4,180],[5,235],[6,205]];
  function showFrame(i){
   if(current!==generation)return;
   if(i===frames.length){stop();return}
   const [pose,duration]=frames[i];canvas.hidden=false;b.dataset.pose=String(pose);
   ctx.setTransform(1.5,0,0,1.5,0,0);ctx.clearRect(0,0,340,270);
   StageArt.paint(ctx,{[id]:im},[StageArt.part(id,pose)],126,263);
   handle=setTimeout(()=>showFrame(i+1),duration);
  }
  showFrame(0);
 }
 b.onpointerenter=e=>{if(e.pointerType==='mouse')demonstrate()};
 b.onpointerleave=stop;b.onfocus=()=>{if(b.matches(':focus-visible'))demonstrate()};b.onblur=stop;
 b.onclick=e=>{
  if(e.pointerType==='touch'&&armedTap!==id){armedTap=id;demonstrate();return}
  armedTap=null;stop();selected=id+'-sig';$('#ref').value=id;open.click();
 };
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)activePreview?.()});

gallery.insertAdjacentHTML('beforeend','<details id="census"><summary>全员同尺　/　武将、主将、兵卒与乡民</summary><p>脚线到脸中心为面高，单位为游戏像素。长柄超出画幅时，可点开全图。</p><div class="all-people"></div></details>');
let started=false;
$('#census').ontoggle=async()=>{if(!$('#census').open||started)return;started=true;
 const faces=await atlasFor("officer-faces");
 for(let [key,n,role,portrait] of K.lineup()){
  let id=key,b=document.createElement('button'),v=Poses.frames[id][0];
  b.innerHTML='<canvas width="260" height="205"></canvas><b>'+n+'</b><small>'+role+' · 面高 '+Math.round(-v.face[1])+' / 头高 '+v.head.toFixed(1)+' px</small>';
  b.onclick=()=>{selected=id;$('#ref').value='guan-foot';open.click()};$('.all-people').append(b);
  let im=new Image();im.src='assets/'+id+'.webp';await im.decode();
  StageArt.paint(b.firstChild.getContext('2d'),{[id]:im,'officer-faces':faces},[StageArt.part(id,0)],111,202,1,portrait,n);
 }
 const folk=await atlasFor('village-props');
 for(const [key,n] of Object.entries({mother:'抱婴妇人',mat:'负席者',basket:'提篮妇人',elder:'扶杖老者',runner:'少年',farmer:'农人',porter:'车夫',potter:'抱罐老妇',carrier:'背篓人'})){
  const b=document.createElement('button'),seq=Village.clips[key];let idx=0;
  b.innerHTML='<canvas width="260" height="205"></canvas><b>'+n+'</b><small></small>';$('.all-people').append(b);
  const repaint=()=>{const m=seq[idx],ctx=b.firstChild.getContext('2d'),w=m.crop[2]/m.density,h=m.crop[3]/m.density;ctx.clearRect(0,0,260,205);ctx.drawImage(folk,...m.crop,124-m.face[0],202-h,w,h);b.lastChild.textContent='面高 '+Math.round(-m.face[1])+' · 步态 '+(idx+1)+' / 6';};
  b.onclick=()=>{idx=(idx+1)%seq.length;repaint();};repaint();
 }
 $('#census').dataset.ready='yes';
};
const cavalry=document.createElement('details');cavalry.id='cavalry';
cavalry.innerHTML='<summary>骑将同尺　/　六将与敌军主将</summary><label>对照 <select id="rider-group"><option value="all">全部骑将</option><option value="pair">关羽与张飞</option></select></label> <label>骑姿 <select id="riding-pose"></select></label><div class="mounted-grid"></div>';
gallery.append(cavalry);
const ridingPoses=['驻马','行进','蓄势','骑击','收势','扬蹄','斜击步兵','回身击步兵','回身击骑将'];
const poseMenu=cavalry.querySelector('#riding-pose'),groupMenu=cavalry.querySelector('#rider-group');
if(new URLSearchParams(location.search).get('cavalry')==='pair')groupMenu.value='pair';
for(const [i,label] of ridingPoses.entries())poseMenu.add(new Option(label,i));
const riders=rows.filter(([id])=>!!Poses.frames[StageArt.seat(id)]);
const saddleImages={};
function ridingStudy(id,choice){
 const chapter=Chronicle.chapters.find(s=>s.officer===id);
 const actor={id,look:id,portrait:chapter?.portrait,hp:100,x:0,y:0,face:1,mount:650,walk:choice===1?1:0};
 if(choice>=2){
  const a={type:choice===5?'rear':'normal',mode:chapter?.plan?.split('|')[0]?.split(':')[0],
           startup:8,active:8,recovery:8,t:choice===2?3:choice===4?18:10,missile:id==='huang'};
  const back=choice>=7&&K.heroes.some(h=>h.id===id);
  if(choice!==5)a.aim=StageArt.mountedAim(actor,a,{x:back?-105:105,y:0,mount:choice===3||choice===8},back);
  actor.attack=a;
 }
 return StageArt.plan(actor);
}
let loaded;
async function drawCavalry(){
 if(!loaded){
  const ids=new Set(['horse','guard','hero-cuts','strokes','officer-forms','command-seats',...riders.map(([id])=>StageArt.sheet(StageArt.seat(id)))]);
  loaded=Promise.all([...ids].map(async id=>{const im=new Image();im.src='assets/'+id+'.webp';await im.decode();saddleImages[id]=im;}));
 }
 try{await loaded;}catch{loaded=null;cavalry.dataset.ready='error';return;}
 const grid=cavalry.querySelector('.mounted-grid'),choice=Number(poseMenu.value);
 grid.replaceChildren();
 const pair=groupMenu.value==='pair';grid.classList.toggle('rider-pair',pair);
 for(const [id,name] of riders){
  if(pair&&id!=='guan'&&id!=='zhang')continue;
  const cell=document.createElement('figure'),canvas=document.createElement('canvas'),caption=document.createElement('figcaption');
  canvas.width=510;canvas.height=272;caption.textContent=name;cell.append(canvas,caption);grid.append(cell);
  const c=canvas.getContext('2d'),parts=ridingStudy(id,choice);
  c.fillStyle='#393631';c.fillRect(0,0,510,272);c.fillStyle='#957e61';c.fillRect(0,248,510,1);
  c.translate(236,248);c.scale(.78,.78);
  StageArt.paint(c,saddleImages,[StageArt.part('guard',0)],-231,0,1);
  StageArt.paint(c,saddleImages,parts,0,0,1);
 }
 cavalry.dataset.ready='yes';
}
cavalry.ontoggle=()=>{if(cavalry.open)drawCavalry()};poseMenu.onchange=groupMenu.onchange=drawCavalry;
// Slow motion and stepping use the same pose planner, horse and atlas as combat.
const strip=document.createElement('details');
strip.id='stroke-study';
strip.innerHTML='<summary>马上下击 · 整身慢放</summary><div class="stroke-controls"><label>骑将 <select></select></label><button type="button" class="secondary" data-play>慢放</button><button type="button" class="secondary" data-next>下一帧</button><output aria-live="polite"></output></div><canvas width="880" height="720" aria-label="骑战整身逐帧对照"></canvas>';
gallery.prepend(strip);
const riderSelect=strip.querySelector('select'), frameText=strip.querySelector('output');
const ownerIds=[...new Set(Poses.frames.strokes.map(m=>m.owner))];
for(const id of ownerIds){
 const chapter=Chronicle.chapters.find(s=>s.officer===id);
 const name=chapter?.chief||rows.find(r=>r[0]===id)?.[1]||id;
 riderSelect.add(new Option(name,id));
}
let sampleTick=0,playing=false,studyTimer=null,strokeLoad=null;
function stopStudy(){clearInterval(studyTimer);studyTimer=null;playing=false;strip.querySelector('[data-play]').textContent='慢放';}
async function drawStudy(){
 if(!strokeLoad)strokeLoad=Promise.all(['horse','strokes'].map(async id=>{
  const im=new Image();im.src='assets/'+id+'.webp';await im.decode();return [id,im];
 })).then(Object.fromEntries);
 const atlas=await strokeLoad, id=riderSelect.value;
 const actor={id,face:1,hp:1,mount:650};
 const a={startup:12,active:8,recovery:12,t:sampleTick,type:'normal'};
 a.aim=StageArt.mountedAim(actor,a,null);
 const plan=StageArt.plan({...actor,attack:sampleTick<32?a:null});
 const ctx=strip.querySelector('canvas').getContext('2d');
 ctx.setTransform(2,0,0,2,0,0);ctx.fillStyle='#282923';ctx.fillRect(0,0,440,360);
 ctx.fillStyle='#665848';ctx.fillRect(10,338,420,1);
 StageArt.paint(ctx,atlas,plan,178,336);
 frameText.textContent=(sampleTick<12?'起手':sampleTick<20?'下击':sampleTick<32?'收势':'驻马')+' · '+(sampleTick+1)+' / 33';
}
function nextPose(){
 function index(t){
  const a={id:riderSelect.value,hp:1,mount:650,attack:t<32?{t,startup:12,active:8,recovery:12}:null};
  return StageArt.plan(a)[1].i;
 }
 const before=index(sampleTick);
 do{sampleTick=(sampleTick+1)%33;}while(index(sampleTick)===before&&sampleTick!==32);
 drawStudy();
}
strip.querySelector('[data-next]').onclick=()=>{stopStudy();nextPose();};
strip.querySelector('[data-play]').onclick=()=>{
 if(playing){stopStudy();return;}
 playing=true;strip.querySelector('[data-play]').textContent='暂停';
 studyTimer=setInterval(()=>{if(document.hidden||!strip.open||page!=='roster'){stopStudy();return;}sampleTick=(sampleTick+1)%33;drawStudy();},90);
};
riderSelect.onchange=()=>{sampleTick=0;drawStudy();};
strip.ontoggle=()=>{if(strip.open)drawStudy();else stopStudy();};
const requestedStroke=new URLSearchParams(location.search).get('stroke');
if(requestedStroke){if(ownerIds.includes(requestedStroke))riderSelect.value=requestedStroke;show('roster');strip.open=true;requestAnimationFrame(()=>strip.scrollIntoView());}
if(new URLSearchParams(location.search).has('cavalry')){show('roster');cavalry.open=true;requestAnimationFrame(()=>cavalry.scrollIntoView());}
function stop(){clearInterval(timer);timer=null;$('#cycle').textContent='连播';$('#cycle').setAttribute('aria-pressed','false')}
function leave(){activePreview?.();armedTap=null;stop();gen++;gallery.hidden=true;pane.hidden=true;grid.hidden=false;gallery.hidden=false;open.hidden=false;images={}}
open.onclick=()=>{gallery.hidden=true;pane.hidden=false;grid.hidden=true;open.hidden=true;choose(selected);$('#studio-close').focus()};
$('#studio-close').onclick=()=>{leave();open.focus()};$$('[data-page]').forEach(b=>b.addEventListener('click',leave));document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pane.hidden&&page==='roster'&&!modal.open){e.preventDefault();e.stopPropagation();leave();open.focus()}},true);
function line(c,x,y,X,Y,col){c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function dot(c,x,y){c.strokeStyle='#ffcd63';c.lineWidth=1.5;c.beginPath();c.arc(x,y,3,0,2*Math.PI);c.stroke()}
function paint(canvas,id,n){
 let c=canvas.getContext('2d'),x=190,y=273;
 c.clearRect(0,0,canvas.width,canvas.height);
 let parts=StageArt.seated(id)?ridingStudy(id==='rider'?'guan':id.slice(0,-5),n):[StageArt.part(id,n)];
 StageArt.paint(c,images,parts,x,y,1);
 if(!$('#lines').checked)return;
 c.lineWidth=1;c.setLineDash([6,5]);line(c,0,y,500,y,'#ff795b');line(c,x,17,x,294,'#eed7ab70');c.setLineDash([]);
 for(let part of parts){
  let m=Poses.frames[part.id][part.i],X=x+part.x+m.origin[0],Y=y+part.y+m.origin[1];
  let a=m.face||m.croup,b=m.belt||m.withers;
  line(c,X+a[0],Y+a[1],X+b[0],Y+b[1],'#ffcf70');for(let v of [a,b,m.seat].filter(Boolean))dot(c,X+v[0],Y+v[1]);
 }
}
function draw(v){
 if(!frames.length)return;i=v;let [id,n]=frames[i],m=Poses.frames[id][n];
 $('#action-name').textContent=String(i+1).padStart(2,'0')+'　/　'+StageArt.name(id,n);
 $('#metrics').textContent=(n===0&&!StageArt.seated(id)&&!id.endsWith('-sig')&&!['horse','rider','guan-detail'].includes(id)?'面部离地 '+Math.round(-m.face[1])+' px　':'')+(m.barrel?'马背基准 '+m.barrel:'面腰距约 '+Math.round(m.trunk))+' px'+(m.spearMetres||['zhao','zhao-seat'].includes(id)?'　枪全长 '+(m.propLength/86.5).toFixed(2)+' 米':'');
 let base=$('#ref').value||selected;$('#reference-label').textContent=rows.find(r=>r[0]===base)[1]+' / 基准姿势';paint($('#neutral'),base,0);paint($('#pose'),id,n);
 $$('#pose-buttons button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
}
async function choose(key){
 stop();let token=++gen;selected=key;frames=[];$('#pose-buttons').replaceChildren();
 $('#studio').setAttribute('aria-busy','true');$('#metrics').textContent='载入中…';
 let ids=[selected];if(selected==='guan')ids.push('guan-detail');
 try{let next={};await Promise.all([...ids,...($('#ref').value&&$('#ref').value!==selected?[$('#ref').value]:[]),...(StageArt.seated(selected)?['horse','hero-cuts','strokes','officer-forms','command-seats']:[])].map(id=>new Promise((ok,no)=>{let im=new Image;im.onload=()=>{next[id]=im;ok()};im.onerror=no;im.src='assets/'+StageArt.sheet(id)+'.webp'})));if(token!==gen)return;images=next;
 let [,name,group,gear]=rows.find(a=>a[0]===key);$('#model-name').textContent=name+' · '+gear;$('#class-name').textContent=group+'　/　'+key.toUpperCase();$$('[data-model]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.model===key));
 for(let id of ids)for(let j of StageArt.poseOrder(id)){let index=frames.length;frames.push([id,j]);let b=document.createElement('button');b.textContent=StageArt.name(id,j);b.onclick=()=>{stop();draw(index)};$('#pose-buttons').append(b)}
 draw(0);
 }catch{if(token===gen)$('#metrics').textContent='图集载入失败，可重新选择角色。'}finally{if(token===gen)$('#studio').setAttribute('aria-busy','false')}
}
$('#cycle').onclick=()=>{if(timer){stop();return}if(!frames.length)return;$('#cycle').textContent='暂停';$('#cycle').setAttribute('aria-pressed','true');timer=setInterval(()=>{if(page!=='roster'||pane.hidden||!frames.length)return stop();draw((i+1)%frames.length)},300)};
$('#lines').onchange=()=>draw(i);$('#ref').onchange=()=>choose(selected);let query=new URLSearchParams(location.search).get('compare');if(K.heroes.some(h=>h.id===query))$('#ref').value=query;
const soldier=new URLSearchParams(location.search).get('infantry');
if(StageArt.infantry(soldier)){selected=soldier;show('roster');open.click()}
})();
if(new URLSearchParams(location.search).get('review')==='1'){show('roster');$('.review-open').click()}

if(new URLSearchParams(location.search).has('lineup'))show('roster');
if(new URLSearchParams(location.search).has('cast')){show('roster');$('#census').open=true;}
// Same atlas, lengths and world scale as a weapon resting on the battlefield.
(()=>{
 const sheet=document.createElement('details');sheet.id='arsenal';sheet.className='weapon-study';
 sheet.innerHTML='<summary>专属兵器 · 同尺对照</summary><canvas width="940" height="504" aria-label="六件专属兵器与赵云站姿按同尺绘制"></canvas><p>从柄尾量到刃尖。赵云按游戏设定取身高 1.80 米，每格 0.5 米。</p>';
 $('#roster .gallery').after(sheet);
 let ready=false;
 sheet.ontoggle=async()=>{if(!sheet.open||ready)return;const load=async key=>{const im=new Image();im.src='assets/'+key+'.webp';await im.decode();return im;};
  const [weapons,figure]=await Promise.all([load('armaments'),load('zhao-bare')]);const c=sheet.querySelector('canvas').getContext('2d');
  const zoom=2.06,left=345,halfMetre=86.5*zoom/2;
  c.fillStyle='#262522';c.fillRect(0,0,940,504);
  c.font='14px system-ui';c.textAlign='center';c.fillStyle='#dfc596';
  for(let k=0;k<=6;k++){const x=left+k*halfMetre;c.fillText(k*.5+' m',x,30);c.fillStyle='#5e574a';c.fillRect(x,40,1,421);c.fillStyle='#dfc596';}
  c.save();c.translate(107,414);c.scale(zoom,zoom);StageArt.paint(c,{'zhao-bare':figure},[StageArt.part('zhao-bare',0)],0,0);c.restore();
  c.fillStyle='#ba9965';c.fillRect(13,414,185,1);c.fillRect(13,414-155.7*zoom,185,1);
  c.textAlign='center';c.font='bold 18px serif';c.fillStyle='#eddbba';c.fillText('赵云  ·  1.80 米',106,450);
  for(const [i,h] of K.heroes.entries()){
   const weapon=K.gear[i],r=Poses.frames.armaments[i].crop,y=71+i*70,w=weapon.length*zoom,ht=w*r[3]/r[2];
   c.textAlign='left';c.font='bold 18px serif';c.fillStyle='#f4e1c0';c.fillText(weapon.name,214,y-2);
   c.font='13px system-ui';c.fillStyle='#ceb88f';c.fillText(h.name+'  /  '+(weapon.length/86.5).toFixed(2)+' m',214,y+18);
   c.drawImage(weapons,...r,left,y-ht/2,w,ht);
  }
  ready=true;sheet.dataset.ready='yes';
 };
 if(new URLSearchParams(location.search).has('arsenal')){show('roster');sheet.open=true;sheet.scrollIntoView();}
})();
