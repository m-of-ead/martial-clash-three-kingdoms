'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const paths={lock:'M6 10h12v11H6zM8 10V7a4 4 0 0 1 8 0v3m-4 5v2',flag:'M5 21V3m0 2c5-4 8 3 15-1l-1 10c-6 2-9-4-14 0',book:'M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-4-1-8-1-10 1v14',pad:'M7 7h10q3 0 4 5l1 5q0 4-4 1l-3-2H9l-3 2q-4 3-4-1l1-5q1-5 4-5m0 3v5m-2-2.5h4m7-1h.6m2 2h.6',full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',sound:'M3 10h4l5-5v14l-5-5H3zm13-2q4 4 0 8m2-11q7 7 0 14',mute:'M3 10h4l5-5v14l-5-5H3zm13 0 5 5m0-5-5 5',play:'M5 3 20 12 5 21Z',arrow:'M3 12h17m-6-6 6 6-6 6',cab:'M6 2h13l-2 11 1 8H4v-8l3-3zm2 3h8l-1 5H9zm-4 10h12'};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[k]+'"/></svg>';
$$('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));for(let i=0;i<4;i++)$('.hero').insertAdjacentHTML('beforeend','<b class="corner" style="'+(i>1?'bottom':'top')+':4px;'+(i===1||i===2?'right':'left')+':4px;transform:rotate('+i*90+'deg)"></b>');
const read=(key)=>{try{return JSON.parse(localStorage.getItem('3kw1.'+key))}catch{return null}},write=(key,v)=>{try{localStorage.setItem('3kw1.'+key,JSON.stringify(v));return true}catch{return false}};
let prefs=read('prefs'),cp=read('journey'),side=read('save'),chosen=0,chapter=0,game=null,paused=false,loading=false,token=0,kind='',page='lobby',origin=null;
const validIndex=x=>Number.isInteger(x)&&x>=0&&x<K.stages.length;
function safe(v,road){return v&&Number.isInteger(v.hero)&&v.hero>=0&&v.hero<5&&validIndex(v.stage)&&v.stage<Annals.first&&(v.stage>=3)===road&&Number.isSafeInteger(v.score)&&v.score>=0?v:null}
cp=safe(cp,true);side=safe(side,false);
let journal=Annals.profile(read('chronicle.v2')??read('chronicle.v1')),checkpoint=read('chronicle-entry.v1'),free=false;
let chosen2=null,picking=1;
let mapView=new URLSearchParams(location.search).has('map')||read('campaign-view')==='map',mapChapter=Math.min(journal.cleared,Annals.chapters.length-1);
const reliefChapter=Annals.chapters.find(s=>s.event==='convoy');
const numerals=['一','二','三','四','五','六','七','八','九','十','十一','十二','十三','十四','十五','十六','十七'];
function chapterView(on){mapView=on;write('campaign-view',on?'map':'tales');refreshCamp();}
$('#view-map').onclick=()=>chapterView(true);$('#view-tales').onclick=()=>chapterView(false);
const current=()=>free?0:Math.min(journal.cleared,Annals.chapters.length-1);
const camp=(i,mode=free)=>i===29?(Annals.available(journal,Annals.index(27)).length?['ma']:[]):Annals.available(journal,Annals.index(i),mode);
const storeEntry=value=>{checkpoint=value;if(!write('chronicle-entry.v1',value))toast('本次进度仅保留在内存');};
function partnerFor(requested,first,allowed){
 if(requested==null)return null;
 const valid=allowed.filter(id=>id!==K.heroes[first]?.id);
 if(valid.includes(K.heroes[requested]?.id))return requested;
 const index=K.heroes.findIndex(h=>valid.includes(h.id));return index<0?null:index;
}
function validEntry(v){return !!v&&typeof v.free==='boolean'&&camp(v.stage,v.free).includes(K.heroes[v.hero]?.id)&&Number.isSafeInteger(v.score)&&v.score>=0;}
if(checkpoint&&!validEntry(checkpoint)&&journal.legacy&&checkpoint.stage>=12&&checkpoint.stage<23&&Number.isInteger(checkpoint.stage)){
 const ids=camp(checkpoint.stage,false);if(ids.length)checkpoint={...checkpoint,free:false,hero:K.heroes.findIndex(h=>h.id===ids[0])};
}
if(!validEntry(checkpoint))checkpoint=null;
else checkpoint.secondHero=partnerFor(checkpoint.secondHero,checkpoint.hero,camp(checkpoint.stage,checkpoint.free));
chosen=Math.max(0,K.heroes.findIndex(h=>h.id===journal.hero));
prefs={sound:prefs?.sound!==false,size:[.85,1,1.15].includes(prefs?.size)?prefs.size:1,offset:Number.isFinite(prefs?.offset)?Math.max(4,Math.min(55,prefs.offset)):12,left:prefs?.left===true,buzz:prefs?.buzz===true};
let toastId;function toast(s){$('#toast').textContent=s;clearTimeout(toastId);toastId=setTimeout(()=>$('#toast').textContent='',2200)}
function settings(){Music.set(prefs.sound);$('#sound').innerHTML=icon(prefs.sound?'sound':'mute');$('#sound').setAttribute('aria-pressed',prefs.sound);$('#touch').classList.toggle('left',prefs.left);document.body.style.setProperty('--ctrl',prefs.size);document.body.style.setProperty('--offset',prefs.offset+'px');write('prefs',prefs);}
settings();$('#sound').onclick=()=>{prefs.sound=!prefs.sound;settings();if(prefs.sound){Music.wake();if(game?.directed)Music.prepare().catch(()=>toast('旁白暂时不可用'));Music.event('loot')}toast(prefs.sound?'声音已开启':'声音已关闭')};
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{toast('此浏览器不支持全屏，可横屏游玩')}};
function show(id){page=id;if(id==='roster')$('#roster').dispatchEvent(new Event('draw-stances'));for(let s of ['lobby','roster','guide'])$('#'+s).hidden=s!==id;$$('nav button').forEach(b=>{b.classList.toggle('active',b.dataset.page===page);b.setAttribute('aria-current',b.dataset.page===page?'page':'false')});refreshCamp();$('#resume').hidden=!validEntry(checkpoint);$('#legacy-road').hidden=!cp;$('#legacy-save').hidden=!side;window.scrollTo(0,0)}
$$('[data-page]').forEach(b=>b.onclick=()=>show(b.dataset.page));show('lobby');
const heading=(t,en)=>'<div class="heading"><h2>'+t+'</h2><small>'+en+'</small><hr></div>';
function plate(s,secret=false){
 const n=secret?11:s.panel??(s.stage-12),modern=!secret&&s.panel!=null,cols=modern?2:3;
 return '--battle-x:'+n%cols*100/(cols-1)+'%;--battle-y:'+Math.floor(n/cols)*100/3+'%;--plate-art:url(../assets/'+(modern?'annal-battles':'chapter-battles')+'.webp);--plate-size:'+cols*100+'% 400%';
}
function locateRelief(){
 if(modal.open)close();
 free=false;mapView=true;mapChapter=reliefChapter.index;show('lobby');
 const info=$('#campaign-map .map-info');
 info.scrollIntoView({block:'center'});info.querySelector('select').focus({preventScroll:true});
}
function pickRestriction(id,index){
 const station=!free&&Annals.stationed(id,index);
 if(station)return {status:'驻守',reason:station};
 if(Annals.recruited(journal).includes(id))return {status:'已入队',reason:'本回尚未登场 · 可在自由挑战出战'};
 return {status:'未解锁',reason:Annals.hints[id]};
}
function refreshCamp(){
 $('#play-first').hidden=current()===0;
 const max=Annals.chapters.length;
 $('#progress').textContent=(free?'自由挑战':'故事模式')+'　'+journal.done.length+' / '+max;
 $('#freeplay').hidden=!Annals.canFree(journal);$('#freeplay').textContent=free?'返回故事模式':'自由挑战 · 已开放';
 $('#road').replaceChildren(...Annals.chapters.map((s,j)=>{
  const el=document.createElement('button'),i=s.stage;el.className='chapter';el.dataset.stage=i;
  el.disabled=!camp(i).length;el.style.setProperty('--art','url("../assets/'+s.scene+'.webp")');
  const state=el.disabled?'locked':free?'free':journal.done.includes(i-12)?'cleared':'current';
  const caption={locked:'未解锁',current:'当前战役',cleared:'已通关',free:'自由出战'}[state];
  const condition=el.disabled&&free?'故事模式通关本回后开放':el.disabled?'通关「'+Annals.chapters[j-1].name+'」开放':s.place;
  el.dataset.state=state;el.setAttribute('aria-label',[s.name,caption,condition,s.chief].join('，'));
  el.style.cssText+=';'+plate(s);
  el.innerHTML='<span class="chron-art" aria-hidden="true"></span><span class="chron-spine"><small>第'+numerals[j]+'回</small><b>'+s.name+'</b></span><span class="chapter-state">'+(el.disabled?icon('lock'):'')+caption+'</span><span class="chron-foot"><small>'+s.date+'</small><strong>对阵　'+s.chief+'</strong><span>'+(s.event==='convoy'?'西川援粮 · '+(journal.wei?'魏延已入队':'可招募魏延'):s.episode)+'</span></span>';
  el.title=s.place+' · '+condition;
  if(s.event==='convoy')el.setAttribute('aria-label',el.getAttribute('aria-label')+'，西川援粮');
  el.onclick=()=>select(i);return el;
 }));
 $('#road').hidden=mapView;$('#campaign-map').hidden=!mapView;
 $('#view-map').setAttribute('aria-pressed',mapView);$('#view-tales').setAttribute('aria-pressed',!mapView);
 if(mapView)CampaignMap.render($('#campaign-map'),Annals.chapters,mapChapter,$$('#road button'),j=>{mapChapter=j;refreshCamp();$('#campaign-map [data-pin="'+j+'"]').focus({preventScroll:true})});
 else $('#campaign-map').replaceChildren();
 $$('.record button').forEach((b,i)=>{const id=K.heroes[i].id;b.disabled=!camp(Annals.stageAt(current())).includes(id);
  const lock=pickRestriction(id,current());b.innerHTML=b.disabled?icon(lock.status==='未解锁'?'lock':'flag')+' '+lock.status+' · '+lock.reason:'选择出征 →';
  if(id==='wei'&&!journal.wei){b.disabled=false;b.textContent='查找西川援粮 →';}});
}
$('#roster').innerHTML=heading('武将图鉴','WARRIOR CODEX')+'<div class="grid">'+K.heroes.map(h=>'<article class="record"><small>'+(h.id==='wei'?'特殊武将':'五虎武将')+'　/　'+h.en+'</small><canvas data-stance="'+h.id+'" aria-label="'+h.name+'" width="510" height="405"></canvas><h2>'+h.name+' · '+h.alias+'</h2><small>'+h.role+'　·　'+K.gear[K.heroes.indexOf(h)].name+'</small><p>'+h.note+'</p><p>名技 '+h.signature+'　绝技 '+h.skill+'</p><button class="secondary">选择出征 →</button></article>').join('')+'</div>';
$$('.record button').forEach((b,i)=>b.onclick=()=>{if(K.heroes[i].id==='wei'&&!journal.wei){locateRelief();return;}chosen=i;select(Annals.stageAt(current()))});refreshCamp();
$('#guide').innerHTML=heading('操作指南','FIELD MANUAL')+'<div class="grid"><article class="panel"><small>01 / CONTROLS</small><h3>基础操作</h3><p>方向键或 WASD 八向移动。J / Z 攻击，K / X 跳跃。↓↑攻击、I、触屏「技」或手柄右肩键发动名技。L / C 或攻击加跳跃可突围，主线绝技耗 50 气，命中、受击及休整可回气。黄忠按住攻击再松开蓄力射击。骑行中先前进，随即按后方向加攻击，可回身打向马后。</p><p>同屏双人可在点将时选择「＋ 2P 加入」。1P 用 WASD 与 J/K/L/I，2P 用方向键与逗号/句号/斜杠/右 Shift，依次为攻击、跳跃、突围、名技。双人接一个标准手柄时由 2P 使用，接两个时分别控制 1P 和 2P。一方阵亡时，1P 按数字 1、2P 按数字 2，或按本方手柄 Start、点自己的「再上阵」，即可回到队友身边。横屏触控分为左右两组。触屏用摇杆移动，A 攻击，B 跳跃。标准手柄用方向键或摇杆，西键攻击，南键跳跃，北键绝技。</p><p>Esc / Start 暂停。每章开战与过关时保存章节起点，主线通关奖励与武将加入分别记入战纪。</p></article><article class="panel"><small>02 / TACTICS</small><h3>临阵要诀</h3><p>命中后连按攻击衔接三段。双击左右冲刺，冲刺或腾空时按攻击可变招。贴身移动并攻击可投掷普通兵。</p><p>红圈亮起时移出敌人所在纵深。破箱拾包子回血，击鼓取虎符增伤。近马按攻击上马，骑乘时 B 扬蹄，↓+B 下马。</p><p>清阵后向右行军。骑乘按后、前、攻击或「技」发真空斩。步战按↓加跳跃突进。满血骑马持专兵出阵。受击降至七成血落马，降至四分之一血失械。徒手走近自己的兵器可拾回，地上保留 30 秒。马超的骑突随马势增强。</p></article><article class="panel"><small>03 / TOUCH</small><h3>触控设置</h3><label>按键尺寸　<select id="size"><option value=".85">小</option><option value="1">标准</option><option value="1.15">大</option></select></label><label>按键离底距离 <input id="offset" type="range" min="4" max="55"></label><label><input type="checkbox" id="left"> 交换左右布局</label><label><input type="checkbox" id="buzz"> 命中振动（设备支持时）</label><p>横屏可扩大视野，切换应用自动暂停。</p></article></div>';
$('#guide').insertAdjacentHTML('beforeend','<p class="score-credit"><b>第一回 · 听雷　配乐</b><br>Music: <a href="https://www.silvermansound.com/free-music/imperial-china-cinematic" target="_blank" rel="noopener noreferrer">Imperial China Cinematic</a> by Shane Ivers - https://www.silvermansound.com<br><a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>　选段经剪辑、重排及混音。中文配音由 Qwen3-TTS 合成。<br>录音剪辑与混音　HaelDB、Iochi Glaucus、D4XX、StephenSaldanha（CC0）。马蹄声选自 congusbongus 整理的 <a href="https://opengameart.org/content/horse-gallop-on-different-surfaces" target="_blank" rel="noopener noreferrer">Horse gallop on different surfaces</a>，雷声选自 Gregor Quendel 的 <a href="https://opengameart.org/content/thunder-lightning-ambience-field-recording" target="_blank" rel="noopener noreferrer">Thunder / Lightning Ambience</a>（均为 CC BY 4.0）。</p>');
for(let k of ['size','offset','left','buzz']){let e=$('#'+k),check=e.type==='checkbox';if(check)e.checked=prefs[k];else e.value=k==='size'&&prefs[k]===.85?'.85':prefs[k];e.oninput=()=>{prefs[k]=check?e.checked:Number(e.value);settings()}}
const modal=$('#modal');
function dialog(type,html){if(!modal.open)origin=document.activeElement;kind=type;modal.innerHTML=html;if(!modal.open)modal.showModal();modal.querySelector('[autofocus]')?.focus({preventScroll:true});if(type==='pick')modal.scrollTop=0}
function close(){kind='';if(modal.open)modal.close();origin?.focus()}
function select(i){
 const allowed=camp(i);if(!allowed.length)return;chapter=i;let s=K.stages[i];
 if(!allowed.includes(K.heroes[chosen]?.id))chosen=K.heroes.findIndex(h=>h.id===allowed[0]);
 chosen2=partnerFor(chosen2,chosen,allowed);
 picking=1;const order=[0,2,1,3,5,4];
 const slots=order.map(j=>{const h=K.heroes[j],can=allowed.includes(h.id),lock=pickRestriction(h.id,Annals.index(i));
  const status=can?'可出征':lock.status,reason=can?h.role:lock.reason;
  return '<button class="pick" data-fighter="'+j+'" style="--x:'+j*20+'%" aria-label="'+[h.name,status,reason].join('，')+'" '+(can?'':'disabled')+'><span class="pick-top"><i>1P</i><span class="pick-state">'+(can?'':icon(lock.status==='未解锁'?'lock':'flag'))+status+'</span></span><span class="face"><span class="headshot" aria-hidden="true"></span></span><b>'+h.name+'</b><small>'+reason+'</small></button>';
 }).join('');
 const relief=s.event==='convoy'?'<label class="convoy mission"><input id="convoy" autofocus type="checkbox" '+(journal.wei?'':'checked')+'><span><b>西川援粮</b>　'+(journal.wei?'重温支线':'招募魏延')+'<small>在粮关击退截粮先锋，再到涪水击败张任。可取消此行。</small></span></label>':'';
 dialog('pick','<div class="versus"><button class="icon close" aria-label="关闭">×</button><div class="arc-top"><i>1P</i><strong>武将选择</strong><small>PLAYER SELECT</small></div><div class="briefing'+(i===Annals.first?' zhuo':'')+'" style="--plate:url(../assets/'+s.scene+'.webp)"><small>'+s.date+'　/　'+s.place+'　·　'+s.grade+'　·　对阵 '+s.chief+'</small><h2>'+s.name+'</h2><p>'+(i===Annals.first?Locale.t('intro')+' '+Locale.t('stand'):s.intro)+'</p></div>'+relief+'<div class="player-slots"><button id="choose-one">1P 点将</button><button id="choose-two">＋ 2P 加入</button><button id="leave-two" aria-label="退出双人模式" hidden>退出 2P</button></div><div class="fighters">'+slots+'</div><div class="versus-bottom"><div id="bio"></div>'+(!journal.wei&&!relief?'<button class="relief-link" id="find-relief" aria-label="魏延招募 · 查看西川援粮所在地">魏延招募<span> · 西川援粮</span> →</button>':'')+'<button id="go" class="primary" '+(relief?'':'autofocus')+'>出战 ▶</button></div></div>');
 function update(){
  const id=picking===2?chosen2:chosen,h=K.heroes[id];
  for(const b of $$('.pick')){
   const j=Number(b.dataset.fighter),one=j===chosen,two=j===chosen2;
   const occupied=picking===2?one:two,available=allowed.includes(K.heroes[j].id);
   b.disabled=!available||occupied;b.dataset.occupied=String(occupied);
   b.setAttribute('aria-pressed',one||two);b.dataset.players=two?'2':one?'1':'';
   b.querySelector('i').textContent=two?'2P':'1P';
   if(available){
    const status = occupied?(one?'1P':'2P')+' 已选':one||two?'已选':'可出征';
    b.querySelector('.pick-state').textContent=occupied?'已选':status;
    b.setAttribute('aria-label',K.heroes[j].name+'，'+status);
   }
  }
  $('.arc-top i').textContent=picking+'P';$('#choose-one').textContent='1P　'+K.heroes[chosen].name;$('#choose-one').setAttribute('aria-pressed',picking===1);
  $('#choose-two').disabled=allowed.length<2;$('#choose-two').textContent=chosen2===null?'＋ 2P 加入':'2P　'+K.heroes[chosen2].name;
  $('#choose-two').setAttribute('aria-pressed',picking===2);$('#leave-two').hidden=chosen2===null;
  $('#bio').innerHTML='<small><span>'+h.en+'　/　</span>'+h.alias+'　·　'+K.gear[id].name+'</small><strong>'+h.signature+'</strong><em>↓ ↑ 攻</em>';
 }
 if($('#find-relief'))$('#find-relief').onclick=locateRelief;
 $('#choose-one').onclick=()=>{picking=1;update()};
 $('#choose-two').onclick=()=>{if(chosen2===null){chosen2=partnerFor(chosen,chosen,allowed);if(chosen2===null)return;}picking=2;update()};
 $('#leave-two').onclick=()=>{chosen2=null;picking=1;update()};
 $$('.pick').forEach(b=>b.onclick=()=>{if(b.disabled)return;if(picking===2)chosen2=Number(b.dataset.fighter);else chosen=Number(b.dataset.fighter);update();Music.event('loot')});update();$('.close').onclick=close;
 if(i===27){
 const b=document.createElement('button');b.className='secondary';b.id='prelude';b.textContent=read('tongguan')?'重温潼关 · 马超独行':'马超前传 · 潼关独行';$('#go').before(b);b.onclick=()=>begin(5,29,0,29,{free});
 }
 $('#go').onclick=()=>begin(chosen,i,!free&&Annals.index(i)===journal.cleared?journal.score:0,i,{free,opening:true,secondHero:chosen2,convoy:!!$('#convoy')?.checked});
}
$('#start').onclick=()=>select(Annals.stageAt(current()));$('#freeplay').onclick=()=>{if(!Annals.canFree(journal))return;free=!free;refreshCamp();(mapView?$('#campaign-map .map-deploy'):$('#road button:enabled'))?.focus();};
$('#play-first').onclick=()=>select(Annals.first);
$('#watch-opening').onclick=()=>begin(0,Annals.first,0,Annals.first,{opening:true,screening:true});
$('#resume').onclick=()=>{if(validEntry(checkpoint)){const v=checkpoint;free=v.free;begin(v.hero,v.stage,v.score,v.stage,v);}};
$('#legacy-road').onclick=()=>cp&&begin(cp.hero,cp.stage,cp.score,validIndex(cp.from)&&cp.from<=cp.stage?cp.from:cp.stage,cp);
$('#legacy-save').onclick=()=>side&&begin(side.hero,side.stage,side.score,validIndex(side.from)&&side.from<=side.stage?side.from:side.stage,side);
function save(v){let road=game.stage>=3;if(road)cp=v;else side=v;if(!write(road?'journey':'save',v))toast('存储不可用，本次进度仅保留在内存')}
async function begin(hero,stage,score=0,from=stage,options={}){if(loading)return;
 const timeline=stage>=Annals.first;if(timeline&&!camp(stage,options.free===true).includes(K.heroes[hero]?.id))return;let t=++token;loading=true;Music.wake();dialog('loading',options.screening?'<small>斗武　/　三国</small><h2>序幕 · 听雷</h2>':'<small>DEPLOYING</small><h2>整军待发</h2><p>正在载入'+K.stages[stage].name+'…</p>');
 const legal=timeline?camp(stage,options.free===true):K.heroes.map(h=>h.id);
 const second=partnerFor(options.secondHero,hero,legal);
 try{
  await Promise.all([Paint.load(hero,stage,true,second),stage===Annals.first?Music.prepare():null]);
  if(token!==t)return;
  close();
  game=K.create(hero,stage,score,{...options,narrative:stage===Annals.first,secondHero:second,equipment:true});
  game.from=from;game.free=options.free===true;
  game.screening=options.screening===true;
  if(!game.screening){
   chosen=hero;chosen2=second;
   if(timeline)storeEntry({hero,stage,score,free:game.free,convoy:game.convoy,deaths:game.deaths,secondHero:game.p2?.hero??null});
   else save({hero,stage,score,from,secondHero:second});
  }
  document.body.classList.add('playing');paused=false;displayParty();
  $('#battle').hidden=false;clear();
  last=performance.now();acc=1000/120;Paint.draw(game);$('#pause').focus();
  if(document.hidden)pause();else if(game.opening)Music.sceneAudio(game);
 }
 catch(e){dialog('error','<h2>战场载入失败</h2><p>请检查游戏资源是否齐全。</p><button class="primary">重试</button><button class="secondary">返回大厅</button>');$('#modal .primary').onclick=()=>begin(hero,stage,score,from,options);$('#modal .secondary').onclick=home}
 finally{loading=false}}
