// Independent tuning. Simulation units are 1/60 s and virtual pixels.
const K = (() => {
const director = typeof module !== "undefined" ? require("./director") : Director;
const village = typeof module !== 'undefined' ? require('./village') : Village;
const visual=typeof module!=='undefined'?require('./staging'):StageArt;
const route=typeof module!=="undefined"?require("./route"):Route;
const march=typeof module!=='undefined'?require('./march'):March,duel=typeof module!=='undefined'?require('./duel'):Duel;
const story=typeof module!=='undefined'?require('./annals'):Annals;
const gear=[
 {name:'青龙偃月刀',length:244},{name:'龙胆长枪',length:204},{name:'丈八蛇矛',length:260},
 {name:'铁胎弓',length:132},{name:'环首长刀',length:78},{name:'西凉骑枪',length:204}
];
const equipmentRules={unseat:.70,disarm:.25,groundTicks:30*60};
const heroes=[
 {id:'guan',name:'关羽',alias:'云长',en:'GUAN YU',role:'横扫 · 骑战',note:'长刀横扫可同时击退数名敌兵。靠近战马按攻击上马。',skill:'青龙偃月',hp:130,speed:3.5,reach:visual.reach('guan'),power:16,start:7},
 {id:'zhao',name:'赵云',alias:'子龙',en:'ZHAO YUN',role:'突刺 · 游击',note:'快枪起手迅速，连段向前突进。用速度换取侧翼空间。',skill:'白龙贯阵',hp:105,speed:4.4,reach:visual.reach('zhao'),power:12,start:4},
 {id:'zhang',name:'张飞',alias:'翼德',en:'ZHANG FEI',role:'重击 · 擒投',note:'近身擒投范围更大，重击可打断蓄势。留意收招空当。',skill:'燕人怒吼',hp:155,speed:3,reach:visual.reach('zhang'),power:22,start:9},
 {id:'huang',name:'黄忠',alias:'汉升',en:'HUANG ZHONG',role:'远射 · 控线',note:'平射沿同一纵深飞行，贴身可用斩断弓解围。',skill:'弦鸣',hp:118,speed:3.45,reach:visual.reach('huang'),power:23,start:10},
 {id:'wei',name:'魏延',alias:'文长',en:'WEI YAN',role:'滑进 · 翻踢',note:'俯身滑进穿阵，斩马蹴向上翻踢。',skill:'破阵',hp:125,speed:4,reach:visual.reach('wei'),power:16,start:6},
 {id:'ma',name:'马超',alias:'孟起',en:'MA CHAO',role:'蓄势 · 骑突',note:'持续向前行进积马势，冲刺、名技和骑突耗势增力。转向卸势。',skill:'铁骑破尘',hp:120,speed:4.15,reach:visual.reach('ma'),power:16,start:7}
];
const stages=[
 {name:'虎牢关',en:'HULAO PASS',boss:'boss',chief:'吕布',story:'暮色压关，旌旗蔽日。破前营，夺关门，迎战飞将。',zones:['关外前营','西麓驿道','虎牢关门'],waves:[['guard','guard'],['guard','archer','guard'],['boss']]},
 {name:'长坂坡',en:'CHANGBAN SLOPE',boss:'warden',chief:'许褚',story:'月下渡河，追兵将至。穿过河滩，在桥头截住虎卫。',zones:['月下河滩','渡口营地','长坂桥头'],waves:[['archer','guard','guard'],['elite','guard','archer'],['warden','guard']]},
 {name:'赤壁',en:'RED CLIFFS',boss:'admiral',chief:'曹操',story:'东风卷火，连舟横江。沿江岸破阵，直取水军中营。',zones:['乌林江岸','连舟火线','水军中营'],waves:[['elite','guard','archer'],['archer','elite','guard','guard'],['admiral','archer']]}
];
heroes.forEach((h,i)=>h.signature=['断铠击','飞翔剑','粉碎拳','斩断弓','斩马蹴','踏沙回锋'][i]);
stages.forEach((s,i)=>Object.assign(s,{biome:i,number:i+1,chiefs:[s.boss]}));stages.push(...route.stages);march.set(stages,route.names);stages.push(...story.stages);
const clamp=(v,l,h)=>Math.min(h,Math.max(l,v)), sign=Math.sign;
const base=(id,x,y,hp)=>({id,x,y,hp,max:hp,face:1,z:0,vz:0,inv:0,stun:0,down:false,push:0,walk:0,attack:null,dead:0,cd:0});
function fighter(hero,stage,equipment,slot){
 const historical=!!stages[stage].scene;
 let h=heroes[hero];return Object.assign(base(h.id,220,375,h.hp),{qi:65,chain:0,link:0,queue:0,dash:0,tap:0,dir:0,hero,slot,story:historical,equipment,armed:equipment,classic:stage>=3&&!equipment,mount:equipment||(hero===0&&stage===0)||stage===3?650:0,boost:0});
}
function create(hero=0,stage=0,score=0,options={}){
 let chapter=stages[stage],historical=!!chapter.scene,equipment=historical||options.equipment===true;
 let p=fighter(hero,stage,equipment,1);
 let g={hero,stage,p,score,entry:score,t:0,cam:0,zone:0,locked:true,state:'fight',freeze:0,shake:0,combo:0,best:0,clock:0,kills:0,deaths:Number.isSafeInteger(options.deaths)?Math.max(0,options.deaths):0,bolts:[],enemies:[],fx:[],shots:[],items:[{id:'crate',x:770,y:407},{id:'crate',x:1380,y:348},{id:'drum',x:1110,y:425}],events:[],prev:{},pending:{}};
 g.last=stages[stage].zones.length-1;g.hazards=[];g.endX=stages[stage].origins.at(-1);g.items=march.props(g,stages[stage]);
 if((stage<3&&hero===0&&stage!==0)||[7,9].includes(stage))g.items.push({id:'horse',x:895,y:364});if(historical){g.reserves=2;g.convoy=chapter.event==='convoy'&&options.convoy===true;
  const place=(id,j,dx,y)=>g.items.push({id,x:chapter.origins[j]+dx,y});
  if(chapter.event==='horse')place('horse',2,410,370);
  if(chapter.event==='fire')place('torch',g.last,130,400);
  place(stage===story.first?'cache':'drum',1,390,375);
 }
 if(Number.isInteger(options.secondHero)&&heroes[options.secondHero])join(g,options.secondHero);
 g.directed=stage===story.first&&(!!options.opening||!!options.narrative);
 if(g.directed&&options.opening)g.opening=director.start();
 else spawn(g);
 return g;
}
// Find a clear lane on the current road. A rescue still starts within a
// step of the ally in X. A new rider has room to join a full horse behind.
function rally(g,p,ally,rescue=false){
 const origins=stages[g.stage].origins,left=origins[g.zone];
 const near=Math.max(left+48,g.cam+46);
 const far=Math.min(g.cam+910,g.locked?left+894:(origins[g.zone+1]??left)+372);
 const span=rescue?43:p.mount||ally.mount?198:124;
 const gap=rescue?70:40;
 let cost=Infinity;
 for(const side of [-1,1])for(const row of [-1,1]){
  const x=clamp(ally.x+side*ally.face*span,near,far),y=ally.y+row*gap;
  if(y<297||y>440)continue;
  const crowd=g.enemies.some(e=>e.hp&&Math.abs(e.x-x)<92&&Math.abs(e.y-y)<42);
  const rank=Math.max(0,span-Math.abs(x-ally.x))*(rescue?4:1)+(crowd?60:0)+
   (x<g.cam+122||x>g.cam+830?36:0)+(side>0?8:0)+(row>0?2:0);
  if(rank<cost){p.x=x;p.y=y;cost=rank;}
 }
}
function join(g,hero){
 if(g.p2||!Number.isInteger(hero)||!heroes[hero]||g.p.hero===hero||g.state!=='fight')return false;
 const p=fighter(hero,g.stage,g.p.equipment,2);
 p.face=g.p.face;p.inv=60;
 if(g.stage===story.first&&!g.t){g.p.x=168;p.x=368;p.y=337;}
 else rally(g,p,g.p);
 g.p2=p;g.controls2={prev:{},pending:{}};return true;
}
function party(g){return g.p2?[g.p,g.p2]:[g.p];}
function opponent(g,e){
 if(!g.p2)return g.p;
 const locked=e.attack?.targetSlot===2?g.p2:g.p;
 if(e.attack&&locked.hp>0)return locked;
 const live=party(g).filter(p=>p.hp>0);
 const distance=p=>Math.abs(p.x-e.x)+1.5*Math.abs(p.y-e.y);
 return live.sort((a,b)=>distance(a)-distance(b))[0]||g.p;
}
function createEnemy(id,i,left,reinf,stage){
 let s=stages[stage],big=s.chiefs.includes(id),command=!!duel.book[id];
 let hp=command?duel.book[id][0]:({guard:41,archer:34,elite:65,levy:37,retainer:59,en:52})[id]+Math.max(0,s.scene?s.number-1:stage-3);
 return Object.assign(base(id,left+(reinf?[85,842,740,190]:[620,814,737,105])[i%4],[367,325,410,385][i%4],hp),{i,big,command,mount:command||big&&!s.scene?650:0,face:i===3?1:-1,cd:command?8:32+i*18,turn:0,phase:1,guard:0});
}
function spawn(g,reinforcement=false){
 g.relief=reinforcement;g.locked=true;g.notice=95;let s=stages[g.stage],left=s.origins[g.zone];
 g.enemies=(reinforcement?s.backup:s.waves)[g.zone].map((id,i)=>createEnemy(id,i,left,reinforcement,g.stage));
 if(!s.scene)return;
 for(const e of g.enemies)e.big=false;
 if(g.stage===story.first){
  if(g.zone===3){
   // The relief force meets the column from the far bank.
   if(reinforcement)g.enemies[0].x=left+700;
   else g.bridge=left+54;
  }
  if(g.zone===4&&!reinforcement){
   const drum={id:'drum',x:left+697,y:407};
   g.items.push(drum);
   g.beacon={drum,time:420,state:'watching'};
  }
 }
 if(g.zone===g.last&&!reinforcement){
  const boss=g.enemies[0];boss.big=boss.command=true;boss.mount=650;boss.look=s.opener?'admiral':s.officer;boss.portrait=s.opener?5:s.portrait;boss.title=s.opener||s.chief;boss.escape=!!s.opener;boss.script=s.plan?.split('|');
  boss.hp=boss.max=s.trait==='drums'?230:320+14*s.number;boss.cd=16;boss.trait=s.trait;boss.resolve=s.resolve;boss.panel=s.panel;
  if(s.trait==='drums')boss.beat=0;
  if(g.beacon?.state==='silenced'){
   g.enemies.length=1;
   boss.called=1;
  }
 }
 if(!reinforcement){
  for(const [j,r] of (s.captains?.[g.zone]||[]).entries()){
   const e=createEnemy(r.look,g.enemies.length,left,false,g.stage);
   Object.assign(e,{command:true,big:true,mount:650,title:r.title,gateFace:r.gateFace,portrait:r.title==='杨龄'?7:-1,look:r.look,script:r.pattern.split('|'),hp:r.hp,max:r.hp,trait:r.trait,cd:35+j*25,x:left+(r.title==='韩福'?850:680),panel:r.title==='华雄'?7:null});
   g.enemies.push(e);
  }
  if(s.trait==='drums'&&g.zone<5)g.gate={index:g.zone,time:0,passed:false,x:left+85,y:314,start:left+85,risk:0};
  if(s.trait==='bridge'&&g.zone===2)g.cradle={x:left+575,y:370};
  if(s.trait==='bridge'&&g.zone===4)g.rearguard=180;
 }
 if(g.convoy&&g.zone===2&&!reinforcement)announce(g,'魏延遣人来报','栈道上的粮车被拦住了！过了这段路，便是粮关。');
 if(g.convoy&&g.zone===3&&!reinforcement){
  announce(g,'西川援粮 · 粮关','魏延：「车在我这里！有劳诸位，替粮队打开关口！」');
  let e=createEnemy('elite',g.enemies.length,left,true,g.stage);
  Object.assign(e,{command:true,big:true,mount:650,look:visual.officerLook('elite'),title:'截粮先锋',script:['dash:断辎 flank:截队','sweep:破车 lunge:回刺'],hp:210,max:210,convoy:true});
  g.enemies.push(e);
 }
 g.notice=160;
}
function move(hero,type,chain=0,mounted=false,classic=false){
 let h=heroes[hero],startup=h.start+(chain===2?2:0),active=6,recovery=h.start+5,damage=h.power+chain*4,reach=h.reach,lane=27,all=false,heavy=chain===2,step=hero===1?4:1.5;
 if(type==='special'){startup=4;active=14;recovery=18;damage=hero===2?54:44;reach=hero===2?145:165;lane=65;all=true;heavy=true;step=hero===1?7:0;}
 if(type==='air'){startup=3;active=13;recovery=8;damage+=7;lane=33;step=1;}
 if(type==='rush'){startup=3;reach+=8;damage+=8;heavy=true;step=6;}
 if(type==='rear'){startup=6;active=13;recovery=17;damage=18;reach=67;lane=29;heavy=true;step=-1;}
 if(type==='throw'){startup=9;active=2;recovery=14;damage=hero===2?52:32;heavy=true;step=0;}
 if(!['rear','throw'].includes(type))reach=visual.reach(mounted?visual.seat(h.id):visual.foot(h.id,classic),chain===1);
 if(type==='throw')reach=hero===2?45:29;
 if(mounted){if(type==='rear')reach=110;damage+=5;step+=1;}
 const missile=type==='wave'||(hero===3&&['normal','air'].includes(type));
 if(missile){step=0;active=1;chain=0;recovery=15;reach=600;}
 if(type==='wave'){startup=9;damage=33;heavy=true;}
 if(type==='rush'&&hero===4){step=9;active=10;}
 let pulses=1,lift=0;
 if(type==='signature'){
  [startup,active,recovery,damage,step,lift,pulses]=[[7,18,15,14,5,27,3],[5,14,20,38,3,72,1],[9,10,16,46,7,0,1],[6,16,16,20,1,20,2],[5,14,18,39,2,48,1],[8,16,17,18,5,0,2]][hero];
  reach=visual.reach(h.id+'-sig');heavy=true;lane=28;
 }
 return {missile,lift,pulses,type,chain,startup,active,recovery,damage,reach,lane,all,heavy,step};
}
function attack(g,type,target,back=false,p=g.p){let a=move(p.hero,type,type==='normal'&&p.link?p.chain:0,!!p.mount,p.classic);
 if(p.equipment&&p.armed&&type==='signature'&&['guan','zhang','zhao'].includes(p.id))a.reach=visual.reach(p.id);
 if(p.story&&type==='special'){
  const styles=[[19,49,2,1],[18,17,7,3],[11,64,2,1],[1,37,0,1],[18,18,4,3],[17,48,7,1]];
  [a.active,a.damage,a.step,a.pulses]=styles[p.hero];a.lane=p.hero===0?69:44;
  if(p.hero===3){a.missile=true;a.all=false;}
 }
 if(p.hero===5&&['rush','signature','wave','special'].includes(type)){
  const drive=(p.drive||0)/60;a.step+=drive*5;a.damage+=Math.round(14*drive);p.drive=0;
  if(p.mount&&type==='wave'){a.missile=false;a.active=16;a.step=9+drive*3;a.reach=visual.reach('ma-seat');}
 }
 if(p.story&&p.charged&&p.hero===3&&type==='normal'){a.damage+=20;a.heavy=true;p.charged=false;}
 if(p.equipment&&p.armed&&p.mount&&type==='wave'&&[1,2,4].includes(p.hero)){
  a.missile=false;a.reach=visual.reach(visual.seat(p.id));a.active=p.hero===4?15:10;a.pulses=p.hero===4?3:1;
  a.step=p.hero===1?8:4;a.damage=p.hero===2?47:p.hero===1?35:14;a.lane=p.hero===2?41:27;
 }
 if(p.equipment&&!p.armed){
  a.missile=false;a.lift=0;a.reach=type==='throw'?a.reach:visual.reach(visual.bare(p.id),a.chain===1);
  if(type!=='throw'){
   a.damage=(type==='special'?27:type==='signature'?17:10)+a.chain*3+(p.hero===2?5:0);
   a.startup=p.hero===2?6:4;a.recovery=p.hero===2?13:9;a.active=type==='signature'?11:6;a.step=type==='rush'?5:2;
   a.pulses=type==='signature'&&[1,4,5].includes(p.hero)?2:1;a.lane=type==='special'?44:22;
  }
 }
 if(p.mount&&(!p.equipment||p.armed)&&type!=='rear'){
  const dir=back?-p.face:p.face;
  const opponent=g.enemies.filter(e=>e.hp&&(e.x-p.x)*dir>=-14&&Math.abs(e.y-p.y)<=a.lane+8&&Math.abs(e.x-p.x)<=a.reach+48)
    .sort((l,r)=>Math.abs(l.x-p.x)-Math.abs(r.x-p.x))[0];
  a.aim=visual.mountedAim(p,a,opponent,back);
  if(back){a.step=0;g.waveAt=g.backAt=null;}
 }
 if(p.boost)a.damage+=7;p.attack={...a,t:0,hit:[],target};p.dash=0;p.queue=0;
 if(type==='signature'||type==='wave')fx(g,p.x,p.y-145,p.equipment&&!p.armed?'近身连击':type==='wave'?(['青龙回旋','银枪穿阵','蛇矛撼阵','骑射','横刀连破','西凉奔阵'][p.hero]):heroes[p.hero].signature,'word');
 if(type==='special'){if(!p.classic)p.qi-=50;p.inv=40;fx(g,p.x,p.y-125,p.classic||p.equipment&&!p.armed?'突围':heroes[p.hero].skill,'word');}
 if(type==='throw'){target.stun=13;target.attack=null;p.inv=25;}
 g.events.push('swing');
}
function fx(g,x,y,label,kind){g.fx.push({x,y,label,kind,t:0});}
function strike(g,e,a,p=g.p){
 if(e.retreat||e.storm)return;
 let damage=Math.round(a.damage*duel.resist(e,p,a));
 if(e.trait==='standard'&&g.enemies.some(x=>x!==e&&x.hp))damage=Math.ceil(damage*.44);
 if(e.resolve&&damage>=e.hp){
  e.hp=0;e.dead=64;e.standing=true;e.mount=0;e.attack=null;e.stun=0;e.z=0;e.walk=0;e.push=0;
  g.resolution=e.resolve;g.score+=800;announce(g,e.resolve,stages[g.stage].after.split('。')[0]);return;
 }
 if(e.escape&&e.hp-damage<=e.max/2){
  e.hp=Math.ceil(e.max/2);e.retreat=55;e.mount=650;e.attack=null;e.stun=0;e.push=0;e.face=1;
  announce(g,'曹操引骑撤向乌林','文聘策马回身，接守栈桥。');return;
 }
 e.hp=Math.max(0,e.hp-damage);if(p.classic&&a.type==='special'&&!a.paid){p.hp=Math.max(1,p.hp-7);a.paid=true;}
 if(e.thunder&&thunderThreshold(g,e))return;
 if(!e.escape&&e.mount&&e.hp<e.max*.58){
  e.mount=0;g.items.push({id:'horse',x:e.x,y:e.y,face:e.face});e.attack=null;
  if(g.stage===story.first&&Math.abs(e.x-p.x)<68)e.push=(sign(e.x-p.x)||-e.face)*12;
 }
 if(e.attack?.mode==='counter'&&a.type!=='fire'&&(p.x-e.x)*e.face>0&&e.attack.t<e.attack.startup-3){
  e.attack.t=e.attack.startup-3;fx(g,e.x,e.y-132,'回锋','word');
 }
 let armor=e.command&&e.hp&&a.type!=='fire';
 if(armor){
  // A flurry builds a stagger, especially during the punish window.
  e.guard+=duel.exposed(e)?damage*1.25:damage*.65;
  if(e.guard>110){armor=false;e.guard=0;fx(g,e.x,e.y-120,'破势','word');}
 }
 if(!armor){e.attack=null;e.down=a.heavy&&!e.command;e.stun=e.down?34:e.command?22:18;e.push=(a.type==='throw'?-p.face:sign(e.x-p.x)||p.face)*(a.heavy?14:4);if(a.type==='throw'){e.x=p.x-22*p.face;e.vz=7;}}
 g.combo++;g.best=Math.max(g.combo,g.best);g.clock=115;g.score+=10*g.combo;p.qi=clamp(p.qi+(a.type==='special'?0:7),0,100);
 g.freeze=a.heavy?7:4;g.shake=a.heavy?6:3;g.events.push('hit');fx(g,e.x,impactHeight(p,e,a)??e.y-64,'−'+damage,'hit');
 if(e.hp===0){if(g.stage===story.first&&e.title===stages[g.stage].chief&&!g.deaths)g.secretDue=true;
  if(e.thunder){g.secretWon=true;g.bolts=[];}
  if(e.convoy){
   g.convoyWon=true;g.convoyReleasedAt=g.t;
   announce(g,'截粮先锋败退','魏延：「放车过关！涪水破了张任，我便来会师。」');
  }
  if(e.id==='en')g.items.push({id:'tally',x:e.x,y:e.y});e.dead=32;g.kills++;g.score+=e.big?800:100;g.items.push({id:'coin',x:e.x,y:e.y});}
}
function unseat(g,p=g.p){p.mount=0;g.items.push({id:'horse',x:p.x,y:p.y,face:p.face,fromPlayer:true,slot:p.slot});p.z=39;}
function dropWeapon(g,dir,p=g.p){
 const edge=stages[g.stage].origins[g.zone];let x=clamp(p.x+dir*85,edge+44,edge+900);
 if(Math.abs(x-p.x)<48)x=clamp(p.x-dir*85,edge+44,edge+900);
 p.armed=false;p.charged=false;p.drawTicks=0;p.drive=0;p.sigQueue=0;
 g.items.push({id:'weapon',owner:p.id,slot:p.slot,x,y:clamp(p.y+12,299,437),face:p.face,expires:g.t+equipmentRules.groundTicks});
 fx(g,x,p.y-56,'兵器脱手','word');g.events.push('drop');
}
function hurt(g,d,dir,heavy,p=g.p){if(p.inv||p.hp<=0||p.z>29)return;
 p.hp=Math.max(0,p.hp-d);p.attack=null;p.queue=p.link=0;p.down=heavy;p.stun=heavy?32:13;p.inv=heavy?65:46;p.push=dir*(heavy?10:5);g.freeze=4;g.shake=4;g.combo=0;p.qi=clamp(p.qi+8,0,100);
 if(p.equipment){
  if(p.mount&&p.hp<=p.max*equipmentRules.unseat){unseat(g,p);p.z=p.vz=0;p.down=true;p.stun=32;p.inv=65;fx(g,p.x,p.y-130,'落马','word');}
  if(p.armed&&p.hp<=p.max*equipmentRules.disarm)dropWeapon(g,dir,p);
 }else if(p.mount){p.mount-=150;if(p.mount<=0||p.hp===0){unseat(g,p);if(p.hp===0)p.z=0;}}
 g.events.push('hurt');fx(g,p.x,p.y-80,'−'+d,'hurt');if(!p.hp){g.deaths++;g.events.push('fallen');p.z=0;p.vz=0;p.down=true;if(party(g).every(f=>!f.hp))g.state='lost';}}
function physics(o){o.walk=0;for(let k of ['inv','cd','stun','dead'])if(o[k]>0)o[k]--;if(!o.stun)o.down=false;if(o.land)o.land--;if(o.vz||o.z){o.z=Math.max(0,o.z+o.vz);if(!o.z)o.land=5;o.vz=o.z?o.vz-.62:0;}
 o.x+=o.push;o.push=Math.abs(o.push)<.1?0:o.push*.8;}
function walk(o,x,y,v){
 const m=Math.hypot(x,y);if(!m)return;
 if(o.slot){o.stepX=o.x;o.stepY=o.y;}
 else o.stride=(o.stride||0)+v;
 o.x+=v*x/m;o.y=clamp(o.y+v*(o.mount?.35:.69)*y/m,297,440);o.walk=v;
}
// Only active foot travel advances the infantry gait. World pushes and camera
// scrolling are external to the walk, and arena edges can consume a requested step.
function marchFoot(g,e,x,y,speed){
 const fromX=e.x,fromY=e.y,left=stages[g.stage].origins[g.zone];
 walk(e,x,y,speed*.90);
 e.x=clamp(e.x,left+38,left+908);
 const dx=e.x-fromX,dy=(e.y-fromY)/.69;
 const distance=Math.hypot(dx,dy);
 e.walk=distance;
 if(!distance)return;
 const forward=dx?Math.sign(dx)*e.face:1;
 // Members of the same wave set off on alternate feet.
 if(e.march==null)e.march=(e.i%2||0)*visual.body(e.look||e.id).stepLength;
 e.march+=forward*distance;
 e.marchHorizontal=Math.abs(dx)/distance;
 e.marchLane=(e.y-fromY)/(forward*distance);
}
function impactHeight(p,o,a){
 const line=a.aim?.line;
 if(!line)return null;
 const [[x0,y0],[x1,y1]]=line;
 const local=(o.x-p.x)*a.aim.dir,amount=clamp((local-x0)/(x1-x0||1),0,1);
 return p.y+y0+(y1-y0)*amount;
}
function touches(p,o,a){
 const d=(o.x-p.x)*(a.aim?.dir||p.face);
 if(Math.abs(o.y-p.y)>a.lane)return false;
 if(a.aim){
  if(!o.mount&&a.aim.level&&d>30)return false;
  if(o.hp!=null&&a.aim.line&&!a.all){
   const y=impactHeight(p,o,a),height=o.mount?245:-(visual.body(o.look||o.id)?.face[1]??-140)+12;
   if(y<o.y-(o.z||0)-height-12||y>o.y-(o.z||0)+8)return false;
  }
  const reach=a.aim.reach+16;
  return d>=(!a.aim.back&&a.all?-reach:-16)&&d<=reach;
 }
 return d>=(a.all?-a.reach:-14)&&d<=a.reach;
}
function player(g,u,b,p,controls){
 physics(p);
 if(g.t<p.paralyzedUntil){p.queue=p.sigQueue=0;controls.lastX=u.x;return;}
 for(let k of ['link','queue','dash','tap','board','boost'])if(p[k]>0)p[k]--;
 if(p.story){
  if(!p.attack&&!p.stun&&g.t%20===0)p.qi=clamp(p.qi+1,0,100);
  if(p.hero===3&&p.armed){if(u.a&&!p.stun)p.drawTicks=Math.min(45,(p.drawTicks||0)+1);else {if(!p.stun&&p.drawTicks>=26){p.charged=true;b.a=true;}p.drawTicks=0;}}
  if(p.hero===5&&p.armed&&!p.attack){p.drive=clamp((p.drive||0)+(u.x&&u.x===p.face?(p.mount?2:1):u.x?-20:-3),0,60);}
 }
 if(!p.mount||p.stun){p.rideForwardAt=null;p.turnUntil=0;p.returnQueued=false;}
 if(p.mount&&!p.stun&&u.x){
  if(u.x===p.face){
   if(!p.attack)p.rideForwardAt=g.t;
   p.turnUntil=0;
  }else if(u.x!==controls.lastX&&p.rideForwardAt!=null&&g.t-p.rideForwardAt<=12){
   p.turnUntil=g.t+9;p.rideForwardAt=null;
  }
 }
 if(b.a){p.queue=13;p.returnQueued=!!(p.mount&&p.turnUntil>=g.t&&u.x===-p.face);}
 if(b.sig)p.sigQueue=13;else if(p.sigQueue)p.sigQueue--;
 if(!p.stun){
 if(u.x&&u.x!==controls.lastX){if(p.tap&&p.dir===u.x)p.dash=15;p.tap=14;p.dir=u.x;}
 if(!p.attack||p.z){walk(p,u.x,u.y,heroes[p.hero].speed*(p.dash?1.85:p.mount?1.4:1));if(!p.attack&&u.x&&!(p.mount&&(p.turnUntil>=g.t||p.returnQueued&&p.queue)))p.face=sign(u.x);}
 let special=b.s||(b.a&&u.b)||(b.b&&u.a)||(b.a&&b.b);
 if(special&&(p.classic?p.hp>7:p.qi>=50)&&p.attack?.type!=='special'&&p.attack?.type!=='throw'){attack(g,'special',null,false,p);}
 else if(p.sigQueue&&!p.z&&!p.attack){p.sigQueue=0;attack(g,p.mount?'wave':'signature',null,false,p);}
 else if(b.b&&u.y>0&&(p.classic||p.story)&&!p.mount&&!p.z&&!p.attack){attack(g,'rush',null,false,p);}
 else if(b.b&&p.mount&&u.y<=0&&!p.attack){attack(g,'rear',null,false,p);}
 else if(b.b&&!p.z&&!p.attack){if(p.mount){unseat(g,p);p.vz=4;fx(g,p.x,p.y-120,'下马','word');}else {p.vz=10.4;p.z=1;}g.events.push('jump');}
 let a=p.attack;
 if(a&&a.type==='normal'&&a.hit.length&&a.t>=a.startup+a.active+2&&p.queue&&a.chain<2){p.link=12;p.chain=a.chain+1;p.attack=null;}
 if(!p.attack&&p.queue){
 let horse=(!p.equipment||p.armed&&p.hp>p.max*equipmentRules.unseat)&&g.items.find(i=>i.id==='horse'&&Math.abs(i.x-p.x)<57&&Math.abs(i.y-p.y)<36);
 let target=g.enemies.find(e=>e.hp&&!e.command&&!e.down&&Math.abs(e.x-p.x)<(p.hero===2?45:29)&&Math.abs(e.y-p.y)<18);
 if(horse&&!p.z&&!p.mount){horse.used=true;p.board=10;p.boardX=p.x-horse.x;p.x=horse.x;p.y=horse.y;p.face=horse.face||1;p.mount=650;p.queue=0;fx(g,p.x,p.y-110,'骑战','word');}
 else {
  const back=!!(p.mount&&p.returnQueued);
  attack(g,p.z?'air':p.dash&&!back?'rush':target&&u.x&&!p.mount?'throw':'normal',target,back,p);
  p.returnQueued=false;
 }
 }
 }
 controls.lastX=u.x;
 let a=p.attack;if(a){if(a.t>=a.startup&&a.t<a.startup+a.active){
 p.x+=a.step*p.face;
 let phase=a.t-a.startup,pulse=Math.floor(phase*a.pulses/a.active);
 if(a.pulse!==pulse){a.pulse=pulse;a.hit=[];}
 if(a.type==='signature')a.heavy=pulse===a.pulses-1;
 if(a.missile&&p.id==='huang'){arrow(g,p,true,a.damage);if(a.type==='special'){const central=g.shots.at(-1);for(let drift of [-.85,.85])g.shots.push({...central,drift});}}
 else if(a.missile)g.shots.push({friendly:true,slot:p.slot,x:p.x+26*p.face,y:p.y,height:p.mount?136:95+p.z,dir:p.face,ttl:52,damage:a.damage,type:a.type,heavy:a.heavy});
 else for(let e of g.enemies)if(e.hp&&!a.hit.includes(e.i)&&(a.type==='throw'?e===a.target:touches(p,e,a))){a.hit.push(e.i);strike(g,e,a,p);}
 for(let i of g.items)if(!a.missile&&['cache','crate','drum'].includes(i.id)&&touches(p,i,a)){i.hidden=false;i.id=i.id==='crate'?'bun':'tally';fx(g,i.x,i.y-22,'破','hit');g.events.push('hit');}
 }if(++a.t>=a.startup+a.active+a.recovery){p.link=a.type==='normal'&&a.hit.length?15:0;p.chain=(a.chain+1)%3;p.attack=null;}}
 if(p.equipment&&!p.armed&&p.walk&&!p.stun&&!p.z){
  const dropped=g.items.find(i=>i.id==='weapon'&&i.owner===p.id&&(!i.slot||i.slot===p.slot)&&Math.abs(i.x-p.x)<38&&Math.abs(i.y-p.y)<22);
  if(dropped){dropped.used=true;p.armed=true;p.attack=null;fx(g,p.x,p.y-105,'拾回'+gear[p.hero].name,'word');g.events.push('loot');}
 }
 for(let i of g.items)if(Math.abs(i.x-p.x)<37&&Math.abs(i.y-p.y)<24&&!p.z&&['coin','bun','tally'].includes(i.id)){if(i.id==='bun')p.hp=Math.min(p.max,p.hp+32);if(i.id==='tally')p.boost=420;if(i.id==='coin')g.score+=50;fx(g,i.x,i.y-45,{bun:'补给',coin:'+50',tally:'虎符'}[i.id],'word');g.events.push('loot');i.used=true;}
 for(let i of g.items)if(i.id==='torch'&&g.zone===g.last&&Math.abs(i.x-p.x)<35&&Math.abs(i.y-p.y)<25){
  i.used=true;g.fire={x:i.x+190,t:65};fx(g,i.x,i.y-105,'伏火','word');
 }
 g.items=g.items.filter(i=>!i.used);
}
// A lethal hit also crosses a threshold. Resolve it before awarding the kill.
function thunderThreshold(g,e){
 if(e.phase!==3){
  if(e.hp*10>=e.max*3||!party(g).some(p=>p.hp*5>p.max*3))return false;
  if(e.mount)g.items.push({id:'horse',x:e.x,y:e.y,face:e.face});
  Object.assign(e,{phase:3,hp:e.max,mount:0,attack:null,stun:0,push:0,down:false,arc:16,cd:18,turn:0,guard:0});
  g.oathAt=g.t;
  g.bolts=[];announce(g,'天公显圣','苍天已死，黄天当立！');return true;
 }
 if(e.ultimateUsed||e.hp*10>=e.max)return false;
 e.hp=Math.max(1,e.hp);e.ultimateUsed=true;e.stun=e.push=0;e.attack=null;
 const p=opponent(g,e);
 e.storm={start:g.t,fromX:e.x,fromY:e.y,x:p.x,y:p.y};g.bolts=[];
 announce(g,'万雷归地','雷云升起，避开地上的雷印。');return true;
}
function stormFlight(g,e){
 const s=e.storm,t=g.t-s.start;
 if(t>=300){
  e.x=s.x;e.y=s.y;e.arc=0;e.storm=null;e.cd=65;g.skyfallAt=g.t;g.events.push('thunder');g.shake=8;
  for(const p of party(g))if(Math.abs(p.x-e.x)<100&&Math.abs(p.y-e.y)<49)hurt(g,55,e.face,true,p);
  fx(g,e.x,e.y-40,'万雷归地','hit');return;
 }
 const descent=clamp((t-282)/18,0,1);s.diving=t>=282;
 e.arc=16+150*Math.min(1,t/34)*(1-descent);
 e.x=s.fromX+(s.x-s.fromX)*descent;e.y=s.fromY+(s.y-s.fromY)*descent;
 if(t%54===1&&t<260){
  const row=Math.floor(t/54);
  for(let i=0;i<7;i++)g.bolts.push({x:g.cam+51+i*139+(row%2)*23,y:310+((i+row)%3)*55,t:26,charge:26,damage:17,blue:true});
 }
}
function ascendedCombat(g,e,p){
 const dx=p.x-e.x,dy=p.y-e.y;
 e.arc=15+3*Math.sin(g.t*.08);
 if(!e.attack){
  e.face=sign(dx)||e.face;
  if(e.cd)return;
  const palm=Math.abs(dx)<=143&&Math.abs(dy)<=25&&e.lastSpell!=='palm';
  const a=palm?{mode:'palm',label:'掌心雷',startup:10,active:6,recovery:21,reach:143,lane:25,damage:12}:
   {mode:'thunder',label:'天外三雷',startup:20,active:6,recovery:16,reach:950,lane:0,damage:26};
  Object.assign(a,{t:0,track:0,step:0,hit:[]});e.attack=a;e.lastSpell=a.mode;
  if(!palm){
   const other=party(g).find(q=>q!==p&&q.hp);
   const offset=p.x-g.cam<480?1:-1;
   const marks=[[p.x,p.y],[p.x+offset*85,p.y],other?[other.x,other.y]:[p.x+offset*45,p.y+(p.y<370?48:-48)]];
   for(const [x,y] of marks)g.bolts.push({x:clamp(x,g.cam+22,g.cam+938),y,t:a.startup,charge:a.startup,damage:a.damage,blue:true});
  }
  return;
 }
 const a=e.attack;
 if(++a.t>=a.startup&&a.t<a.startup+a.active&&a.mode==='palm'){
  for(const q of party(g)){
   const forward=(q.x-e.x)*e.face;
   if(!q.hp||q.inv||q.z>29||forward<0||forward>a.reach||Math.abs(q.y-e.y)>a.lane||a.hit.includes(q.slot))continue;
   hurt(g,a.damage,e.face,false,q);a.hit.push(q.slot);
   if(q.hp){q.paralyzedUntil=g.t+60;fx(g,q.x,q.y-104,'麻痹','word');}
  }
 }
 if(a.t>=a.startup+a.active+a.recovery){e.attack=null;e.cd=2;}
}
function command(g,e,p){
 let dx=p.x-e.x,dy=p.y-e.y;
 if(e.trait==='drums'&&++e.beat%180===0&&e.beat<=540){g.events.push('challenge');fx(g,e.x,e.y-152,'古城鼓 '+e.beat/180,'word');e.cd=0;}
 if(e.trait==='ravine'&&!e.split&&e.hp<e.max*.60){
  e.split=true;const l=stages[g.stage].origins[g.zone];
  g.enemies.push(createEnemy('guard',4,l,true,g.stage));
  g.hazards.push(...[-100,0,100].map((z,j)=>({x:p.x+z,y:p.y,t:65+j*6})));
  announce(g,'前后军隔绝','落石将至，换道避开山口。');
 }
 if(!e.attack){
  if(e.phase===1&&e.hp<=e.max*.55){e.phase=2;e.cd=0;if(g.stage!==story.first)fx(g,e.x,e.y-148,'变阵','word');}
  e.face=sign(dx)||e.face;
  let a=duel.next(e),range=a.reach+a.step*a.active*.8;
  if(!e.cd&&Math.abs(dx)<range&&Math.abs(dy)<(a.mode==='flank'?68:16)){
   if(e.trait==='embers')g.hazards.push({x:p.x,y:p.y,t:54,ember:true});
   if(e.trait==='gallop'&&e.mount&&a.mode==='ride'){a.active=25;a.returning=true;}
   if(a.mode==='shoot')a.missile=true;
   if(a.mode==='thunder'){
    const targets=party(g).filter(q=>q.hp);
    for(const q of targets){
     g.bolts.push({x:q.x,y:q.y,t:a.startup,damage:a.damage});
     if(e.phase===2)g.bolts.push({x:clamp(q.x+80*q.face,g.cam+35,g.cam+925),y:q.y,t:a.startup+14,damage:a.damage});
    }
   }
   e.turn++;e.walk=0;a.track=a.mode==='flank'?dy/a.active:0;
   if(e.mount&&!['volley','call','thunder'].includes(a.mode)){
    a.aim=visual.mountedAim(e,a,p);
    if(a.mode==='twincut')a.secondAim=visual.mountedAim(e,{...a,t:a.startup+11},p);
   }else if(visual.hasOfficerForm(e.portrait)&&a.mode!=='call'){
    const part=visual.plan({...e,attack:{...a,t:a.startup+1}})[0];
    a.reach=part.x+part.w;
   }
   a.targetSlot=p.slot;e.attack=a;return;
  }
  // Enter diagonally while approaching from outside the current action's range.
  let offset=Math.abs(dx)>range+75?(p.y>367?-36:36):0;
  walk(e,Math.abs(dx)>Math.min(74,range-15)?sign(dx):0,Math.abs(dy+offset)>3?sign(dy+offset):0,e.mount?5.1:e.phase===2?4.1:3.5);return;
 }
 let a=e.attack,t=a.t-a.startup;
 if(t>=0&&t<a.active){
  if(e.mount&&a.step){e.walk=a.step;e.stride=(e.stride||0)+a.step;}
  e.x+=e.face*a.step;e.y=clamp(e.y+a.track,297,440);
  if(a.mode==='twincut'&&t===10){a.done=false;if(a.secondAim)a.aim=a.secondAim;}
  if(a.mode==='call'&&!t){e.called=e.phase;
   let l=stages[g.stage].origins[g.zone];g.enemies.push(createEnemy(e.phase===1?'levy':'retainer',g.enemies.length,l,true,g.stage));}
  if(a.mode==='shoot'){if(!t)arrow(g,e,false,15);}
  else if(a.mode==='thunder'){if(!t)g.events.push('thunder');}
  else if(a.mode==='volley'){if(t%9===0)g.shots.push({kind:'blade',x:e.x+25*e.face,y:e.y,dir:e.face,height:93,ttl:55,damage:a.damage});}
  else if(!a.done&&(a.mode!=='twincut'||t<5||t>=11&&t<16)&&(a.mode!=='leap'||t>=a.active-5)&&touches(e,p,a)&&p.z<29&&!p.inv){hurt(g,a.damage,e.face,true,p);a.done=true;}
  e.arc=a.mode==='leap'?Math.sin(t*Math.PI/(a.active-1))*57:0;
 }else {e.arc=0;e.walk=0;}
 if(t===a.active&&e.trait==='alliance'&&!a.done&&a.charge){
  e.guard+=48;a.recovery+=25;fx(g,e.x,e.y-154,'玄德鸣鼓 · 合围','word');g.events.push('challenge');
 }
 if(t===a.active&&a.returning&&e.mount){
  e.face=-e.face;e.attack={...a,t:0,active:15,startup:22,label:'回马再驰',returning:false,done:false,aim:visual.mountedAim(e,a,p)};return;
 }
 if(++a.t>=a.startup+a.active+a.recovery){e.attack=null;e.cd=e.phase===2?5:10;}
}
function arrow(g,o,friendly,damage){
 const socket=visual.nock(o);
 g.shots.push({kind:'arrow',friendly,slot:o.slot,x:socket.x,y:o.y,height:o.y-socket.y,dir:socket.dir,aimed:!!o.attack?.aim,ttl:68,damage,born:g.t,length:socket.length,slope:socket.slope});
}
function enemy(g,e){if(e.retreat){e.walk=5;e.stride=(e.stride||0)+5;e.x+=6;e.retreat--;if(!e.retreat)e.departed=true;return;}if(e.thunder&&e.hp){
 if(!e.storm)thunderThreshold(g,e);
 if(e.storm){stormFlight(g,e);return;}
 if(e.phase===3){physics(e);if(!e.stun)ascendedCombat(g,e,opponent(g,e));return;}
 }physics(e);if(!e.hp||e.stun){e.arc=0;return;}
 const p=opponent(g,e);if(e.command)return command(g,e,p);
 if(e.id==='en'){
  e.age=(e.age||0)+1;let dir=e.age<74?-1:1;e.face=dir;marchFoot(g,e,dir,0,3.3);
  if(e.age>280){e.hp=0;fx(g,e.x,e.y-105,'脱阵','word');}
  return;
 }
 let dx=p.x-e.x,dy=p.y-e.y,dist=Math.abs(dx),bow=e.id==='archer'||(e.id==='liao'&&dist>140&&!e.attack);
 if(e.big&&e.phase===1&&e.hp<=e.max/2){e.phase=2;fx(g,e.x,e.y-155,'破阵 · 二式','word');}
 if(e.attack){let a=e.attack;
 if(a.t>=a.startup&&a.t<a.startup+a.active){if(a.charge)e.x+=e.face*(e.mount?11:8);
 if(a.bow&&!a.done){arrow(g,e,false,9);a.done=true;}
 if(!a.done&&touches(e,p,a)&&p.z<=29){hurt(g,e.big?18:e.id==='elite'?12:9,e.face,e.big,p);a.done=true;}}
 if(++a.t>=a.startup+a.active+a.recovery){e.attack=null;e.cd=e.phase===2?16:34;}return;}
 e.face=sign(dx)||e.face;
 let charge=e.big&&e.id!=='warden'&&e.turn%2===0,reach=visual.reach(e.mount?visual.seat(e.id):e.id,charge),range=bow?380:charge?reach+48:reach;
 let busy=g.enemies.some(o=>o!==e&&o.hp&&o.attack&&!o.attack.done);
 if(!busy&&!e.cd&&dist<range&&Math.abs(dy)<19){
 e.turn++;e.attack={bow,targetSlot:p.slot,t:0,startup:(e.big?30:22)-(e.phase===2?9:0),active:charge?13:7,recovery:19,charge,reach,lane:e.id==='warden'?44:23,all:e.id==='warden'||(e.id==='admiral'&&e.phase===2)};return;}
 let flank=!bow&&!e.big&&e.i%2===1&&e.x>p.x&&p.x>g.cam+125&&g.t%310<135;
 let tx=flank?p.x-62:p.x-e.face*(bow?232:busy?100:reach*.72);
 let ty=flank&&dist>30?clamp(p.y+(p.y>370?-49:49),300,435):p.y;
 const x=Math.abs(tx-e.x)>4?sign(tx-e.x):0,y=Math.abs(ty-e.y)>4?sign(ty-e.y):0;
 const speed=(e.big?1.75:1.55)+e.phase*.27+(stages[g.stage].scene?stages[g.stage].number-1:g.stage)*.12;
 if(!e.mount&&visual.infantry(e.look||e.id))marchFoot(g,e,x,y,speed);
 else walk(e,x,y,speed);
}
function announce(g,title,line){g.moment={title,line,until:g.t+150};g.events.push('challenge');}
function zhuoRoad(g){
 // Loose mounts clear the fighting lane. A player's own horse waits at
 // the roadside for remounting; the two party slots have separate posts.
 for(const h of g.items){
  if(h.id!=='horse'||h.parked)continue;
  if(h.wait==null){
   h.wait=h.fromPlayer?75:10;
   const origin=stages[g.stage].origins[g.zone];
   h.stop=h.fromPlayer?origin+(h.slot===2?835:120):g.endX+1260;
  }
  if(h.wait){h.wait--;continue;}
  const dx=h.stop-h.x,dy=302-h.y;
  if(Math.abs(dx)<4&&Math.abs(dy)<2){
   h.parked=true;h.walk=false;
  }else{
   if(Math.abs(dx)>2)h.face=sign(dx);
   const step=h.fromPlayer?2.7:5.4;
   h.x+=clamp(dx,-step,step);h.y+=clamp(dy,-1.75,1.75);
   h.walk=true;h.stride=(h.stride||0)+step;
   if(!h.fromPlayer&&h.x>g.cam+1130)h.used=true;
  }
 }
 if(g.bridge!=null&&g.zone<=4){
  g.blocked=g.zone===3&&g.enemies.some(e=>e.hp&&Math.abs(e.x-g.bridge)<156);
  if(!g.blocked)g.bridge+=2.8;
 }
 const b=g.beacon;
 if(g.zone!==4||b?.state!=='watching')return;
 // Both normal strikes and arrows convert the same drum into a collectible.
 if(b.drum.id!=='drum'){
  b.state='silenced';g.score+=200;
  fx(g,b.drum.x,b.drum.y-70,'断援 +200','word');
 }else if(!--b.time){
  b.state='raised';g.events.push('challenge');
  fx(g,b.drum.x,b.drum.y-70,'鼓声传入营中','word');
 }
}
function successor(g,id,title,portrait,health,pattern){
 const s=stages[g.stage],e=createEnemy(id,0,s.origins[g.zone],false,g.stage);
 e.i=Math.max(0,...g.enemies.map(unit=>unit.i))+1;
 Object.assign(e,{title,portrait,big:true,command:true,look:id,hp:health,max:health,mount:650,x:g.cam+843,face:-1,cd:25,script:pattern.split('|')});
 g.enemies.push(e);return e;
}
function revive(g,slot){
 if(g.state!=='fight'||!g.p2||(slot!==1&&slot!==2))return false;
 const p=slot===1?g.p:g.p2,ally=slot===1?g.p2:g.p;
 if(p.hp||!ally.hp)return false;
 const fresh=fighter(p.hero,g.stage,p.equipment,slot);
 rally(g,fresh,ally,true);fresh.face=ally.face;fresh.inv=100;
 if(slot===1){g.p=fresh;g.pending={};g.prev={};g.lastX=0;g.backAt=g.waveAt=g.upAt=g.downAt=null;}
 else {g.p2=fresh;g.controls2={prev:{},pending:{}};}
 g.items=g.items.filter(i=>!((i.id==='weapon'||i.fromPlayer)&&i.slot===slot));
 if(g.reserves>0)g.reserves--;else g.continues=(g.continues||0)+1;
 fx(g,fresh.x,fresh.y-145,slot+'P 再上阵','word');return true;
}
function buttons(g,p,controls,input){
 const u={x:0,y:0,...input},b=controls.pending;
 for(let k of ['a','b','s'])if((u[k]&&!controls.prev[k])||u[k+'Press'])b[k]=true;controls.prev=u;
 // Track directional edges even during hitstop. Resolve once on attack edge.
 if(u.y!==controls.yEdge){if(u.y>0){controls.downAt=g.t;controls.upAt=null;}if(u.y<0&&controls.downAt!=null&&g.t-controls.downAt<=18)controls.upAt=g.t;controls.yEdge=u.y;}
 if(u.x&&u.x!==controls.xEdge){
  if(controls.backAt!=null&&g.t-controls.backAt<=18&&u.x===controls.forward)controls.waveAt=g.t;
  else if(u.x===-p.face){controls.forward=p.face;controls.backAt=g.t;controls.waveAt=null;}
 }controls.xEdge=u.x;
 let stamp=p.mount?controls.waveAt:controls.upAt;
 if(u.sigPress||(b.a&&stamp!=null&&g.t-stamp<=10)){b.sig=true;b.a=false;controls.upAt=controls.downAt=controls.waveAt=controls.backAt=null;}
 return {u,b};
}
function skipOpening(g){
 const scene=g.opening;
 if(!scene)return;
 g.opening=null;
 if(scene.kind==='ending'){g.state='won';g.events.push('win');return;}
 if(scene.kind==='challenge'){g.challengeTime=scene.t;return;}
 g.cam=0;if(!g.enemies.length)spawn(g);g.shownOpening=true;
}
function tick(g,input={},second={}){
 if(g.opening){
  const scene=g.opening,partyNow=party(g);
  g.events=[];
  if(director.advance(scene,partyNow)){skipOpening(g);return;}
  const cue=director.cue(scene,partyNow);
  if(scene.kind==='opening'){
   g.cam=director.camera(cue.id,scene.local);
   scene.entry=cue.id==='C05'?scene.local+1:0;
   if(scene.entry===1&&!g.enemies.length)spawn(g);
   const flight=cue.id==='C03'?scene.local:cue.id==='C04'?180+scene.local:-1;
   scene.people=flight<0?[]:village.frame(flight);
  }
  return;
 }
 if(g.state!=='fight')return;
 g.t++;g.events=[];
 if(g.p.equipment)g.items=g.items.filter(i=>i.id!=='weapon'||g.t<i.expires);
 const one=buttons(g,g.p,g,input),two=g.p2&&buttons(g,g.p2,g.controls2,second);
 if(g.freeze){g.freeze--;for(const e of g.enemies)if(e.storm)stormFlight(g,e);return;}
 g.pending={};if(two)g.controls2.pending={};
 g.shake*=.72;
 if(g.notice)g.notice--;if(g.clock&&!--g.clock)g.combo=0;
 const beforeX=two?[g.p.x,g.p2.x]:null;
 g.fx=g.fx.filter(f=>++f.t<30);if(g.p.hp)player(g,one.u,one.b,g.p,g);
 if(two&&g.p2.hp)player(g,two.u,two.b,g.p2,g.controls2);
 let s=stages[g.stage],left=s.origins[g.zone],next=s.origins[g.zone+1]??left;
 const live=party(g).filter(p=>p.hp);
 for(const p of live)p.x=clamp(p.x,left+42,g.locked?left+900:next+380);
 if(live.length===2){
  const dx=g.p2.x-g.p.x,dir=Math.sign(dx),excess=Math.max(0,Math.abs(dx)-760);
  const first=Math.max(0,(beforeX[0]-g.p.x)*dir),second=Math.max(0,(g.p2.x-beforeX[1])*dir);
  const share=first+second?first/(first+second):.5;
  g.p.x+=dir*excess*share;g.p2.x-=dir*excess*(1-share);
  // Only brake a following horse in the last stretch of a sealed lane.
  // Never push an idle ally, constrain a turn or block the next zone.
  if(g.locked&&g.p.mount&&g.p2.mount&&g.p.face===g.p2.face&&Math.abs(g.p.y-g.p2.y)<52){
   const d=g.p.face,edge=left+(d>0?900:42);
   const k=(beforeX[1]-beforeX[0])*d>0?0:1,back=live[k],front=live[1-k],u=k?two.u:one.u;
   if((edge-front.x)*d<82&&u.x*d>0&&!u.y&&back.walk&&!back.z&&!back.attack){
    const cut=Math.min(back.walk,(back.x-beforeX[k])*d,140-(edge-back.x)*d);
    if(cut>0)back.x-=cut*d;
   }
  }
 }
 // Base the pose and recorded footfalls on travel after all road and party
 // limits. Knockback occurs before stepX. An attack cannot add extra beats.
 for(const p of live)if(p.walk){
  const distance=Math.hypot(p.x-p.stepX,(p.y-p.stepY)/(p.mount?.35:.69));
  p.walk=distance<.01?0:Math.min(p.walk,distance);
  p.stride=(p.stride||0)+p.walk;
 }
 for(let e of g.enemies){enemy(g,e);if(!e.retreat&&!e.departed)e.x=clamp(e.x,left+38,left+908);}
 const departed=g.enemies.some(e=>e.departed);
 if(departed){
  g.enemies=g.enemies.filter(e=>!e.departed);
  successor(g,'pin',s.chief,11,405,'press:扼桥 brace:护主|flank:回军 lunge:破浪');
 }
 for(const bolt of g.bolts){
  if(--bolt.t===0){if(!g.events.includes('thunder'))g.events.push('thunder');g.shake=4;
   for(const target of live)if(Math.abs(target.x-bolt.x)<38&&Math.abs(target.y-bolt.y)<20)hurt(g,bolt.damage,-target.face,true,target);
  }
 }
 g.bolts=g.bolts.filter(b=>b.t>-13);
 if(g.secretDue&&g.enemies.every(e=>e.title!==s.chief||!e.dead)){
  g.secretDue=false;const leader=successor(g,'li','张角',12,515,'thunder:天公引雷 sweep:振杖|thunder:连环落雷 call:黄巾列阵');
  leader.look='ritualist';leader.thunder=true;g.secretSeen=true;announce(g,'传奇隐藏战 · 天公将军张角','黄旗再起，雷光已落在阵前。');
 }
 for(let q of g.shots){if(q.born===g.t)continue;
 const old=q.x;if(q.drift)q.y+=q.drift; q.x+=q.dir*(q.friendly?12:8);q.ttl--;if(q.kind==="arrow")q.height-=q.slope*Math.abs(q.x-old);
 const hit=(x,r)=>q.kind==='arrow'?(x-old)*q.dir>=-r&&(x-q.x)*q.dir<=q.length+r:Math.abs(x-q.x)<r;
 if(q.friendly){
  const e=g.enemies.filter(e=>e.hp&&!e.retreat&&Math.abs(e.y-q.y)<=22&&hit(e.x,18)&&(!q.aimed||q.height-q.slope*Math.max(0,(e.x-q.x)*q.dir)<= (e.mount?260:158)+(e.z||0)&&q.height>(e.z||0)-6)).sort((a,b)=>q.dir*(a.x-b.x))[0];
  if(e){strike(g,e,q,q.slot===2?g.p2:g.p);q.ttl=0;}
  else for(let i of g.items)if(['crate','cache','drum'].includes(i.id)&&hit(i.x,18)&&Math.abs(i.y-q.y)<25){i.hidden=false;i.id=i.id==='crate'?'bun':'tally';q.ttl=0;break;}
 }else{
  const hitPlayer=live.filter(p=>p.hp&&hit(p.x,18)&&Math.abs(q.y-p.y)<18&&p.z<30).sort((a,b)=>q.dir*(a.x-b.x))[0];
  if(hitPlayer){hurt(g,q.damage||8,q.dir,false,hitPlayer);q.ttl=0;}
 }}
 g.shots=g.shots.filter(q=>q.ttl>0);
 if(g.fire&&g.fire.t){if([65,43].includes(g.fire.t))for(let e of g.enemies)if(e.hp&&Math.abs(e.x-g.fire.x)<225)strike(g,e,{type:'fire',damage:48,heavy:true});g.fire.t--;}
 if(([10,11].includes(g.stage)||s.event==='rocks')&&g.zone===1&&!g.fell){g.fell=true;g.hazards=[{x:left+410,y:328,t:55},{x:left+530,y:365,t:75}];}
 for(let r of g.hazards)if(--r.t===0)for(const p of live)if(Math.abs(p.x-r.x)<36&&Math.abs(p.y-r.y)<23)hurt(g,14,-1,true,p);
 g.hazards=g.hazards.filter(r=>r.t>-14);
 if(g.state==='lost')return;
 if(g.cradle && (live.some(q=>Math.abs(q.x-g.cradle.x)<55&&Math.abs(q.y-g.cradle.y)<24)||!g.locked&&live.some(q=>q.x>g.cradle.x))){
  g.cradle=null;g.rescued=true;g.score+=180;announce(g,'子龙护幼主','阿斗已交还，速赴桥头接应翼德。');
 }
 if(g.rearguard>0&&!--g.rearguard){g.enemies.push(createEnemy('levy',5,left,true,g.stage));announce(g,'翼德断后','最后一队追兵到桥，护住渡口。');}
 if(g.gate){
  const w=g.gate;
  if(g.zone===5)g.gate=null;
  else if(w.passed)w.x=Math.min(left+790,w.x+4);
  else if(g.enemies.some(e=>e.hp&&Math.abs(e.x-w.x)<85&&Math.abs(e.y-w.y)<38))w.risk++;
  else w.x=Math.min(left+295,w.x+1.32);
 }
 if(g.gate&&!g.gate.passed){
  g.gate.time++;
  if(g.enemies.every(q=>!q.hp)){
   g.gate.passed=true;g.escorted=(g.escorted||0)+1;
   const safe=g.gate.time<=600&&g.gate.risk<90;g.score+=safe?160:60;announce(g,'后车过关　'+g.escorted+' / 5',safe?'开道迅捷，家眷安行。':'守卒已退，后车跟上。');
  }
 }
 if(g.stage===story.first)zhuoRoad(g);
 if(g.locked&&!g.rearguard&&!g.secretDue&&g.enemies.every(e=>!e.hp&&!e.dead)){
  if(s.backup[g.zone]?.length&&!g.relief){spawn(g,true);return;}
  g.shots=[];
  // Let the last pair clear the bridge before opening the way to the beacon.
  if(g.zone!==3||g.bridge==null||g.bridge>=left+694)g.locked=false;
  if(g.zone===g.last){
   g.score+=live.reduce((sum,p)=>sum+p.hp*5,0);
   if(g.directed)g.opening=director.start('ending');
   else {g.state='won';g.events.push('win');}
  }else if(g.stage===story.first&&g.zone===0){
   g.frontRouted=g.t;announce(g,'程远志拨马还营','邓茂！拦住他们！');
  }else if(g.stage===story.first&&g.zone===2){
   announce(g,'邓茂败阵','刘备：「前面是土桥，替后军开路！」');
  }
 }
 if(!g.locked&&g.zone<g.last&&live.every(p=>p.hp===0||p.x>=next+280)){
  if(g.beacon?.state==='watching')g.beacon.state='raised';
  if(g.stage===story.first)g.moment=null;
  g.zone++;spawn(g);
  if(g.directed&&g.zone===g.last){
   // Cut to the palisade before freezing the battle, even after a mounted dash.
   g.cam=g.endX;g.opening=director.start('challenge');return;
  }
 }
 let origin=s.origins[g.zone];
 // A small tracking range within each sealed arena keeps the planes moving during combat.
 let bias=g.zone===g.last?700:220;
 const center=live.reduce((sum,p)=>sum+p.x,0)/Math.max(1,live.length);
 let local=clamp((center-origin-bias)*.22,-92,108);
 let target=clamp(g.locked?origin+local:Math.max(origin+local,clamp(center-350,left,next)),0,g.endX);
 if(two&&live.length){
  const xs=live.map(p=>p.x);target=clamp(target,Math.max(0,Math.max(...xs)-885),Math.min(g.endX,Math.min(...xs)-38));
 }
 let delta=target-g.cam;g.cam+=Math.abs(delta)<.1?delta:clamp(delta*.24,-7,7);
}
function resume(g){if(g.state!=='lost')return;for(const p of party(g))p.paralyzedUntil=0;for(const p of party(g)){const x=g.p2?clamp(p.x,g.cam+100,g.cam+825):p.x;Object.assign(p,base(p.id,x,p.y,p.max),{inv:100,queue:0,sigQueue:0,mount:0,link:0});if(p.equipment){Object.assign(p,{armed:true,mount:650,turnUntil:0,rideForwardAt:null,returnQueued:false,drawTicks:0,charged:false,drive:0,qi:65});}}
 if(g.p2&&Math.abs(g.p.x-g.p2.x)<128&&Math.abs(g.p.y-g.p2.y)<68)rally(g,g.p2,g.p);
 g.items=g.items.filter(i=>i.id!=='weapon'&&!i.fromPlayer);g.state='fight';if(g.reserves>0)g.reserves--;else g.continues=(g.continues||0)+1;g.freeze=0;g.shots=[];}
function lineup(){
 const people=visual.cast.filter(r=>['武将','敌兵','主将','前锋'].includes(r[2])).map(([id,name,role])=>[id,name,role,story.chapters.find(s=>s.chief===name)?.portrait??(name==='曹操'?5:name==='张角'?12:-1)]);
 const captains=story.chapters.filter(s=>!people.some(r=>r[1]===s.chief)).map(s=>[s.officer,s.chief,s.name,s.portrait]);
 const scouts=story.stages.flatMap(s=>Object.values(s.captains||{}).flat().map(r=>[r.look,r.title,s.name,r.title==='杨龄'?7:-1]));
 return [...people,...captains,...scouts,[visual.officerLook('elite'),'截粮先锋','西川援粮',-1]];
}
return {skipOpening,join,revive,party,lineup,heroes,gear,equipmentRules,stages,create,tick,move,touches,resume};
})();
if(typeof module!=='undefined')module.exports=K;
