// Single coordinate contract for gameplay and visual review. All units are game pixels.
const StageArt=(()=>{
const data=typeof module!=='undefined'?require('./poses'):Poses;
Object.assign(data.frames,typeof module!=='undefined'?require('./chronicle-poses'):ChroniclePoses);
Object.assign(data.frames,typeof module!=='undefined'?require('./unarmed-poses'):UnarmedPoses);
const cast=[
 ['guan','关羽','武将','偃月刀'],['zhao','赵云','武将','长枪'],['zhang','张飞','武将','蛇矛'],
 ['guard','刀兵','敌兵','长刀'],['archer','弓手','敌兵','弓'],['elite','精兵','敌兵','重刀'],
 ['boss','吕布','主将','长戟'],['warden','许褚','主将','重锤'],['admiral','曹操','主将','剑'],
 ['horse','栗色战马','坐骑','空鞍'],['rider','关羽骑战','骑乘','偃月刀']
];
const heroIds=['guan','zhao','zhang','huang','wei','ma'];
const foot=(id,classic)=>classic&&heroIds.slice(0,3).includes(id)?id+'-foot':id;
const bare=id=>['guan','zhang'].includes(id)?id+'-foot':id+'-bare';
const seat=id=>id==='guan'?'rider':id+'-seat',seated=id=>id==='rider'||id.endsWith('-seat');
const skills=['断铠击','飞翔剑','粉碎拳','斩断弓','斩马蹴','踏沙回锋'];
cast.splice(3,0,['huang','黄忠','武将','弓'],['wei','魏延','武将','刀'],['ma','马超','武将','骑枪']);
cast.push(['ritualist','张角','主将','天公法杖'],['ritualist-seat','张角骑战','骑乘','天公法杖']);
cast.push(['yuan','夏侯渊','主将','刀'],['xun','刘循','主将','长枪'],['xun-seat','刘循骑战','骑乘','长枪']);
cast.push(...[['li','李典'],['dun','夏侯惇'],['ren','曹仁'],['dao','淳于导'],['jie','夏侯杰'],['yan','晏明'],['liao','张辽'],['huangxu','徐晃']].map(([id,n])=>[id,n,'主将','步战']));
for(let [i,id] of heroIds.entries()){
 let n=cast[i][1];if(i<3)cast.push([id+'-foot',n+'步战','九关',i===1?'剑':'拳']);
 cast.push([id+'-sig',n+'招式','名技',skills[i]]);
}
for(let id of [...heroIds.slice(1),'dun','huangxu'])cast.push([seat(id),cast.find(x=>x[0]===id)[1]+'骑战','骑乘','战马']);
cast.push(['levy','郡兵','敌兵','矛'],['retainer','盾卫','敌兵','盾'],['chun','曹纯','前锋','虎豹骑'],['en','夏侯恩','前锋','佩剑'],['pin','文聘','前锋','江夏守将'],['chun-seat','曹纯骑战','骑乘','虎豹骑']);
for(const id of ['zhao','huang','wei','ma'])cast.push([bare(id),cast.find(r=>r[0]===id)[1]+'徒手','失械','拳脚']);
const labels=['待机','迈步','过步','换步','蓄势','挥击','收势','追击','腾空','受击','倒地','胜势'];
const extras=['举刀','斜挥','归势','落地','擒拿','投摔'];
const horseNames=['驻立','左触地','收腿','右触地','蹬地','腾跃','半扬蹄','扬蹄'];
const riderNames=['驻马','行进','蓄势','骑击','收势','扬蹄'];
// The original combat indexes are also used by hitboxes and arrow sockets.
const gaitFrames=[1,2,3,12,13,14,15,16];
const gaitNames=['近脚着地','近脚承重','远膝过步','远脚前送','远脚着地','远脚承重','近膝过步','近脚前送'];
const marches=new Map();
for(const [id,frames] of Object.entries(data.frames)){
 if(frames[1]?.plant==null)continue;
 const step=frames[0].stepLength;
 const halves=[0,4].map(start=>{
  const keys=gaitFrames.slice(start,start+4),lead=frames[keys[0]].plant;
  // Bound the hold on each painting when neighboring support boots nearly overlap.
  const stops=keys.map((key,i)=>Math.max((i-.32)*step/4,
    Math.min((i+.32)*step/4,lead-frames[key].plant)));
  return {keys,lead,stops};
 });
 marches.set(id,{step,halves});
}
const infantry=id=>marches.has(id);
function poseOrder(id){
 return infantry(id)?[0,...gaitFrames,4,5,6,7,8,9,10,11]:data.frames[id].map((_,i)=>i);
}
function footMarch(o,id){
 const frames=data.frames[id];
 const {step,halves}=marches.get(id);
 const phase=((o.march||0)%(2*step)+2*step)%(2*step);
 const {keys,lead,stops}=halves[Number(phase>=step)],distance=phase%step;
 let index=0;
 while(index<3 && distance>=(stops[index]+stops[index+1])/2)index++;
 const key=keys[index],frame=frames[key];
 // Track the painted support boot against the world, including during a
 // held drawing. Lane-only travel keeps the body centered on its lane.
 const dx=(lead-distance-frame.plant)*(o.marchHorizontal??1);
 const dy=(stops[index]-distance)*(o.marchLane||0);
 return part(id,key,dx,dy);
}
function name(id,i){
 if(infantry(id)&&gaitFrames.includes(i))return gaitNames[gaitFrames.indexOf(i)];
 if(id==='ritualist')return ['持杖','迈步','过步','换步','聚雷','引雷','收式','引雷','腾空','受击','倒地','整阵'][i];
 if(id==='ritualist-seat')return ['驻马','行进','聚雷','引雷','收式','勒马'][i];
 return (id==='horse'?horseNames:seated(id)?riderNames:id.endsWith('-sig')?['起手','发力','出击','随势','收势','归位']:id==='guan-detail'?extras:labels)[i]}
function part(id,i,x=0,y=0){let m=data.frames[id][i],r=m.crop;
 return {id,i,x:x-m.origin[0],y:y-m.origin[1],w:r[2]/(m.density||data.density),h:r[3]/(m.density||data.density)};}
const officerSeats=new Set(['boss','warden','admiral','li','ren','dao','jie','yan','liao','pin','yuan'].map(seat));
const sheet=id=>id.endsWith('-ready')?id.slice(0,-6):id==='command-cuts'||officerSeats.has(id)?'command-seats':id;
const officerLook=id=>({levy:'li',retainer:'ren',elite:'jie'})[id]||id;
function mounted(h,f=null,dx=0,dy=0,id="rider"){
 let m=data.frames.horse[h],parts=[part('horse',h)];
 if(f!==null)parts.push(part(id,f,m.seat[0]+dx,m.seat[1]+dy));
 return parts;
}
const aiming=o=>!!o.attack&&(o.id==='archer'&&o.attack.bow||o.id==='huang'&&o.attack.missile)&&o.attack.t>=o.attack.startup-5&&o.attack.t<=o.attack.startup+6&&!o.stun&&o.hp;
// Each painted grip includes its own wrist, cuff and forearm.
const spearRows=new Map([[1,0],[2,1],[4,2],[7,3],[9,4]]);
const hasOfficerForm=portrait=>spearRows.has(portrait);
const motions={
 quake: [[4,7,6],[2,3,4]], brace:[[0,5,0],[0,3,0]],
 press: [[6,5,1],[4,3,1]],twincut:[[4,5,6],[2,3,4]],
 leap:[[6,8,4],[4,5,2]],flank:[[1,7,3],[1,3,4]]
};
function officerPose(o,a,stage,riding,level=a.aim?.level){
 if(o.portrait===11&&['press','brace','lunge','flank'].includes(a.mode)){
  return ['command-cuts',(riding?14:12)+(stage===1?1:0)];
 }
 if(riding&&[0,10].includes(o.portrait)&&a.mode&&a.mode!=='call'){
  const start=o.portrait===0?0:6;
  const recovery=a.t-a.startup-a.active;
  const pose=stage===0?(a.t<a.startup*.25?0:1):stage===1?(level?5:2):!level&&recovery<a.recovery*.33?3:4;
  return ['command-cuts',start+pose];
 }
 const row=spearRows.get(o.portrait);
 if(row!==undefined&&a.mode!=='call'){
  const phase=stage===1?1:0;
  return ['officer-forms',4*row+(riding?2:0)+phase];
 }
 if(!Number.isInteger(o.portrait)||o.portrait===12||!motions[a.mode])return null;
 let i=motions[a.mode][riding?1:0][stage];
 if(stage===1&&a.mode==='twincut'&&a.t>=a.startup+10)i=riding?2:7;
 if(stage===1&&a.mode==='leap'&&a.t>=a.startup+a.active-5)i=riding?3:5;
 return [riding?seat(o.look||o.id):(o.look||o.id),i];
}
// The pelvis, cloak, both hands and visible boot are one drawing. The same
// transform around the saddle is used by the compositor and weapon contacts.
const rearClips=new Map();
for(const [i,m] of data.frames['hero-cuts'].entries()){
 if(!rearClips.has(m.owner))rearClips.set(m.owner,[]);
 rearClips.get(m.owner).push(i);
}
// Each index selects one complete drawing, including the seated pelvis and near boot.
const strokeClips=new Map();
for(const [i,m] of data.frames.strokes.entries()){
 if(!strokeClips.has(m.owner))strokeClips.set(m.owner,[]);
 strokeClips.get(m.owner)[m.step]=i;
}
function strokePose(id,a,stage,level,contact=false){
 const clip=strokeClips.get(id);
 if(!clip)return null;
 const hero=clip.length===6;
 const forward=hero&&['ma','zhang','zhao'].includes(id)?[0,2,1]:[0,1,2];
 let key=0;
 if(a){
  const hit=hero?3:2;
  if(contact||stage===1)key=level?(hero?2:1):hit;
  else if(stage===0){
   const progress=a.t/Math.max(1,a.startup);
   key=hero?forward[progress<.2?0:progress<.66?1:2]:progress<.55?0:level?3:1;
  }else{
   const progress=(a.t-a.startup-a.active)/Math.max(1,a.recovery);
   key=progress<.16?(level?(hero?2:1):hit):hero?(progress<.7?4:5):3;
  }
 }
 if(a?.mode==='twincut'&&stage===1&&a.t>=a.startup+10)key=level?2:1;
 return ['strokes',clip[key]];
}
function saddlePose(o,a,stage,level,back,contact=false){
 const id=o.look||o.id;
 if(o.title==='程远志'&&o.portrait===0){
  // Cinematic signal. Lift on 听令, point on 一举, then lower the arm.
  // Each exposure includes the whole rider on the same saddle anchor.
  if(a?.mode==='signal')return ['command-cuts',
    a.t<24?0:a.t<44?1:a.t<86?4:a.t<140?5:a.t<153?4:a.t<165?1:0];
  const key=!a||a.mode==='call'?0:stage===0?1:stage===1?(level?4:2):3;
  return ['command-cuts',key];
 }
 if(!back&&(!a||!['call','thunder'].includes(a.mode))){
  const pose=strokePose(id,a,stage,level,contact);
  if(pose)return pose;
 }
 if(a?.mode==='call'&&strokeClips.has(id))return strokePose(id,null,0,false);

 if(back&&rearClips.has(id)){
  const clip=rearClips.get(id);
  return ['hero-cuts',clip[clip.length===2?Number(level):stage===0?0:level?2:1]];
 }
 if(a?.mode){const pose=officerPose(o,a,stage,true,level);if(pose)return pose;}
 if([0,10,11].includes(o.portrait)){
  return ['command-cuts',({0:0,10:6,11:14})[o.portrait]];
 }
 const row=spearRows.get(o.portrait);
 if(row!=null)return ['officer-forms',row*4+2+(a&&stage===1?1:0)];
 return [seat(id),a?(stage===0?2:stage===1?3:4):o.walk?1:0];
}
function rotated(x,y,pitch=0){
 const c=Math.cos(pitch),s=Math.sin(pitch);
 return [x*c-y*s,x*s+y*c];
}
function mountedAim(o,a,target,back=false){
 const level=!!target?.mount,[id,i]=saddlePose(o,a,1,level,back,true),m=data.frames[id][i];
 const hand=m.grip||[m.belt[0]+10,m.belt[1]-15];
 const tip=m.contact||m.spearEnds?.reduce((best,p)=>p[0]>best[0]?p:best)||[m.front,m.nock?.[1]??hand[1]];
 const reverse=back?-1:1,seatY=data.frames.horse[0].seat[1];
 const angle=Math.atan2(tip[1]-hand[1],Math.max(1,(tip[0]-hand[0])*reverse));
 // Ground strikes use the painted downward contact. Level the weapon when
 // meeting cavalry, with only a modest rotation of the entire seated figure.
 let pitch=0;
 if(!back&&level&&id!=='strokes')pitch=-Math.min(.38,Math.max(-.16,m.nock?Math.atan(m.slope||0):angle));
 if(!level&&id!=='strokes'&&id!=='hero-cuts'&&id!=='command-cuts')
  pitch=Math.min(.30,Math.max(0,.46-angle));
 const line=[hand,tip].map(p=>rotated(...p,pitch)).map(([x,y])=>[x*reverse,seatY+y]);
 return {back,dir:o.face*reverse,reach:Math.max(...line.map(p=>p[0])),level,line,pitch};
}
function nock(o){
 const top=plan(o).at(-1),m=data.frames[top.id][top.i],pitch=top.pitch||0;
 const [x,y]=rotated(...m.nock,pitch),dir=o.attack?.aim?.dir||o.face;
 const slope=Math.tan(Math.atan(m.slope??(o.id==='archer'?.045:o.mount?0:.14))+pitch*dir*o.face);
 return {x:o.x+o.face*(top.x+m.origin[0]+x),y:o.y-o.z+top.y+m.origin[1]+y,
         length:o.id==='archer'?113:o.mount?91:82,slope,dir};
}
function plan(o,win=false){
 if(o.standing)return [part(o.look||o.id,0)];
 let a=o.attack,wind=a&&a.t<=a.startup,active=a&&!wind&&a.t<=a.startup+a.active;
 let step=Math.floor((o.stride||0)/23);
 const stage=a&&(a.t<a.startup?0:a.t<a.startup+a.active?1:2);
 if(o.thunder&&o.phase===3){
  const pose=o.storm?(o.arc&&o.storm.diving?3:2):a?.mode==='palm'?1:a?2:0;
  return [part('ascended',pose)];
 }
 if(o.mount&&o.hp){
  let rear=a?.type==='rear',h=rear?(wind?6:active?7:a.t<=a.startup+a.active+7?6:0):o.walk?[1,2,4,3,2,5][step%6]:0;
  const attack=o.stun?null:a,phase=stage||0;
  const pose=saddlePose(o,attack,phase,!!attack?.aim?.level,!!attack?.aim?.back);
  const [sx,sy]=data.frames.horse[h].seat,board=(o.board||0)/10;
  const rider=part(...pose,sx+(o.boardX||0)*(o.face||1)*board,sy+board*30);
  if(attack?.aim?.pitch){
   const blend=phase===1?1:phase===0?attack.t/attack.startup:1-(attack.t-attack.startup-attack.active)/Math.max(1,attack.recovery);
   rider.pitch=attack.aim.pitch*Math.max(0,Math.min(1,blend));
  }
  const list=[part('horse',h),rider];
  return list;
 }
 if(!a&&o.hp&&!win&&!o.stun&&!o.z&&!o.walk&&Number.isInteger(o.portrait)){
  if(spearRows.has(o.portrait))return [part('officer-forms',4*spearRows.get(o.portrait))];
  if(o.portrait===11)return [part('command-cuts',12)];
 }
 if(a?.mode&&o.hp&&!win&&!o.stun){
  const pose=officerPose(o,a,stage,false);if(pose)return [part(...pose)];
 }
 if(a?.type==='signature'&&o.equipment&&o.armed&&['guan','zhang','zhao'].includes(o.id)&&!o.stun&&o.hp&&!win){
  const lift=active?a.lift*Math.sin(Math.PI*(a.t-a.startup)/(a.active+1)):0;
  const strike=o.id==='guan'||a.t<=a.startup+a.active*.5?5:7;
  return [part(o.id,wind?4:active?strike:6,0,-lift)];
 }
 if(a?.type==='signature'&&(!o.equipment||o.armed)&&!o.stun&&o.hp&&!win){
  let z=active?a.lift*Math.sin(Math.PI*(a.t-a.startup)/(a.active+1)):0;
  return [part(o.id+'-sig',wind?(a.t<=a.startup*.64?0:1):active?(a.t<=a.startup+a.active*.63?2:3):(a.t<=a.startup+a.active+a.recovery*.53?4:5),0,-z)];
 }
 let id=o.equipment&&!o.armed?bare(o.id):foot(o.look||o.id,o.classic),i=o.walk?[1,2,3,2][step%4]:0;
 if(infantry(id)&&o.walk&&o.hp&&!o.z&&!a&&!o.stun&&!win)return [footMarch(o,id)];
 if(o.z)i=8;
 if(a)i=wind?4:active?(a.chain===1||a.charge||(id==="wei"&&a.type==="rush")?7:5):6;
 if(aiming(o))i=5;
 if(o.stun)i=o.down&&o.stun>8?10:9;
 if(!o.hp)i=10;if(win)i=11;
 if(o.equipment&&o.armed&&i===0&&data.frames[id+'-ready'])return [part(id+'-ready',0)];
 if(id==='guan'&&!o.equipment&&o.hp&&!win&&!o.stun){
  let detail=a?.type==='throw'?(wind?4:5):!a&&o.land?3:null;
  if(detail!=null)return [part('guan-detail',detail)];
 }
 return [part(id,i)];
}
// Retain only the participating riders' complete exposures. A WebKit paint
// otherwise repeatedly samples a 3072 × 4023 WebP for a 500px pose.
function prepareRiders(art,roster){
 const keep=new Map();
 for(const id of new Set(roster))for(const i of strokeClips.get(id)||[]){
  const m=data.frames.strokes[i],old=art.riders?.get(m);
  if(old){keep.set(m,old);continue}
  const [,,w,h]=m.crop,cell=document.createElement('canvas');
  cell.width=w;cell.height=h;
  const layer=cell.getContext('2d');
  if(!layer)continue;
  layer.drawImage(art.strokes,...m.crop,0,0,w,h);
  keep.set(m,cell);
 }
 art.riders=keep;
}
// A whole actor keeps its unit colours when crossing animation sheets.
const regiment={'颜良':'saturate(0.56) contrast(1.12)','严颜':'sepia(.35) saturate(1.33)','张郃':'hue-rotate(-26deg) saturate(.82)','蔡阳':'sepia(.48) saturate(1.68)','孔秀':'sepia(.28)','韩福':'sepia(.66) brightness(.9)','孟坦':'saturate(1.42)','王植':'saturate(.51)','秦琪':'sepia(.55)'};
function paint(c,art,list,x,y,face=1,portrait=-1,title){
 c.save();c.translate(x,y);c.scale(face,1);
 const rider=list[1],frame=rider&&data.frames[rider.id][rider.i],leg=frame?.farLeg;
 if(leg&&list[0].id==='horse'){
  const [dx,dy]=leg.offset,r=leg.crop;
  c.drawImage(art[rider.id],...r,rider.x+frame.origin[0]+dx,rider.y+frame.origin[1]+dy,r[2]/data.density,r[3]/data.density);
 }
 for(const p of list){
  const m=data.frames[p.id][p.i],im=art[p.id]||art[sheet(p.id)];
  const draw=(ctx=c)=>{
   const cell=p.id==='strokes'&&art.riders?.get(m);
   if(cell)ctx.drawImage(cell,p.x,p.y,p.w,p.h);
   else ctx.drawImage(im,...m.crop,p.x,p.y,p.w,p.h);
   if(m.owner||p.id==='ascended'||p.id.startsWith('ritualist')||p.id==='officer-forms'||p.id==='command-cuts'||p.id==='xun'||p.id==='xun-seat'||portrait<0||!Number.isInteger(portrait)||!m.face||!art['officer-faces'])return;
   // The painted face sits within the original coif or helmet. Its local axes
   // follow the pose, including a fallen body.
   const h=m.head,lean=Math.atan2(m.face[0]-m.belt[0],m.belt[1]-m.face[1]);
   const tilt=p.i===10&&p.id!=='officer-forms'?lean:lean*.38;
   ctx.save();ctx.translate(p.x+m.origin[0]+m.face[0],p.y+m.origin[1]+m.face[1]);
   ctx.rotate(tilt);
   ctx.drawImage(art['officer-faces'],portrait%4*128,Math.floor(portrait/4)*192+128,64,64,-h*.25,-h*.46,h*.69,h*.87);
   ctx.restore();
  };
  if(p.id==='huang'||p.id.startsWith('huang-'))c.filter='contrast(1.4) brightness(1.1)';
  if(p.id!=='horse'&&regiment[title])c.filter=regiment[title];
  if(!p.pitch){draw();continue;}
  const x=p.x+m.origin[0],y=p.y+m.origin[1];
  c.save();c.translate(x,y);c.rotate(p.pitch);c.translate(-x,-y);draw();c.restore();
 }
 c.restore();
}
function reach(id,thrust=false){let i=id.endsWith('-sig')?2:seated(id)?3:thrust?7:5;return Math.round(data.frames[id][i].front);}
// The eight battle paintings put each face at a different height. Locate
// the eyes within the actual panel, independent of the decoded resolution.
const eyes=[[.657,.229],[.654,.2],[.651,.185],[.614,.207],
 [.728,.236],[.643,.269],[.825,.273],[.632,.215]];
function panelFace(image,index){
 const w=image.width/2,h=image.height/4,edge=h*.39,[u,v]=eyes[index];
 return [(index%2+u)*w-edge*.5,(index>>1)*h+v*h-edge*.421,edge,edge];
}
const rate={far:.15,mid:.49,ground:1,near:1.32};
function project(x,cam,plane='ground'){return x-cam*rate[plane]}
const props={cache:[0,51,23],crate:[0,51,23],bun:[1,22,13],coin:[2,19,9],drum:[4,68,22],tally:[5,23,16]};
return {infantry,poseOrder,hasOfficerForm,body:id=>data.frames[id]?.[0],sheet,officerLook,mountedAim,nock,aiming,bare,foot,seat,seated,cast,name,part,plan,mounted,paint,panelFace,prepareRiders,reach,rate,project,props};
})();
if(typeof module!=='undefined')module.exports=StageArt;