function home(){
 const replay=game?.screening;
 close();Music.sleep();game=null;clear();$('#battle').hidden=true;syncOpening();
 document.body.classList.remove('playing','duo');show('lobby');
 $(replay?'#watch-opening':'#start').focus({preventScroll:true});
}
function unpause(){close();clear();last=performance.now();acc=1000/120;paused=false;replayControls();Music.wake()}
function rejoinButtons(){
 for(const slot of [1,2]){
  const fallen=slot===1?game?.p:game?.p2,ally=slot===1?game?.p2:game?.p;
  $('#rejoin'+slot).hidden=!(game?.state==='fight'&&game.p2&&fallen.hp===0&&ally.hp>0);
 }
}
function rejoin(slot){
 if(!game||kind||paused||!K.revive(game,slot))return false;
 if(slot===2){press2={};held2.clear();dx2=dy2=0;}else{press={};held.clear();dx=dy=0;}
 rejoinButtons();Music.event('return');Paint.draw(game);return true;
}
for(const slot of [1,2])$('#rejoin'+slot).onclick=()=>rejoin(slot);
let quietTimer;
function replayControls(){
 $('#battle').classList.remove('quiet');
 clearTimeout(quietTimer);
 if(game?.screening&&!paused)quietTimer=setTimeout(()=>$('#battle').classList.add('quiet'),2350);
}
for(const type of ['pointermove','pointerdown'])$('#screen').addEventListener(type,()=>{if(game?.screening)replayControls()});
function syncOpening(){
 const skip=$('#skip-opening'),opening=!!game?.opening;
 if(!opening&&!skip.hidden&&document.activeElement===skip)$('#pause').focus();
 skip.hidden=!opening;
 skip.textContent=game?.screening?Locale.t('backHome'):game?.opening?.kind==='ending'?'查看战报':game?.opening?.kind==='challenge'?'迎战':Locale.t('skip');
 $('#battle').classList.toggle('departing',opening);
 $('#battle').classList.toggle('screening',!!game?.screening);replayControls();
}
function skipOpening(){
 if(!game?.opening||kind||paused)return;
 if(game.screening){home();return;}
 K.skipOpening(game);
 if(game.state==='won')Music.event('win');else Music.silenceVoice();
 clear();syncOpening();Paint.draw(game);if(game.state!=='fight')finish();
}
$('#skip-opening').onclick=skipOpening;
function displayParty(){
 syncOpening();
 rejoinButtons();
 document.body.classList.toggle('duo',!!game?.p2);
 $('#fightHint').textContent=game?.p2?'1P　WASD / J K L I　　　2P　方向键 / , . / 右 Shift　　　Esc 暂停':'方向键 移动　 J 攻击　 K 跳跃　 I 名技　 L 突围　 /　 Esc 暂停';
}
async function addPartner(hero){
 if(!game||game.p2||loading||game.hero===hero)return;
 const g=game;loading=true;
 try{
  await Paint.load(g.hero,g.stage,g.p.equipment,hero);
  if(game!==g||!K.join(g,hero))return;
  chosen2=hero;displayParty();
  if(checkpoint&&g.stage>=Annals.first)storeEntry({...checkpoint,secondHero:hero});
  else if(g.stage<Annals.first)save({stage:g.stage,hero:g.hero,score:g.entry,from:g.from,secondHero:hero});
  unpause();
 }catch{toast('援军图集载入失败，可在暂停菜单重试');}
 finally{loading=false;}
}
function pause(){if(!game||paused||game.state!=='fight')return;paused=true;Music.sleep();clear();
 if(game.screening){
  dialog('pause','<small>斗武　/　三国</small><h2>序幕 · 听雷</h2><button class="primary" autofocus>'+Locale.t('watchMore')+'</button> <button class="secondary">'+Locale.t('backHome')+'</button>');
  $('#modal .primary').onclick=unpause;$('#modal .secondary').onclick=home;return;
 }
 dialog('pause','<small>CAMPAIGN / PAUSED</small><h2>暂歇整军</h2><p>'+K.stages[game.stage].name+' · '+K.heroes[game.hero].name+'　当前得分 '+game.score+'</p><p>退出后可从本章起点继续。</p><button class="primary" autofocus>继续战斗</button> <button class="secondary">返回大厅</button>');$('#modal .primary').onclick=unpause;$('#modal .secondary').onclick=home
 if(!game.p2){
  const ids=game.stage>=Annals.first?camp(game.stage,game.free):K.heroes.map(h=>h.id);
  const label=document.createElement('label'),list=document.createElement('select'),join=document.createElement('button');
  label.className='pause-join';label.textContent='2P 援军　';for(const id of ids){const i=K.heroes.findIndex(h=>h.id===id),taken=i===game.hero;const option=new Option(K.heroes[i].name+(taken?' · 1P 已选':''),i);option.disabled=taken;list.add(option);}
  list.value=String(K.heroes.findIndex(h=>h.id===(ids.find(id=>id!==game.p.id)||ids[0])));
  join.className='secondary';join.id='join-midway';join.textContent='加入战斗';join.disabled=ids.length<2;join.onclick=()=>addPartner(Number(list.value));
  label.append(list,join);modal.append(label);
 }
}
function finish(){clear();let {stage,hero,score,entry,from}=game,won=game.state==='won',road=stage>=3,end=(stage===2||stage===11)&&won,all=end&&from===(road?3:0);
 if(stage===29){
 const s=Annals.prelude;if(won){write('tongguan',true);storeEntry(null);}
 dialog('result','<small>马超前传 · '+s.date+'</small><h2>'+(won?'潼关回望':'争渡未捷')+'</h2><p>'+(won?s.after:s.intro)+'</p><p>'+s.note+' · 得分 '+game.score+'</p><button class="primary">'+(won?'返回葭萌':'原地续战')+'</button> <button class="secondary">返回大厅</button>');
 $('#modal .primary').onclick=()=>{if(won){home();select(27);}else{K.resume(game);unpause();}};$('#modal .secondary').onclick=home;return;
 }
 if(stage>=Annals.first){finishStory(won);return;}
 const partners={secondHero:game.p2?.hero??null};
 if(won)save(end?null:{hero,stage:stage+1,score,from,...partners});
 dialog('result','<small>CHAPTER 0'+K.stages[stage].number+' / '+(won?'VICTORY':'DEFEAT')+'</small><h2>'+(all?(road?'九关凯旋':'三章凯旋'):end?'终阵告捷':won?'破阵告捷':'出师未捷')+'</h2><p>'+K.stages[stage].name+' · '+K.heroes[hero].name+'</p><p>得分 '+score+'　击破 '+game.kills+'　最高连击 '+game.best+'</p><button class="primary" autofocus>'+(end?'重新征战':won?'进军'+K.stages[stage+1].name:'再战本章')+'</button> <button class="secondary">返回大厅</button>');
 $('#modal .primary').onclick=()=>end?begin(hero,road?3:0,0,road?3:0,partners):won?begin(hero,stage+1,score,from,partners):begin(hero,stage,entry,from,partners);$('#modal .secondary').onclick=home;
 if(!won){let b=document.createElement('button');b.className='secondary';b.textContent='原地续战';b.onclick=()=>{K.resume(game);unpause()};modal.append(b);}}
