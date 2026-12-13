const Paint=(()=>{
const art={},cream='#fff1ce',gold='#f1c479',canvas=document.querySelector('#screen canvas'),c=canvas.getContext('2d',{alpha:false});
async function load(hero,stage,equipment=!!K.stages[stage].scene,partner=null){
 const id=K.heroes[hero].id,s=K.stages[stage];
 let names=[StageArt.foot(id,stage>=3&&!equipment),id+'-sig',StageArt.seat(id),'horse',s.battleScene||'scene'+stage,s.battleScene==='scene-zhuo'?'ground-zhuo':'ground'+s.biome,'scenery-mid','scenery-near','elite','guard','archer','levy','retainer','flight-arrow','waymarks',...s.extras,...s.chiefs,'props'];
 if(Number.isInteger(partner)&&K.heroes[partner]){
  const who=K.heroes[partner].id;names.push(StageArt.foot(who,stage>=3&&!equipment),who+'-sig',StageArt.seat(who));
  if(equipment)names.push(StageArt.bare(who));
  if(partner===0&&(stage<3||equipment))names.push('guan-detail');
 }
 if(s.panel!=null)names.push('annal-battles');
 if(s.trait==='bridge'||s.fields)names.push('kin');
 if(s.event==='convoy')names.push('village-props','wei');
 if(s.fields)names.push(...s.fields,'village-props','gate-officers');
 if(s.officer)names.push(s.officer,StageArt.sheet(StageArt.seat(s.officer)),'officer-faces');
 if(s.trait==='mercy'||StageArt.hasOfficerForm(s.portrait))names.push('officer-forms');
 if(s.opener)names.push('admiral',StageArt.sheet(StageArt.seat('admiral')));
 if(stage===Chronicle.first)names.push('ritualist','ritualist-seat','ascended','overture','chapter-cast','camp-ground','guan','zhang','dao','command-seats',StageArt.seat('guan'),StageArt.seat('zhang'));
 names.push('hero-cuts','strokes');
 if(s.battleScene==='scene-zhuo')names.push('village-props');
 if(equipment)names.push('armaments',StageArt.bare(id));
 if(!hero&&(stage<3||equipment))names.push('guan-detail');
 for(const key of [...s.chiefs,...s.extras,...(s.event==='convoy'?['elite']:[])]){
  if(key==='en')continue;
  let look=StageArt.officerLook(key);names.push(look,StageArt.sheet(StageArt.seat(look)));
 }
 names=[...new Set(names)];
 await Promise.all(names.map(id=>art[id]?Promise.resolve():new Promise((ok,no)=>{let im=new Image();im.onload=()=>{art[id]=id.startsWith("ground")?feather(im):im;ok()};im.onerror=()=>no(Error(id));im.src='assets/'+id.replace('scene-scroll-','chronicle-')+'.webp'})));
 const leading=[id,K.heroes[partner]?.id,s.officer];
 if(stage===Chronicle.first)leading.push('guan','zhang');
 StageArt.prepareRiders(art,leading);
 for(let key in art)if(key!=='riders'&&!names.includes(key))delete art[key];
}
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function text(str,x,y,size=14,color=cream,align='left'){c.font='bold '+size+'px "Songti SC",Georgia,serif';c.fillStyle=color;c.textAlign=align;c.shadowColor='#160e08';c.shadowBlur=3;c.fillText(str,x,y);c.shadowBlur=0}
function sprite(id,f,x,y,h,face=1,offset=0){let r=rects[id][f],w=h*r[2]/r[3];c.save();c.translate(x,y);c.scale(face,1);c.drawImage(art[id],...r,-w*(.5-offset),-h,w,h);c.restore()}
function shadow(x,y,rx,ry){
 c.save();c.translate(x,y-1);c.scale(rx,ry);
 let grad=c.createRadialGradient(0,0,0,0,0,1);
 grad.addColorStop(0,'#160c05a8');grad.addColorStop(.57,'#1b10096a');grad.addColorStop(1,'#24160a00');
 c.fillStyle=grad;c.beginPath();c.arc(0,0,1,0,Math.PI*2);c.fill();c.restore();
}
function actor(g,o,p=g.p===o||g.p2===o){
 let x=StageArt.project(o.x,g.cam),y=o.y-o.z-(o.arc||0),a=o.attack;
 let parts=StageArt.plan(o,p&&g.state==='won');
 let top=parts.at(-1),meta=Poses.frames[top.id][top.i];
 let faceY=top.y+meta.origin[1]+(meta.face?.[1]||0)-21;
 c.save();
 if(!p&&!o.hp)c.globalAlpha=o.dead/32;
 shadow(x,o.y,o.mount?94:55,o.mount?10:8);
 if(!p&&a&&a.t<=a.startup){
  c.strokeStyle='#f34824';c.lineWidth=3;c.beginPath();c.ellipse(x,o.y,34,6,0,0,Math.PI*2);c.stroke();
  if(!o.command||g.stage!==Chronicle.first)text(a.label||'!',x,y+faceY,17,'#ffdf7c','center');
 }
 if(o.command&&a&&a.mode!=='thunder'&&a.t<=a.startup){
  let w=a.reach+a.active*a.step,back=a.all?a.reach:0;
  c.save();c.translate(x,o.y);c.scale(o.face,1);c.fillStyle='#ff3e191f';
  c.beginPath();c.moveTo(-back,-a.lane);c.lineTo(w,a.track*a.active-a.lane);c.lineTo(w,a.track*a.active+a.lane);c.lineTo(-back,a.lane);c.closePath();c.fill();
  rect(0,-1,w*(a.t/a.startup),2,'#ffb558cc');c.restore();
 }
 if(p){c.strokeStyle=o.slot===2?'#86dcf8bd':'#ffe5a17d';c.lineWidth=1.5;c.beginPath();c.ellipse(x,o.y,33,6,0,0,Math.PI*2);c.stroke();}
 if(p&&o.inv&&Math.floor(g.t/5)%2)c.globalAlpha=.94;
 if(o.title==='邓茂'){
  const phase=a&&(a.t<a.startup?'wind':a.t<a.startup+a.active?'hit':'recover');
  if(o.mount&&o.hp){
   StageArt.paint(c,art,[parts[0]],x,y,o.face);
   const seat=Poses.frames.horse[parts[0].i].seat;
   FirstChapter.cast(c,art,phase==='hit'?'deng-ride-hit':'deng-ride',x+seat[0]*o.face,y+seat[1],1,o.face);
  }else{
   const key=!o.hp?'fallen':o.stun?'hurt':phase==='wind'?'raise':phase==='hit'?'strike':phase?'recover':o.walk?'step'+(Math.floor((o.stride||0)/18)%3):'guard';
   FirstChapter.cast(c,art,'deng-'+key,x,y,1,o.face);
  }
 }else if(o.title==='程远志'&&!o.mount){
  const key=!o.hp?'fallen':a?(a.t<a.startup?'wind':a.t<a.startup+a.active?'cut':'guard'):o.walk?'step'+(Math.floor((o.stride||0)/20)%2):'guard';
  FirstChapter.cast(c,art,'cheng-'+key,x,y,1,o.face);
 }else{
  StageArt.paint(c,art,parts,x,y,o.face,o.portrait,o.title);
  if(g.stage===Chronicle.first&&!p&&!o.title&&!o.mount)FirstChapter.uniform(c,art,parts[0],x,y,o.face);
 }
 if(o.phase===3&&a?.mode==='palm'){
  const [hx,hy]=meta.grip;
  const handX=x+o.face*hx,handY=y+hy;
  if(a.t>=a.startup&&a.t<a.startup+a.active){
   const end=x+o.face*a.reach,ey=o.y-103;
   electricLine(handX,handY,end,ey,g.t);
  }else if(a.t<a.startup){
   c.strokeStyle='#d3f9ff';c.beginPath();c.arc(handX,handY,3+5*a.t/a.startup,0,Math.PI*2);c.stroke();
  }
 }
 if(p&&g.t<o.paralyzedUntil){
  electricLine(x-14,y-96,x+12,y-49,g.t);text('麻痹',x,y+faceY-12,14,'#bcecff','center');
 }
 if(StageArt.aiming(o)&&top.id!=='hero-cuts'&&top.id!=='strokes'&&a.t<=a.startup){let v=StageArt.nock(o);drawArrow(v.x-g.cam,v.y,v.dir,v.length,v.slope);}
 if(o.command&&Duel.exposed(o))text('隙',x,y+faceY,14,gold,'center');
 c.restore();
 if(p&&g.p2&&!g.opening)return o.hp?{x,y:y+faceY,foot:o.y,slot:o.slot,mount:o.mount}:null;
 if(p&&(g.t<120||g.p2))text((o.slot||1)+'P ▾',x,y+faceY,13,o.slot===2?'#96e6ff':gold,'center');
 if(!p&&o.hp&&o.hp<o.max&&!(g.stage===Chronicle.first&&o.command)){
  rect(x-21,y+faceY-9,42,4,'#251b19');rect(x-20,y+faceY-8,40*o.hp/o.max,2,'#ff7844');
 }
}
function villageImage(m,x,y){
 c.drawImage(art['village-props'],...m.crop,x,y,m.crop[2]/m.density,m.crop[3]/m.density);
}
function passerby(o){
 const {x,y,scale,m,cart,origin}=o;
 c.save();c.translate(x,y);c.scale(-scale,scale);
 shadow(0,0,35,4);
 if(cart){
  const {angle,spin,radius}=cart,bed=Village.clips.cart[0];
  const wheelX=m.hand[0]-origin+cart.offset;
  shadow(wheelX,0,45,5);
  c.save();c.translate(wheelX,-radius);
  c.save();c.rotate(angle);villageImage(bed,-bed.axle[0],-bed.axle[1]);c.restore();
  c.rotate(spin);villageImage(Village.clips.wheel[0],-radius,-radius);c.restore();
 }
 villageImage(m,-origin,-m.crop[3]/m.density);
 c.restore();
}
// Render cast members through the same registered horse and foot poses used
// by the combat simulation. Background fighters never enter the target list.
function extra(g,id,x,y,face,t,opts={}){
 const o={id,x,y,face,hp:100,z:0,walk:0,stride:0,...opts};
 const screen=x-g.cam,scale=opts.scale||1;
 if(screen<-230||screen>1190)return;
 c.save();c.translate(screen,y);c.scale(scale,scale);
 if(id==='liu'||o.mount&&o.hp){
  // A slow procession keeps the contact hoof planted in every gait drawing.
  const frame=o.walk?[1,2,3,4][Math.floor((o.stride||0)/16)%4]:0;
  const horse=StageArt.mounted(frame)[0],floor=horse.y+horse.h;
  shadow(0,1,91,7);shadow(-58*face,0,21,3);shadow(62*face,0,19,3);
  const [sx,sy]=Poses.frames.horse[frame].seat;
  if(id==='liu'){
   StageArt.paint(c,art,[horse],0,-floor,face);
   FirstChapter.cast(c,art,opts.point?'liu-point':'liu-rest',sx*face,sy-floor,1,face);
  }else{
   const planned=StageArt.plan(o),rider=planned[1];
   const pos=Poses.frames.horse[planned[0].i].seat;
   const seated={...rider,x:rider.x+sx-pos[0],y:rider.y+sy-pos[1]};
   StageArt.paint(c,art,[horse,seated],0,-floor,face,o.portrait,o.title);
  }
 }else{
  const pose=StageArt.plan(o);
  shadow(0,1,34,4);StageArt.paint(c,art,pose,0,0,face,o.portrait,o.title);
  if(o.yellow)FirstChapter.uniform(c,art,pose[0],0,0,face);
 }
 c.restore();
}
function rebel(x,y,t,kind,phase,scale){
 const key=phase<13?'wind':phase<27?'strike':'ready';
 c.save();c.translate(x,y);c.scale(scale,scale);shadow(0,0,38,5);
 FirstChapter.cast(c,art,'yellow-'+kind+'-'+key,0,0,1,-1);c.restore();
}
function skirmish(g,t,combat=false){
 // The Han front advances from the left. The yellow line faces back toward it.
 const center=(combat?534:1630)-g.cam;
 const ground=combat?313:373,scale=combat?.76:1;
 function han(dx,dy,phase,unit,size){
  const recoil=phase>48&&phase<68?8*Math.sin((phase-48)*Math.PI/20):0;
  extra(g,unit,center+g.cam+(dx-recoil)*scale,ground+dy*scale,1,t,
   {scale:scale*size,attack:phase<39?{type:'normal',t:phase,startup:13,active:9,recovery:17}:null,stun:recoil>3?5:0});
 }
 function yellow(dx,dy,phase,kind,size){
  const step=phase<32?14*Math.sin(phase*Math.PI/32):0;
  rebel(center+(dx-step)*scale,ground+dy*scale,t,kind,phase,scale*size);
 }
 const rear=(t+43)%93,front=t%93;
 han(-173,-30,rear,'levy',.80);yellow(163,-30,(rear+45)%93,'spear',.80);
 han(-91,-12,(rear+19)%93,'guard',.89);yellow(75,-12,(rear+62)%93,'shield',.89);
 han(-47,6,front,'guard',1);yellow(51,8,(front+46)%93,'spear',1);
}
function brothers(g,t,id){
 const enter=id==='C04'?Director.ease(t/112):1;
 const progress=id==='C05'?Director.ease(t/119):0;
 const entry=-84*(1-enter),travel=84*enter;
 // All three halt on the same stretch of road, with room to see the hooves.
 extra(g,'liu',-416+entry,350,1,t,{walk:enter<.998,point:enter>.80,stride:travel,scale:.94});
 // The volunteer chosen by the player already rides in front at the halt.
 // Do not drive through the other mount to get into position at the cut.
 const party=K.party(g),cast=party.length===2?party.map(p=>p.id):[party[0].id==='guan'?'zhang':'guan',party[0].id];
 for(const index of party.length===2?[1,0]:[0,1]){
  const name=cast[index],selected=party.find(q=>q.id===name);
  const home=index?108:-154,ground=party.length===2?(index?337:382):370+index*19;
  const goal=selected?selected.x:home;
  extra(g,name,home+entry+(goal-home)*progress,ground+(selected?selected.y-ground:0)*progress,1,t,
   {mount:650,walk:enter<.998||progress>0&&progress<1&&!!selected,stride:travel+Math.abs(goal-home)*progress,scale:(.96+Math.min(index*.015,.04))*(1-progress)+progress});
 }
}
function aftermath(g,scene){
 const party=K.party(g).filter(o=>o.hp>0),late=scene.index===1;
 // First reveal the cost and the standard on the ground. Then come closer to Liu Bei.
 const close=late?Director.ease(scene.local/88):0;
 c.save();c.translate(280,355);c.scale(1+close*.13,1+close*.13);c.translate(-280,-355);
 FirstChapter.backdrop(c,art,1);
 FirstChapter.birds(c,183+scene.t*.54,117-39*Director.ease(scene.t/400),scene.t/60);
 for(let i=0;i<9;i++){
  const f=(scene.t/260+i/9)%1;
  FirstChapter.glow(c,551+f*44,220-f*55,11+12*f,'#eed6b2',.12*(1-f));
 }
 FirstChapter.cast(c,art,'fallen-colours',115,356,.86);
 // A villager supports a neighbour at the roadside until the troops clear a path.
 shadow(541,324,42,4);FirstChapter.cast(c,art,'villagers-aid',541,324,.74);
 const reserve=K.party(g).length===1?['guan','zhang'].find(h=>h!==party[0].id):null;
 if(reserve)extra(g,reserve,g.cam+347,347,1,scene.t,{scale:.83,equipment:true,armed:true});
 if(party[1])extra(g,party[1].id,g.cam+405,353,-1,scene.t,{...party[1],scale:.88,attack:null,walk:0,face:-1,z:0});
 shadow(213,391,38,5);FirstChapter.cast(c,art,late&&scene.local>24?'liu-address':'liu-stand',213,391,1,1);
 const lead=party[0];extra(g,lead.id,g.cam+732,389,-1,scene.t,{...lead,walk:0,attack:null,face:-1,z:0});
 c.restore();
}
function departure(g,s){
 const scene=g.opening,shot=Director.cue(scene,K.party(g)),t=scene.local,id=shot.id;
 if(id[0]==='P'){
  FirstChapter.drawComic(c,art,scene,shot);
  FirstChapter.comicCaption(c,text,scene);return;

 }else if(id==='C01'){
  FirstChapter.camp(c,art,t);
 }else if(id==='B05'){
  // Start on the commander. Open to the two sides on the last phrase,
  // arriving at the simulation's actual positions before handing over.
  const open=Director.ease((t-67)/137);
  const party=K.party(g).filter(o=>o.hp>0);
  for(const o of [...g.enemies,...party].sort((a,b)=>a.y-b.y)){
   const index=party.indexOf(o);
   if(index<0){actor(g,o);continue;}
   const x=g.cam+(party.length===1?260:180+index*193);
   const y=party.length===1?368:338+index*49;
   const distance=Math.hypot(o.x-x,o.y-y);
   actor(g,{...o,x:x+(o.x-x)*open,y:y+(o.y-y)*open,
    walk:open>0&&open<1&&distance>18,stride:distance*open,attack:null,face:1},true);
  }
  c.restore();
 }else if(scene.kind==='ending'){
  aftermath(g,scene);
 }else{
  if(id==='C02'){
   // Pull away from the voice of the commander to reveal the two lines.
   // The move includes the scenery, shadows and entire troop.
   c.save();
   const push=reduced?1:1+.44*(1-Director.ease((t-52)/84));
   c.translate(940,285);c.scale(push,push);c.translate(-940,-285);
  }
  field(g);
  if(id==='C02'||id==='C03'){
   skirmish(g,scene.t);extra(g,'yan',1980,390,-1,t,{title:'程远志',mount:650,portrait:0,
    attack:id==='C02'?{mode:'signal',t}:null});
   if(id==='C02')c.restore();
  }
  // Village.frame already culls on the left edge in screen coordinates.
  // A second camera offset used to make the last carrier vanish mid-road.
  if(id==='C03'||id==='C04'){
   const people=[...scene.people].sort((a,b)=>a.y-b.y);
   for(const o of people)if(id==='C03'||o.y<350)passerby(o);
   if(id==='C04'){
    brothers(g,t,id);
    for(const o of people)if(o.y>=350)passerby(o);
   }
  }
  if(id==='C05'){
   // The same rear ranks are already visible when the first input is read.
   roadParty(g,t+2*93-shot.length);
   brothers(g,t,id);
  }
  // The camera reveals the same positions, items and depth order the
  // player will get on the first live tick. Nothing slides in on idle feet.
  if(id==='C05')for(const o of [...g.items,...g.enemies].sort((a,b)=>a.y-b.y))
   if(o.hp===undefined)prop(g,o);else actor(g,o);
  village(g,'near');
 }
 FirstChapter.caption(c,text,shot);
}
function prop(g,o){
let x=StageArt.project(o.x,g.cam);if(x< -140||x>1100)return;
 if(o.id==='horse'){
  const frame=o.walk?1+Math.floor(o.stride/16)%4:0,horse=StageArt.mounted(frame);
  shadow(x,o.y,94,10);StageArt.paint(c,art,horse,x,o.y-horse[0].y-horse[0].h,o.face||1);
  const p=K.party(g).find(p=>p.hp&&!p.mount&&Math.abs(p.x-o.x)<57&&Math.abs(p.y-o.y)<36);
  if(p&&!o.walk){
   const canRide=!p.equipment||p.armed&&p.hp>p.max*K.equipmentRules.unseat;
   if(canRide||g.stage!==Chronicle.first)text(canRide?'A · 上马':'伤重难骑',x,o.y-165,12,gold,'center');
  }
  return;
 }
 if(o.id==='torch'){shadow(x,o.y,18,4);rect(x-4,o.y-45,8,45,'#542916');flame(x,o.y-38,34,g.t);if(g.zone===g.last)text('伏火',x,o.y-85,14,gold,'center');return;}
 if(o.hidden){text('✧',x,o.y-4,14,gold);return;}
 if(o.id==='weapon'){
  let index=K.heroes.findIndex(h=>h.id===o.owner),weapon=K.gear[index],r=Poses.frames.armaments[index].crop;
  const w=weapon.length,h=w*r[3]/r[2],remaining=Math.ceil((o.expires-g.t)/60);
  shadow(x,o.y,w*.45,5);c.save();c.translate(x,o.y);c.scale(o.face||1,1);
  c.drawImage(art.armaments,...r,-w/2,-h,w,h);c.restore();
  text(weapon.name+'　'+remaining+' 秒',x,o.y-h-5,13,remaining<=5?'#ff9a66':gold,'center');return;
 }
 let [f,h,r]=StageArt.props[o.id];shadow(x,o.y,r*1.55,Math.max(3,r*.28));sprite('props',f,x,o.y,h);}
function flame(x,y,h,t){
 for(let j=0;j<2;j++){let H=h*(j?.64:1)*(1+.13*Math.sin((t+x)/9)),w=H*.28;c.fillStyle=j?'#ffe99c':'#f26929d5';c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x-w*1.5,y-6,x-w*.3,y-H*.68,x+w,y-H);c.bezierCurveTo(x+w*.2,y-H*.5,x+w*1.4,y-4,x,y);c.fill();}
}
function feather(im){
 const el=document.createElement('canvas');el.width=im.width;el.height=im.height;
 const ctx=el.getContext('2d');ctx.drawImage(im,0,0);
 let fade=ctx.createLinearGradient(0,0,0,50);fade.addColorStop(0,'transparent');fade.addColorStop(1,'black');
 ctx.fillStyle=fade;ctx.globalCompositeOperation='destination-in';ctx.fillRect(0,0,el.width,el.height);return el;
}
function scenery(g,plane,layout){
 let id='scenery-'+plane;
 for(let [side,x,y,w] of layout){let left=StageArt.project(x,g.cam,plane);
 if(left+w< -8||left>968)continue;
 let r=Poses.frames[id][2*K.stages[g.stage].biome+side].crop,h=r[3]/r[2]*w;
 c.drawImage(art[id],...r,left,y-h,w,h);}
}
const middle=[[0,-88,292,315],[1,788,291,375],[0,1540,289,280]];
// Near silhouettes only cross the bottom margin of the playfield.
const near=[[0,-94,496,306],[1,688,499,298],[0,1295,500,328],[1,1990,500,300],[0,2480,493,285]];
function tile(g,id,plane,y,w,h){
 const off=StageArt.project(-12,g.cam,plane);
 for(let i=Math.floor((-8-off)/w);off+i*w<969;i++){
  let left=Math.round(off+i*w);c.save();c.translate(left+(i%2?w:0),y);c.scale(i%2?-1:1,1);c.drawImage(art[id],0,0,w+1,h);c.restore();
 }
}
// The middle layer follows the village route. The close bank passes below the fighters.
function village(g,plane){
 if(plane==='mid'){
  const {x,y,scale}=Village.store,m=Village.clips.store[0],w=m.crop[2]/m.density;
  if(x-g.cam-w*scale/2<960&&x-g.cam+w*scale/2>0){
   c.save();c.translate(x-g.cam,y);c.scale(scale,scale);
   shadow(0,-2,w*.42,9);
   villageImage(m,-w/2,-m.crop[3]/m.density);
   c.restore();
  }
  return;
 }
 const layout=[[2,-512,510,195],[0,135,499,132],[1,824,505,178],[2,1360,511,215],
               [0,2020,502,150],[2,2730,507,205],[1,3515,516,245],[1,4135,509,209],[1,5400,501,194]];
 for(const [i,world,y,w] of layout){
  const x=StageArt.project(world,g.cam,plane);
  if(x+w<0||x>960)continue;
  const r=Poses.frames['village-props'][i].crop,h=w*r[3]/r[2];
  c.drawImage(art['village-props'],...r,x,y-h,w,h);
 }
}
// Zhuo is a single continuous painting. The camera moves from the distant
// orchard towards a close camp wall, so its parallax gradually increases.
function zhuo(g){
 const im=art['scene-zhuo'],cam=g.cam;
 const left=Math.max(8,Math.min(im.width-968,120+cam*(.5+.00005*cam)));
 const t=(g.opening?.kind==='opening'?g.opening.t-60*Director.openingLength:g.t+(g.opening?.t||g.challengeTime||0))/60;
 c.save();c.translate(-left,0);
 c.drawImage(im,0,0,im.width,302,0,0,im.width,302);
 for(const [x,y,w,h] of [[433,113,114,72],[2134,91,50,34],[2996,18,232,90]]){
  if(x+w<left-10||x>left+970)continue;
  for(let i=0;i<w;i+=4){
   const u=i/w,wind=t*4.4-i*.044;
   const rise=u*h*(.067*Math.sin(wind)+.032*Math.sin(wind*1.8-.7));
   const span=Math.min(4,w-i);
   c.drawImage(im,x+i,310,span,h,x+i,y+rise,span+.45,h);
  }
 }
 if(left<1950&&left>540){
  FirstChapter.glow(c,1549,102,86,'#ffce70',.13+.06*Math.sin(t*1.2));
  // The reflection follows the current between the bridge piles.
  for(let i=0;i<21;i++){
   const x=1772+Math.sin(i*11+t*1.25)*(8+i*1.14);
   rect(x,237+i*1.78,5+i%6*3,.92,'rgba(255,228,145,'+(.29+.24*Math.sin(t*3+i*1.7))+')');
  }
 }
 const flock=1820-((t%26+26)%26)*78;
 if(flock>left-90&&flock<left+980)FirstChapter.birds(c,flock,81+23*Math.sin(flock/118),t);
 const raised=g.beacon?.state==='raised';
 for(const [x,y,signal] of [[2069,51,true],[2717,234,false],[3257,234,false]]){
  if(x<left-95||x>left+997)continue;
  const heat=signal&&raised?1.45:1;
  FirstChapter.glow(c,x,y-9,53*heat,'#ffab39',.36+.09*Math.sin(t*9+x));
  flame(x,y,19*heat,60*t);
  for(let i=0;i<9;i++){
   const f=(t*.38+i/9)%1;
   const dx=f*(28+Math.sin(f*7+t*2)*11);
   FirstChapter.glow(c,x+dx,y-17-f*71,12+f*24,signal&&raised?'#3c241c':'#f3cea4',.18*(1-f));
  }
 }
 c.restore();
 tile(g,'ground-zhuo','ground',252,1160,236);
 const dusk=Director.ease((cam-1000)/2300);
 if(dusk){
  const light=c.createLinearGradient(0,267,0,480);
  light.addColorStop(0,'#a2381900');light.addColorStop(.45,'#9b341a44');light.addColorStop(1,'#30182677');
  c.save();c.globalAlpha=dusk;rect(0,267,960,213,light);c.restore();
 }
 if(g.secretSeen){
  const storm=g.enemies.find(o=>o.thunder),high=storm?.phase===3;
  const overcast=c.createLinearGradient(0,0,0,480);
  overcast.addColorStop(0,high?'#111c42dc':'#232145b0');overcast.addColorStop(1,'#1f254542');
  rect(0,0,960,480,overcast);
  for(const b of g.bolts)FirstChapter.glow(c,b.x-cam,110,243,'#afdcff',.2);
 }
 village(g,'mid');
}
// A handscroll is one continuous painted landscape. Travel reveals its local
// viewpoints in order. Only the unmarked earth texture repeats beneath the actors.
function landscape(g,id){
 const im=art[id],strip=id.startsWith('scene-scroll-'),aspect=im.width/im.height;
 const height=strip?Math.max(314,1390/aspect):Math.max(486,1260/aspect),width=height*aspect;
 const progress=Math.max(0,Math.min(1,g.cam/Math.max(1,g.endX)));
 const x=-5-Math.max(0,width-970)*progress;
 c.drawImage(im,x,strip?-3:-6,width,height);
}
function field(g){
 if(K.stages[g.stage].battleScene==='scene-zhuo'){
  zhuo(g);return;
 }
 const stage=K.stages[g.stage],scene=stage.fields?.[g.zone]||stage.battleScene||'scene'+g.stage;
 landscape(g,scene);
 rect(-8,-6,980,492,['rgba(194,161,123,.10)','rgba(145,164,180,.11)','rgba(157,111,88,.10)'][stage.biome]);
 // Architecture is painted into the scroll at its own depth. Overlay only
 // scenery that belongs to this terrain and has a separate ground contact.
 const river=['scene1','scene6','scene7','scene8','scene-scroll-2','scene-scroll-5'].includes(scene);
 const mountain=['scene3','scene11','scene-scroll-9','scene-scroll-11'].includes(scene);
 const decor=river?[4,3]:mountain?[8,0]:['scene2','scene9','scene10'].includes(scene)?[6,7]:[];
 for(let i=0;i<decor.length;i++){
  const x=StageArt.project(620+i*1180,g.cam,'mid'),r=Poses.frames.waymarks[decor[i]].crop;
  const w=[210,260][i],h=w*r[3]/r[2],foot=[280,288][i];
  if(x<970&&x+w>0)c.drawImage(art.waymarks,...r,x,foot-h,w,h);
 }
 tile(g,'ground'+K.stages[g.stage].biome,'ground',254,2220,236);
 rect(-8,-6,980,492,'rgba(32,27,19,.14)');
}
function supplyCart(g,s){
 const scale=.78,y=305;
 // The axle and the porter's steps cover the same distance along the upper road.
 const distance=g.convoyWon?Math.max(0,g.t-g.convoyReleasedAt)*2.6:0;
 const x=s.origins[3]+425+distance;
 if(x-g.cam>1210||x-g.cam<-280)return;
 const m=Village.clips.porter[Math.floor(distance/(26*scale))%6];
 const cart=Village.cartPose(m,distance/scale);
 const origin=m.hand[0]+cart.offset-172;
 c.save();c.translate(x-g.cam,y);c.scale(-1,1);
 passerby({x:0,y:0,scale,m,cart,origin});c.restore();
 if(!K.party(g).some(p=>p.id==='wei'))extra(g,'wei',x+212,y+5,1,g.t,
  {scale,walk:distance>0,stride:distance/scale,equipment:true,armed:true});
}
function drawArrow(x,y,dir,len,slope){c.save();c.translate(x,y);c.transform(dir,slope,0,1,0,0);c.drawImage(art['flight-arrow'],0,-4,len,8);c.restore()}
function electricLine(x,y,ex,ey,t){
 c.save();c.lineJoin='bevel';c.beginPath();c.moveTo(x,y);
 for(let i=1;i<8;i++)c.lineTo(x+(ex-x)*i/8,y+(ey-y)*i/8+(reduced?3:8)*Math.sin(i*9+Math.floor(t/3)));
 c.lineTo(ex,ey);c.strokeStyle='#51adff';c.lineWidth=5;c.stroke();c.strokeStyle='#e1faff';c.lineWidth=2;c.stroke();c.restore();
}
function lightning(g,bolt){
 const x=bolt.x-g.cam,y=bolt.y;
 c.save();c.lineWidth=2;
 c.strokeStyle=bolt.blue?'#b1edff':bolt.t>0?'#ffe48c':'#fff4cf';c.fillStyle=bolt.blue?'#73caff40':'#f6c34a42';
 c.beginPath();c.ellipse(x,y,38,19,0,0,Math.PI*2);c.fill();c.stroke();
 if(bolt.t>0){
  const r=38*Math.min(1,bolt.t/(bolt.charge||43));c.beginPath();c.ellipse(x,y,Math.max(2,r),Math.max(1,r*.50),0,0,Math.PI*2);c.stroke();
 }else{
  c.globalAlpha=(13+bolt.t)/13;c.lineJoin='bevel';c.shadowColor=bolt.blue?'#459fff':'#ffb332';c.shadowBlur=8;
  c.beginPath();c.moveTo(x-18,0);c.lineTo(x+7,y*.27);c.lineTo(x-12,y*.44);c.lineTo(x+9,y*.60);c.lineTo(x-6,y*.76);c.lineTo(x,y);
  c.lineWidth=reduced?2:4;c.stroke();
 }c.restore();
}
function banner(title,line,y){
 const w=Math.min(898,Math.max(330,line.length*14+38,title.length*19+22));
 rect(480-w/2,y,w,58,'#211a13eb');rect(480-w/2,y,3,58,gold);
 text(title,480,y+22,18,gold,'center');text(line,480,y+46,14,cream,'center');
}
function roadParty(g,phase=g.t){
 if(g.zone===0&&!g.frontRouted){
  skirmish(g,phase,true);
  extra(g,'yan',850,306,-1,g.t,{title:'程远志',mount:650,portrait:0,scale:.74});
 }
 const elapsed=g.t-g.frontRouted;
 if(elapsed>=0&&elapsed<480){
  extra(g,'yan',850+elapsed*4.4,306,1,elapsed,{title:'程远志',mount:650,portrait:0,walk:4,stride:elapsed*5,scale:.74});
  for(const [i,id] of ['levy','retainer','guard'].entries()){
   const scale=.62+i*.06,d=elapsed*(3.65-i*.22);
   extra(g,id,660-i*46+d,290+i*13,1,elapsed,{walk:1,scale,march:d/scale,yellow:true});
  }
 }
 if(g.zone===0&&g.frontRouted||g.bridge!=null&&g.zone<=4){
  const lead=g.zone===0?498+Math.min(146,elapsed)*1.9:g.bridge;
  const walk=g.zone===0?elapsed<146:!g.blocked;
  for(const [i,id] of ['levy','guard','retainer'].entries()){
   const scale=.62+i*.05,x=lead-[156,79,0][i];
   extra(g,id,x,290+i*13,1,g.t,{walk,scale,march:x/scale});
  }
 }
}
function roadOrder(g){
 if(g.zone===5)return g.secretSeen?'天公将军显圣':g.beacon?.state==='silenced'?'程远志孤军迎战':'击破程远志';
 if(g.beacon?.state==='watching')return '破鼓断援　'+Math.ceil(g.beacon.time/60)+' 秒';
 if(g.zone===4)return g.beacon?.state==='silenced'?'援鼓已破':'鼓声入营';
 if(!g.locked)return ['乡道已清','粮场已保','前锋已破','后军过桥'][g.zone];
 if(g.zone===3)return g.blocked?'清开桥头':'掩护后军过桥';
 return ['护住退路',g.relief?'击退来援':'守住存粮','破邓茂前阵'][g.zone];
}
// The highest mounted heads reach the old score line. Keep both players'
// information in the sky, with the same positions for equipment, HP and qi.
function pairHeader(g,s,cue,order){
 for(const p of [g.p,g.p2]){
  const two=p.slot===2,x=two?647:24,ink=two?'#96e6ff':gold,h=K.heroes[p.hero];
  const kit=!p.hp?'阵亡':p.classic?h.signature:p.armed?K.gear[p.hero].name:'徒手';
  text(p.slot+'P  '+h.name,x,22,19,ink);
  text(kit,x+87,21,13,cream);
  text(p.hp+' / '+p.max,x+222,21,13,cream,'right');
  rect(x,27,222,10,two?'#879ca4':'#b59d71');
  rect(x+1,28,220,8,'#281c16');rect(x+2,29,218*p.hp/p.max,6,two?'#3fadd2':'#d54d33');
  if(p.hp&&!p.classic){
   rect(x,42,134,5,'#281c16');rect(x,42,134*p.qi/100,5,ink);
   const note=p.id==='ma'?'马势 '+Math.round(p.drive||0):p.drawTicks>=26?'满弓':p.qi>=50?'绝技就绪':'蓄气';
   text(note+'  '+Math.floor(p.qi),x+222,49,11,ink,'right');
  }
 }
 const life=g.reserves==null?'':'  ·  余命 '+g.reserves;
 text(cue?cue.title:s.name+life+'  ·  '+String(g.score).padStart(7,'0'),456,20,14,gold,'center');
 text(cue?cue.line:s.zones[g.zone]+'   ·   '+order,456,44,18,cream,'center');
}
function draw(g){
 let w=Math.min(1920,Math.max(960,Math.round(canvas.clientWidth*(devicePixelRatio||1)/2)*2));if(canvas.width!==w){canvas.width=w;canvas.height=w/2;}
 c.setTransform(w/960,0,0,w/960,0,0);
 let s=K.stages[g.stage],p=g.p,h=K.heroes[g.hero];c.save();
 if(g.shake>.5&&!reduced)c.translate(Math.sin(g.t*2.2)*g.shake,Math.cos(g.t)*g.shake*.5);
 if(g.opening?.kind==='challenge'){
  c.save();
  const focus=1-Director.ease((g.opening.local-67)/137),s=1+(g.p2?.10:.24)*focus;
  c.translate(614,321);c.scale(s,s);c.translate(-614,-321);
 }
 if(!g.opening||g.opening.kind==='challenge')field(g);
 if(g.opening){departure(g,s);c.restore();return;}
 const first=g.stage===Chronicle.first;
 if(first)roadParty(g);
 if(g.fire?.t)for(let j=0;j<28;j++)flame(g.fire.x-g.cam-211+j*16,385+14*Math.sin(j*4),60+29*Math.cos(j*7),g.t);
 for(const e of g.enemies)if(e.storm){
  const x=e.storm.x-g.cam,y=e.storm.y;
  c.save();c.strokeStyle='#c2f1ff';c.fillStyle='#3672bb55';c.lineWidth=3;
  c.beginPath();c.ellipse(x,y,100,49,0,0,Math.PI*2);c.fill();c.stroke();
  text('落雷处',x,y+5,15,'#ebfaff','center');c.restore();
 }
 for(const bolt of g.bolts)lightning(g,bolt);
 for(let r of g.hazards){let x=r.x-g.cam;shadow(x,r.y,34,7);text('!',x,r.y,20);if(r.ember)flame(x,r.y,Math.max(8,36-r.t/2),g.t);else text('◆',x,r.y-Math.max(r.t,0)*8,39,'#625043');}

 if(g.convoy&&g.zone>=3)supplyCart(g,s);
 if(g.cradle){const x=g.cradle.x-g.cam;shadow(x,370,35,6);c.drawImage(art.kin,580,0,210,250,x-43,268,86,102);text('接应阿斗',x,255,15,gold,'center');}
 if(g.gate&&g.zone<5){
  const w=g.gate,xx=w.x-g.cam,d=w.x-w.start,sc=.71,m=Village.clips.porter[Math.floor(d/(27*sc))%6];
  c.save();c.translate(xx,w.y);c.scale(sc,sc);shadow(0,0,65,6);
  // The shafts follow the hands. The wheel axle stays on the road.
  c.save();c.scale(-1,1);c.rotate((m.hand[1]+63)/171);
  c.drawImage(art.kin,0,0,560,296,-99,-187,280,148);c.restore();
  c.save();c.translate(0,-40);c.rotate(d/(40*sc));villageImage(Village.clips.wheel[0],-40,-40);c.restore();
  villageImage(m,-174-m.hand[0],-m.crop[3]/m.density);c.restore();
  if(!w.passed&&w.risk>0)text(w.risk>=90?'后车受阻':'护住后车',xx,165,14,gold,'center');
 }
 if(g.gate&&!g.gate.passed)text('护行　'+(g.escorted||0)+' / 5',850,102,14,gold,'right');
 if(g.rearguard)text('守桥　'+Math.ceil(g.rearguard/60),850,102,14,gold,'right');
 if(s.trait==='gallop'&&g.zone>=2){rect(0,0,960,480,'#281b533e');for(let x of [65,882]){rect(x,220,4,75,'#392714');flame(x+2,217,28,g.t);}}
 const people=[];
 for(const item of g.items){
  // An empty saddle may not cover the dismounted pair or their warning marks.
  if(first&&item.id==='horse')prop(g,item);
  else people.push(item);
 }
 people.push(...g.enemies,...K.party(g));
 const tags=[];
 for(const o of people.sort((a,b)=>a.y-b.y)){
  if(o.hp===undefined)prop(g,o);
  else if(o.hp||o===p||o.dead){
   const tag=actor(g,o);if(tag)tags.push(tag);
  }
 }
 // Both riders may cross in either direction. Keep the far player's mark
 // above the near horse even when the sprites share a saddle position.
 for(const tag of tags){
  // Switch on lane depth, not the alternating up/down bob of each gait.
  const bossRow=tag.x>309&&tag.x<692&&g.enemies.some(e=>e.command&&e.hp);
  tag.below=tag.foot<(tag.mount?335:297)+(bossRow?31:0)||tag.y<(bossRow?96:65);
  if(tag.below)tag.y=tag.foot+23;
 }
 if(tags.length===2){
  const [a,b]=tags.sort((a,b)=>a.x-b.x||a.slot-b.slot);
  if(b.x-a.x<46&&a.below===b.below&&(!a.below||Math.abs(a.foot-b.foot)<23)){
   const mid=Math.max(47,Math.min(913,(a.x+b.x)/2));
   a.x=mid-23;b.x=mid+23;
   a.y=b.y=a.below?Math.max(a.y,b.y):Math.min(a.y,b.y);
  }
 }
 for(let {x,y,slot,below} of tags){
  x=Math.round(Math.max(22,Math.min(938,x)));y=Math.round(y);
  rect(x-20,y-14,40,18,'#150f0cbb');
  text(slot+(below?'P ▴':'P ▾'),x,y,14,slot===2?'#96e6ff':gold,'center');
 }
 if(g.beacon?.state==='watching'){
  const d=g.beacon.drum;
  rect(d.x-g.cam-28,d.y-99,56,25,'#231509e0');
  text('援鼓 ▾',d.x-g.cam,d.y-81,15,gold,'center');
 }
 for(let q of g.shots){
  let x=q.x-g.cam,y=q.y-q.height;
  if(q.kind==='arrow'){drawArrow(x,y,q.dir,q.length,q.slope);continue;}
  c.save();c.translate(x,y);c.scale(q.dir,1);c.fillStyle='#fff4ce';
  c.beginPath();if(q.kind==='blade'){c.moveTo(-24,1);c.lineTo(2,-2);c.lineTo(-17,4);}
  else {c.moveTo(-14,-22);c.quadraticCurveTo(32,0,-14,22);c.quadraticCurveTo(14,1,-14,-22);}
  c.fill();c.restore();
 }
 for(let f of g.fx){let x=f.x-g.cam,y=f.y;c.globalAlpha=1-f.t/30;
 if(f.kind==='hit'&&f.t<10){for(let i=0;i<10;i++){c.save();c.translate(x,y);c.rotate(i*2.5);rect(f.t*2,0,9+i%4*4,2,i%2?'#ffbd41':'#fff7cc');c.restore();}}
 text(f.label,x,y-21-f.t,18,f.kind==='hurt'?'#ff9374':cream,'center');c.globalAlpha=1;}
 if(s.battleScene==='scene-zhuo')village(g,'near');
 else {let offset=Math.floor(g.cam*1.32/3200);for(let j=offset;j<=offset+1;j++)scenery(g,'near',near.map(([i,x,y,w])=>[i,x+j*3200,y,w]));}
 c.restore();let grad=c.createLinearGradient(0,0,0,115);grad.addColorStop(0,'#100f0eeb');grad.addColorStop(1,'#120e0b00');rect(0,0,960,115,grad);
 const cue=first&&g.moment?.until>g.t?g.moment:null;
 const order=first?roadOrder(g):(g.zone+1)+' / '+s.zones.length;
 if(g.p2)pairHeader(g,s,cue,order);
 else{
 text(h.name,24,34,23);text('1P / '+h.en,83,31,h.en.length>9?10:12,gold);text(p.hp+' / '+p.max,248,33,11,cream,'right');
 rect(24,44,226,11,'#b59d71');rect(25,45,224,9,'#332822');rect(26,46,222*p.hp/p.max,7,'#d54d33');
 rect(24,61,140,5,'#3c3430');rect(24,61,140*(p.classic?1:p.qi/100),5,gold);text(p.classic?h.signature:p.qi>=50?'绝技就绪':'蓄气',175,67,10,gold);
 text(cue?cue.title:'CHAPTER   '+String(s.index!=null?s.index+1:s.number).padStart(2,'0')+'    /    '+s.name,480,29,14,gold,'center');
 text(cue?cue.line:s.zones[g.zone]+'   ·   '+order,480,54,18,cream,'center');
 text('S C O R E',855,27,10,gold,'right');text(String(g.score).padStart(7,'0'),855,53,24,cream,'right');
 if(p.story){let extra=p.id==='ma'?'　马势 '+Math.round(p.drive||0):p.id==='huang'&&p.drawTicks>=26?'　满弓':'';text((p.armed?K.gear[g.hero].name:'徒手')+'　余命 '+g.reserves+'　气 '+Math.floor(p.qi)+extra,24,83,12,gold);}
 }
 let bosses=g.enemies.filter(e=>e.command&&e.hp);
 bosses.forEach((boss,i)=>{let y=(g.p2?52:67)+25*i;
  if(boss.gateFace!=null&&art['gate-officers']){
   const n=boss.gateFace;
   c.drawImage(art['gate-officers'],n%3*160,Math.floor(n/3)*160,160,160,337,y-1,23,23);
  }else if(boss.panel!=null&&art['annal-battles']){
   const im=art['annal-battles'];
   c.drawImage(im,...StageArt.panelFace(im,boss.panel),332,y-1,31,31);
  }else if(boss.portrait>=0&&art['officer-faces']){
   const j=boss.thunder&&boss.phase===3?13:boss.portrait;
   rect(331,y-2,33,33,'#d4a330');
   c.drawImage(art['officer-faces'],j%4*128,Math.floor(j/4)*192,128,128,332,y-1,31,31);
  }
  rect(365,y,230,22,'#181512da');text((boss.title||Route.names[boss.id])+' · '+(boss.phase===3?'叁':boss.phase===2?'贰':'壹'),373,y+15,12);rect(436,y+8,149*boss.hp/boss.max,6,'#e35b38');
  if(first&&boss.attack&&boss.attack.t<=boss.attack.startup){
   rect(595,y,76,22,'#672414ec');text(boss.attack.label,633,y+16,14,cream,'center');
  }
 });
 if(g.combo>=2){text(g.combo,26,127,38);text('连 击',29,148,13,gold);}
 if(!g.locked&&g.state==='fight'){rect(800,122,135,36,'#181712db');text(first?'往'+s.zones[g.zone+1]+'  →':'继续行军  →',816,146,18,gold);}
 if(first)return;
 if(g.moment&&g.moment.until>g.t){banner(g.moment.title,g.moment.line,107);}
 else if(s.scene&&g.zone===0&&g.t<180&&!g.shownOpening){
  c.globalAlpha=Math.min(1,(180-g.t)/24);banner(s.date+'　·　'+s.name,s.event==='convoy'?(g.convoy?'魏延的粮队困在栈道。先援粮关，再赴涪水。':'主队沿山道直进涪水，迎战张任。'):s.intro,107);c.globalAlpha=1;
 }else if(s.scene&&g.notice>30){const msg=bosses.length?(bosses[0].convoy?'魏延 · 粮队就在关后！':bosses[0].title&&bosses[0].title!==s.chief&&!bosses[0].escape?s.zones[g.zone]+' · '+bosses.map(e=>e.title).join('、')+'出阵':(bosses[0].title||s.chief)+'　「'+(bosses[0].escape?'解缆！诸军向乌林。':s.line)+'」'):g.relief?'敌方增援从两侧接近':g.zone===0?s.place+'　·　'+s.zones[0]:g.zone===2?(s.event==='convoy'&&!g.convoy?'前军已入栈道。继续向涪水进发。':s.events[0]):g.zone===g.last-1?(s.event==='convoy'&&!g.convoy?'张任引兵据涪水，封住进路。':s.events[1]):s.zones[g.zone]+'　·　前队接敌';
  c.globalAlpha=Math.min(1,(g.notice-30)/20);const w=Math.min(850,msg.length*16+48);const center=bosses.length?Math.min(480,w/2+18):480;rect(center-w/2,99,w,31,'#181710df');text(msg,center,120,15,cream,'center');c.globalAlpha=1;
 }else if(!s.scene&&g.notice>30){c.globalAlpha=Math.min(1,(g.notice-30)/18);rect(393,119,174,35,'#241912db');text(bosses.length?'主将 · '+bosses.map(b=>b.title||Route.names[b.id]).join(' / '):g.relief?'援军 · 夹击':'第 '+'一二三四五六七八九'[g.zone]+' 阵  /  迎敌',480,143,17,cream,'center');c.globalAlpha=1;}
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
return {load,draw};
})();