function finishStory(won){
 const {stage,hero,score,entry}=game,i=Annals.index(stage),s=K.stages[stage],h=K.heroes[hero],frontier=i===journal.cleared;
 let result='出师未捷',after='援军正在整队。原地再战可保留本阵的战果。',recruit='';
 if(won){
  const latest=Annals.profile(read('chronicle.v2')??read('chronicle.v1'));journal=Annals.profile({...journal,done:[...journal.done,...latest.done],legacy:Math.max(journal.legacy,latest.legacy),score:Math.max(latest.score,journal.score),wei:journal.wei||latest.wei});
  const before=Annals.recruited(journal);
  journal=Annals.settle(journal,i,score,h.id,game.convoyWon,game.free);if(!write('chronicle.v2',journal))toast('本次进度仅保留在内存');
  const next=Annals.recruited(journal);
  recruit=next.filter(id=>!before.includes(id)).map(id=>K.heroes.find(v=>v.id===id).name).join('、');
  result=i===Annals.chapters.length-1?'定军凯旋':'破阵告捷';after=i===0?(game.secretWon?Locale.t('retreat'):'')+Locale.t('after'):s.after;storeEntry(null);
 }
 if(won&&s.event==='convoy'){
  if(!game.convoyWon)after='张任退守雒城，大军越过涪水。';
  after+=game.convoyWon?' 魏延把粮册交到军前：「粮秣已齐，我与诸君一道西进！」':journal.wei?'':' 粮道尚待接应。可重返本回，接下西川援粮。';
 }
 const next=game.free?i:Math.min(journal.cleared,Annals.chapters.length-1),last=journal.cleared===Annals.chapters.length;
 const image='<div class="outcome-art duel-ending" aria-hidden="true" style="'+plate(s,game.secretWon)+'"></div>';
 const title='<small>'+s.date+'　／　'+s.place+'</small><h2>'+result+'</h2>';
 const source='<p>'+s.grade+' · '+s.note+'</p>';
 const honor=won?'<strong class="honor">论功行赏</strong><p>阵前击破　'+(game.secretWon?'程远志、张角':s.chief)+'</p>':'';
 const record='<p>'+h.name+'　得分 '+score+'　击破 '+game.kills+'　最高连击 '+game.best+'</p>'+(won&&frontier?'<p>首通奖励 +'+s.reward+'　·　征途累计 '+journal.score+'</p>':'')+(won&&recruit?'<p class="joined">加入阵营　'+recruit+'</p>':'')+(won?'<p>'+(last?'自由挑战已开放':('下一章　'+Annals.chapters[next].name))+'</p>':'');
 const action='<button class="primary" autofocus>'+(won?(last?'自由点将':i?'重新点将，进入下一章':'点将出征'):'重试本章')+'</button> <button class="secondary">返回大厅</button>';
 if(i===0){
  dialog('result','<div class="zhuo-report">'+title+image+source+'</div><div><p>'+after+'</p>'+honor+record+action+'</div>');
  modal.scrollTop=0;
 }else dialog('result',image+title+'<p>'+after+'</p>'+honor+source+record+action);
 $('#modal .secondary').onclick=home;
 if(won&&s.event==='convoy'&&!journal.wei){
  const retry=document.createElement('button');retry.className='secondary';retry.textContent='重返粮关 · 招募魏延';retry.onclick=()=>{home();select(s.stage)};modal.append(retry);
 }
 $('#modal .primary').onclick=()=>{if(!won){begin(hero,stage,entry,stage,{free:game.free,convoy:game.convoy,secondHero:game.p2?.hero??null});return;}
  let replay=game.free;home();free=last||replay;refreshCamp();select(Annals.stageAt(last?0:next));};
 if(!won){let b=document.createElement('button');b.className='secondary';b.textContent=game.reserves?'余命再起 ×'+game.reserves:'原地续战';b.onclick=()=>{K.resume(game);unpause();};(i?modal:modal.lastElementChild).append(b);}
}
function back(){if(loading)return;if(kind==='pause')unpause();else if(kind==='result'||kind==='error')home();else if(kind)close();else if(game)pause();else show('lobby')}
modal.oncancel=e=>{e.preventDefault();back()};$('#pause').onclick=pause;
const secondKeys={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Comma:'a',Period:'b',Slash:'s',ShiftRight:'sig',Numpad1:'a',Numpad2:'b',Numpad3:'s',Numpad0:'sig'};
const map={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',KeyI:'sig',KeyJ:'a',KeyZ:'a',KeyK:'b',KeyX:'b',KeyL:'s',KeyC:'s'};
let held=new Map(),press={},stick=$('#stick'),pid=null,dx=0,dy=0,last=performance.now(),acc=0;
const held2=new Map();let press2={},stick2,pid2=null,dx2=0,dy2=0;
const touch2=$('#touch').cloneNode(true);touch2.id='touch2';touch2.setAttribute('aria-label','2P 触控');
stick2=touch2.querySelector('#stick');stick2.id='stick2';stick2.setAttribute('aria-label','2P 八方向摇杆');
touch2.querySelector('#keys').id='keys2';
for(const button of touch2.querySelectorAll('[data-key]')){button.dataset.two=button.dataset.key;delete button.dataset.key;}
$('#touch').after(touch2);
function clear(){
 held.clear();held2.clear();press={};press2={};pid=pid2=null;dx=dy=dx2=dy2=0;
 for(const el of [stick,stick2])el.firstElementChild.style.transform='';
 $$('.held').forEach(b=>b.classList.remove('held'));
 if(game)for(const [p,ctrl] of [[game.p,game],[game.p2,game.controls2]]){
  if(!p)continue;ctrl.pending={};ctrl.prev={};ctrl.downAt=ctrl.upAt=ctrl.waveAt=ctrl.backAt=null;
  p.queue=p.sigQueue=p.returnQueued=p.turnUntil=0;p.rideForwardAt=null;
 }
}
function hold(id,k,two=false){(two?held2:held).set(id,k);(two?press2:press)[k+'Press']=true}
function focusStep(d){if(kind==="pick"){ const slots=$$(".pick:enabled"),pos=slots.findIndex(b=>Number(b.dataset.fighter)===(picking===2?chosen2:chosen));slots[(pos+d+slots.length)%slots.length].click();$("#go").focus();return }let nodes=[...(modal.open?modal:document).querySelectorAll('button,select,input')].filter(b=>b.offsetWidth&&!b.disabled);let i=nodes.indexOf(document.activeElement);nodes[(i+d+nodes.length)%nodes.length]?.focus()}
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(kind==='pick'&&['Enter','KeyJ','KeyZ'].includes(e.code)&&!e.target.matches('.close,input,.player-slots button,#find-relief')){e.preventDefault();if(!e.repeat)$('#go').click();return;}
 if(e.key==='Escape'){e.preventDefault();if(!e.repeat)back();return}
 if(kind==='pick'&&e.code==='Digit2'){e.preventDefault();$('#choose-two').click();return;}
 if(game?.opening&&!kind&&e.code==='Enter'){e.preventDefault();if(!e.repeat)skipOpening();return;}
 if(game&&!kind){if(game.p2&&['Digit1','Digit2'].includes(e.code)){
  e.preventDefault();if(!e.repeat)rejoin(Number(e.code.slice(-1)));return;
 }
 if(e.code==='Digit2'&&!game.p2){e.preventDefault();pause();return;}
 if(game.p2&&secondKeys[e.code]){e.preventDefault();if(!e.repeat)hold(e.code,secondKeys[e.code],true);return;}
 if(map[e.code]){e.preventDefault();if(!e.repeat)hold(e.code,map[e.code])}return;}
 if(e.target.matches('input,select'))return;
 if(e.code.startsWith('Arrow')){e.preventDefault();focusStep(['ArrowUp','ArrowLeft'].includes(e.code)?-1:1)}
 if(e.key==='Enter'&&e.target===document.body&&!kind&&page==='lobby'){e.preventDefault();select(Annals.stageAt(current()))}});
document.addEventListener('keyup',e=>{held.delete(e.code);held2.delete(e.code)});
function bindDeck(el,keys,two){
 function joy(e){
  if((two?pid2:pid)!==e.pointerId)return;
  const r=el.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,d=Math.hypot(x,y);
  const angle=Math.round(Math.atan2(y,x)*4/Math.PI)*Math.PI/4,X=d<7?0:Math.round(Math.cos(angle)),Y=d<7?0:Math.round(Math.sin(angle));
  if(two){dx2=X;dy2=Y;}else{dx=X;dy=Y;}
  const m=Math.min(1,r.width*.27/(d||1));el.firstElementChild.style.transform='translate('+x*m+'px,'+y*m+'px)';
 }
 el.onpointerdown=e=>{if((two?pid2:pid)!=null)return;e.preventDefault();if(two)pid2=e.pointerId;else pid=e.pointerId;el.setPointerCapture(e.pointerId);joy(e)};
 el.onpointermove=joy;el.onpointercancel=el.onpointerup=el.onlostpointercapture=e=>{
  if(e.pointerId!==(two?pid2:pid))return;if(two){pid2=null;dx2=dy2=0;}else{pid=null;dx=dy=0;}el.firstElementChild.style.transform='';
 };
 for(const b of keys){
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);hold(e.pointerId,two?b.dataset.two:b.dataset.key,two);b.classList.add('held')};
  b.onpointercancel=b.onpointerup=b.onlostpointercapture=e=>{(two?held2:held).delete(e.pointerId);b.classList.remove('held')};
 }
}
bindDeck(stick,$$('[data-key]'),false);bindDeck(stick2,$$('[data-two]'),true);
window.addEventListener('blur',()=>{clear();pause()});document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();clear();Music.sleep()}});
let pad={},pad2={},previousPads=new Map(),pairing=new Map(),pairGame=null;
function poll(){
 let devices=[];try{devices=Array.from(navigator.getGamepads?.()||[]).filter(g=>g&&g.mapping==='standard').slice(0,2)}catch{}
 pad={};pad2={};
 if(pairGame!==game){pairGame=game;pairing.clear();}
 if(game?.p2){
  for(const g of devices)if(!pairing.has(g.index)){
   const occupied=new Set(pairing.values());
   const slot=occupied.has(2)?1:occupied.has(1)||devices.length===1?2:1;
   pairing.set(g.index,slot);
  }
 }
 for(const [i,gp] of devices.entries()){
  const btn=n=>!!gp.buttons[n]?.pressed,axis=n=>Math.abs(gp.axes[n])>.45?Math.sign(gp.axes[n]):0;
  const state={x:btn(15)-btn(14)||axis(0),y:btn(13)-btn(12)||axis(1),a:btn(2),b:btn(0),s:btn(3),menu:btn(9),back:btn(1),sig:btn(5)};
  const prev=previousPads.get(gp.index)||{},two=game?.p2&&pairing.get(gp.index)===2;
  if(two)pad2=state;else if(!i||game?.p2)pad=state;
  if(game?.opening&&!kind&&state.b&&!prev.b){skipOpening();}
  else if(state.menu&&!prev.menu){
   if(kind==='pick'&&i===1)$('#choose-two').click();else if(game&&!loading&&!rejoin(two?2:1))back();
  }else if(kind||!game){
   const d=state.x||state.y;
   if(kind==='pick'&&devices.length===2&&((d&&d!==(prev.x||prev.y))||(state.b&&!prev.b))&&picking!==i+1)$(i?'#choose-two':'#choose-one').click();
   if(d&&d!==(prev.x||prev.y))focusStep(d);
   if(state.b&&!prev.b)(document.activeElement?.matches('button')?document.activeElement:$('#start')).click();
   if(state.back&&!prev.back)back();
  }
  if(state.sig&&!prev.sig&&game&&!kind)(two?press2:press).sigPress=true;
  previousPads.set(gp.index,state);
 }
 for(const index of previousPads.keys())if(!devices.some(g=>g.index===index)){previousPads.delete(index);pairing.delete(index);}
}
function input(two=false){
 const set=new Set((two?held2:held).values()),controller=two?pad2:pad;
 const u={x:(two?dx2:dx)||set.has('right')-set.has('left')||controller.x||0,y:(two?dy2:dy)||set.has('down')-set.has('up')||controller.y||0,...(two?press2:press)};
 if(two)press2={};else press={};
 for(const k of ['a','b','s'])u[k]=set.has(k)||controller[k];
 return u;
}
function loop(t){poll();let elapsed=Math.max(0,Math.min(100,t-last));last=t;
 if(game&&!kind&&!paused&&game.state==='fight'){
 const story=game.opening,clock=Music.filmTime(story);
 acc=clock==null?acc+elapsed:Math.max(0,(clock-story.t/60)*1000);
 let n=0;
 while(acc>=1000/60&&game.state==='fight'){K.tick(game,input(),game.p2?input(true):{});
 if(game.screening&&!game.opening){home();requestAnimationFrame(loop);return;}
 for(let e of new Set(game.events)){Music.event(e);if(e==='fallen'){rejoinButtons();if(game.p.story&&checkpoint)storeEntry({...checkpoint,deaths:game.deaths});}if(e==='hit'&&prefs.buzz)navigator.vibrate?.(12);}acc-=1000/60;n++;
 // A slow frame on a scene boundary must not spend the player's first turns.
 if(game.opening!==story){acc=0;break;}
 }
 if(n){if(!!game.opening===$('#skip-opening').hidden){syncOpening();clear();}Paint.draw(game);Music.sceneAudio(game);if(game.state==='fight'&&!game.opening)Music.play(K.stages[game.stage].biome)}if(game.state!=='fight')finish();}
 requestAnimationFrame(loop)}requestAnimationFrame(loop);
if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol)){
 // An update must never reload a running battle. The player applies it in the lobby.
 navigator.serviceWorker.register('./sw.js').then(reg=>{
  const update=$('#install-update');
  function offer(){
   if(!reg.waiting||!navigator.serviceWorker.controller)return;
   update.hidden=false;
   update.onclick=()=>{
    if(game||loading||kind)return;
    if(!reg.waiting){location.reload();return;}
    update.disabled=true;
    navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!game&&!kind&&!loading)location.reload();},{once:true});
    reg.waiting.postMessage('ACTIVATE_FROM_LOBBY');
   };
  }
  function follow(worker){worker?.addEventListener('statechange',offer);}
  offer();follow(reg.installing);
  reg.addEventListener('updatefound',()=>follow(reg.installing));
 }).catch(()=>{});
}
if(navigator.maxTouchPoints>0)document.body.classList.add("touchable");

if(new URLSearchParams(location.search).get('quest')==='weiyan')locateRelief();
else if(new URLSearchParams(location.search).has('select'))select(Annals.stageAt(current()));

(function fieldEdition(){
 const notes=document.createElement('details');
 notes.className='field-notes';
 const summary=document.createElement('summary');
 const body=document.createElement('div');
 notes.append(summary,body);
 document.querySelector('#guide').prepend(notes);
 const label=document.createElement('label');label.className='edition-language';
 label.append('语言 / Language ');
 const choose=document.createElement('select');
 for(const lang of Locale.languages)choose.add(new Option(Locale.text('name',lang),lang));
 choose.value=Locale.language;label.append(choose);notes.before(label);
 const translations={
 'zhuo-volunteers':['州郡募义兵，刘备随邹靖讨黄巾。','州郡募義兵，劉備隨鄒靖討黃巾。','Liu Bei led volunteers under Zou Jing against the Yellow Turbans.','劉備は義勇兵を率い、鄒靖に従って黄巾を討った。'],
 'cheng-duel':['程远志在第一回迎战关羽、张飞。','程遠志在第一回迎戰關羽、張飛。','Cheng Yuanzhi faces Guan Yu and Zhang Fei in the novel’s first chapter.','程遠志と関羽・張飛の交戦は小説の第一回に登場する。'],
 'village-escort':['乡民撤离与张角的雷法决战为本作创作。','鄉民撤離與張角的雷法決戰為本作創作。','The villagers’ flight and facing Zhang Jiao’s thunder are original encounters.','村人の避難と張角の雷術戦は本作独自の場面。']};
 function sync(){
  document.documentElement.lang=Locale.language;
  summary.textContent=Locale.t('notes')+' · 涿郡';
  body.replaceChildren();
  for(const id of Object.keys(translations)){
   const record=Culture.records.find(r=>r.id===id),p=document.createElement('p');
   p.textContent=Locale.t(record.layer)+' · '+translations[id][Locale.languages.indexOf(Locale.language)]+' ';
   if(record.source){const a=document.createElement('a');[a.textContent,a.href]=Culture.sources[record.source];a.target='_blank';a.rel='noopener noreferrer';p.append(a);}
   body.append(p);
  }
  for(const [el,key] of [[$('#watch-opening'),'watch'],[$('#play-first'),'first'],[document.querySelector('#start'),'start'],[document.querySelector('#resume'),'resume'],...Array.from(document.querySelectorAll('nav [data-page]'),e=>[e,e.dataset.page])]){
   const t=Array.from(el.childNodes).find(n=>n.nodeType===Node.TEXT_NODE&&n.textContent.trim());
   if(t)t.textContent=Locale.t(key);
  }
 }
 choose.onchange=()=>{Locale.set(choose.value);sync();};sync();
})();
