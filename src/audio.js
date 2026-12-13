// Chapter one uses a continuous scored reel and two field passages.
// The classic campaigns keep their own pentatonic music and contact sounds.
const Music=(()=>{let ctx,bus,noise,on=true,beat=0,next=0;
function wake(){if(!on)return;try{if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();bus=ctx.createGain();bus.gain.value=.32;bus.connect(ctx.destination);noise=ctx.createBuffer(1,ctx.sampleRate*.22,ctx.sampleRate);let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;}ctx.resume().catch(()=>{});}catch{}}
function tone(f,end,d,v,type='sine',delay=0){if(!on||!ctx||ctx.state!=='running')return;let t=ctx.currentTime+delay,g=ctx.createGain(),o;
if(type==='noise'){o=ctx.createBufferSource();o.buffer=noise;}else{o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d);}
o.connect(g);g.connect(bus);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.start(t);o.stop(t+d+.01);o.onended=()=>{o.disconnect();g.disconnect()};}
function event(k){
 if(!ctx||!on)return;
 if(field&&k!=='win')return contact(k);
 if(k==='win'){
 if(lastScene?.kind==='ending'){
  // The seal answers the title instead of interrupting Liu Bei.
  silenceVoice();
  if(voiceBuffer){
   const cue=ctx.createBufferSource(),fader=ctx.createGain(),at=ctx.currentTime;
   cue.buffer=voiceBuffer;cue.connect(fader);fader.connect(bus);
   fader.gain.setValueAtTime(0,at);
   fader.gain.linearRampToValueAtTime(2.35,at+.04);
   fader.gain.setValueAtTime(2.35,at+1.43);
   fader.gain.linearRampToValueAtTime(0,at+2.08);
   cue.onended=()=>fader.disconnect();
   cue.start(at,Director.titleHit-.072,2.08);voices.push(cue);
  }else{
   strike('drum',.92,.52);strike('bronze',1,.61,.23);
  }
  return;
 }
 const melody=[[0,294],[.18,370],[.36,440],[.66,587],[1.13,494],[1.38,587]];
 for(const [at,f] of melody){tone(f*1.003,f,.48,.23,'triangle',at);tone(f*.5,f*.5,.55,.13,'sine',at);}
 for(const at of [0,.36,.66,1.38])tone(118,42,.46,.5,'sine',at);
 tone(885,572,1.2,.13,'sine',1.38);
 }else if(k==='thunder'){tone(85,27,.62,.57);tone(1,1,.22,.32,'noise');}
 else if(k==='challenge'){tone(108,52,.42,.52);tone(108,48,.55,.52,'sine',.32);}
 else if(k==='fallen')tone(245,78,.42,.36,'triangle');
 else if(k==='return'){tone(370,440,.18,.3,'triangle');tone(495,588,.3,.29,'triangle',.14);}
 else if(k==='hit'||k==='hurt'){tone(158,39,.18,.85);tone(1,1,.07,.38,'noise');tone(822,523,.07,.12,'triangle');}else if(k==='swing')tone(1,1,.14,.16,'noise');else tone(310,k==='win'?820:470,.18,.21);}
function play(stage){if(field||!ctx||!on||ctx.currentTime<next)return;next=ctx.currentTime+.235-stage*.012;
let n=[0,0,7,0,10,7,5,0,3,5,0,0,7,12,10,7][beat%16];if(beat%4===0||beat%8===7)tone(113,44,.28,.36);
if(beat%2||n){let f=[147,165,131][stage]*2**(n/12);tone(f*1.02,f,.36,.13,'triangle');tone(f*2,f*2,.1,.065);}beat++;}
// Cache the battlefield resonances once, then vary
// pitch, distance and accents independently of the frame rate.
let palette,space,field;
// Keep effects in the same space as the score. Avoid a pitched beep at
// every input. Accent only the first contact in a tight cluster.
let lastContact=-1,lastPeal=-1,footage,foleyTask;
const cuts=[0,.4,.87,1.12,1.37,1.62,1.87,2.46,2.78,5.04,7.56,9.98];
const feet=new WeakMap();
const place=x=>Math.max(-.8,Math.min(.8,((x??480)-(field.cam??0)-480)/612));
function movement(g){
 if(!footage||!g.p)return;
 for(const o of K.party(g)){
  if(!o.hp||!o.walk||o.z||!o.stride)continue;
  // One recorded gallop covers one loop of six horse poses. Footfalls
  // alternate on the two weight transfers, never on an idle clock.
  const beat=Math.floor(o.stride/(o.mount?138:46));
  if(feet.get(o)===beat)continue;
  feet.set(o,beat);
  const pan=place(o.x),v=.91+Math.random()*.16;
  if(o.mount){
   foley(beat%2,v,.74,pan);
   strike('drum',v*1.83,.23,pan);
  }else foley(2+beat%2,v,.42,pan);
 }
}
function foley(i,rate,gain,pan){
 if(footage)strike(footage,rate,gain,pan,i);
}
function contact(k){
 const now=ctx.currentTime,r=.93+.16*Math.random();
 const actor=field.p2?.attack?.t<=2?field.p2:field.p;
 const pan=actor?place(actor.x):0;
 if(k==='swing'||k==='jump'){
  const a=actor?.attack,strong=a?.heavy||a?.type==='wave';
  if(footage)foley(strong?6:7,r*(strong?1.42:1.21),strong?.44:.26,pan);
  strike('rush',r*(strong?.91:1.32),footage?.205:.42,pan);
 }
 if(k==='hit'||k==='hurt'){
  if(now-lastContact<.043)return;
  lastContact=now;
  const hard=field.freeze>4,bearing=place(field.fx?.at(-1)?.x??actor?.x??480);
  foley(k==='hurt'?2:4+(field.combo||0)%2,r*(hard?.84:1.06),hard?.96:.74,bearing);
  strike('knock',r*(k==='hurt'?.83:1),.72,bearing);
  strike('drum',r*(hard?.75:1.17),hard?.72:.42,bearing);
 }
 if(k==='loot'||k==='drop')strike('chime',r*(k==='drop'?.57:1),.43,pan);
 if(k==='thunder'){
  const ground=field.skyfallAt!=null&&field.skyfallAt===field.t;
  if(!ground&&now-lastPeal<.24)return;
  lastPeal=now;
  const arc=field.bolts?.find(b=>b.t===0);
  const side=arc?place(arc.x):pan;
  foley(ground?10:arc?.blue?9:8,r*(ground?.94:1.08),ground?1.39:1.06,side*.62);
  strike('peal',r,footage?.47:.79,side);
  strike('drum',.62,ground?.94:.62,-side);
 }
 if(k==='challenge'||k==='fallen'||k==='return'){
  strike('drum',r*.86,.68);
  strike('bronze',k==='fallen'?.55:k==='return'?1.5:1,.42,pan);
 }
}
function instruments(){
 const bank={};
 function sample(name,length,wave){
  const buffer=ctx.createBuffer(1,Math.ceil(24000*length),24000),data=buffer.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=wave(i/24000)*Math.min(1,(data.length-i)/500);
  bank[name]=buffer;
 }
 const sin=Math.sin,exp=Math.exp;
 let air=0;
 sample('drum',1.2,t=>{
  const a=461*t+9*(1-exp(-31*t));
  return Math.min(1,t*250)*(.56*sin(a)*exp(-4*t)+.26*sin(1.53*a)*exp(-8*t)+
   .17*sin(2.71*a)*exp(-16*t)+.19*(Math.random()-.5)*exp(-48*t));
 });
 sample('bronze',3,t=>{
  const a=920*t+.16*sin(26*t);
  return Math.min(1,t*34)*(.38*sin(a)*exp(-1.5*t)+.26*sin(1.503*a)*exp(-2*t)+
   .16*sin(2.39*a)*exp(-2.3*t)+.09*sin(4.14*a)*exp(-3.5*t)+.07*sin(6.6*a)*exp(-4*t));
 });
 sample('bow',1.55,t=>{
  const a=922.6*t+.14*sin(29*t);
  const grain=(Math.random()-.5)*.034+.08*sin(4.994*a)+.045*sin(7.012*a)+.03*sin(9.02*a);
  return Math.min(1,t*7)*exp(-1.57*t)*(.38*sin(a)+.29*sin(1.998*a)+.2*sin(3.004*a)+grain*exp(-t));
 });
 sample('wind',1.7,t=>{
  air=.92*air+.08*(Math.random()*2-1);
  return air*sin(1.848*t)**2;
 });
 let low=0,mid=0;
 function cloth(){
  const n=Math.random()*2-1;
  low+=.056*(n-low);mid+=.46*(n-mid);
  return mid-low;
 }
 sample('rush',.28,t=>cloth()*Math.pow(sin(11.22*t),2)*.86);
 sample('knock',.31,t=>Math.min(1,t*1600)*(
   .34*sin(t*1378)*exp(-25*t)+.26*sin(t*3249)*exp(-47*t)+cloth()*.96*exp(-33*t)));
 sample('peal',2.22,t=>{
  const crack=(exp(-57*t)+.47*exp(-63*Math.abs(t-.113)))*cloth();
  air+=.026*(mid-air);
  return Math.min(1,t*640)*(crack*.75+air*3.4*exp(-1.63*t)*(1+.42*sin(27*t)));
 });
 sample('chime',.85,t=>Math.min(1,t*540)*exp(-7*t)*(
   .29*sin(t*6120)+.24*sin(t*6177)+.21*sin(t*13673)+.2*cloth()*exp(-80*t)));
 return bank;
}
function strike(name,rate,level,pan=0,i){
 if(!ctx||ctx.state!=='running'||!on)return;
 if(!palette)palette=instruments();
 if(!space){space=ctx.createGain();space.connect(bus);}
 const src=ctx.createBufferSource(),amp=ctx.createGain();
 src.buffer=i==null?palette[name]:name;src.playbackRate.value=rate;amp.gain.value=level;
 src.connect(amp);
 if(pan&&ctx.createStereoPanner){
  const pos=ctx.createStereoPanner();pos.pan.value=pan;amp.connect(pos);pos.connect(space);
 }else amp.connect(space);
 if(i==null)src.start();
 else src.start(ctx.currentTime,cuts[i],cuts[i+1]-cuts[i]);
}
// Imperial China Cinematic (Shane Ivers, CC BY 4.0). The handoff
// continues the source at 157.40 s. Each call lasts two 4/4 bars at 100 bpm.
// The cut carries 160 ms of handles per side. Adjacent calls overlap 160 ms
// at unity sum, including at a non-contiguous join.
const barPair=4.8,handle=.08,bookmarks=new WeakMap();
let fieldBuffer,fieldTask,fieldElement,fieldMix,tail;
function clearTail(cross=false){
 if(!tail)return;
 for(const node of tail){
  if(cross)node.gain.setTargetAtTime(0,ctx.currentTime,.012);
  else node.disconnect();
 }
 tail=null;
}
function stopField(save=false,fall=false){
 if(!field)return;
 if(fieldMix){
  const {out,live}=fieldMix,now=ctx.currentTime;
  for(const part of live){
   if(save&&part.at<=now&&part.at+barPair>now)
    bookmarks.set(field,{index:part.index,skip:now-part.at});
   if(!save||fall){
    try{part.src.stop(now+(fall?.62:.18))}catch{}
   }else part.src.stop();
  }
  if(save&&!fall)out.disconnect();
  // On a change of scene leave a short tail, but never carry a phrase
  // into the next spoken line.
  else out.gain.setTargetAtTime(0,now,fall?.133:.035);
  if(fall)tail.push(out);
  fieldMix=null;
 }
 if(fieldElement){
  if(save)bookmarks.set(field,{file:fieldElement.currentTime});
  fieldElement.pause();
 }
 field=null;
}
function callAfter(i,z,changed){
 if(changed){
  if(z===6||z===3)return i===4?5:4;
  if(z===5)return 2;
 }
 // Under the bridge and at the storm, give the flute two full calls.
 // The return to the strings always starts on a downbeat.
 return i===5?(z===6?2:0):i+1;
}
// Bring back the camp voices, once, as the sky changes. Keep the score
// running underneath. Pause and continue can rejoin the same syllable.
function oath(mix,elapsed){
 if(!voiceBuffer||mix.heardOath||elapsed<0||elapsed>=3.10)return;
 const cue=ctx.createBufferSource(),vol=ctx.createGain(),now=ctx.currentTime;
 const span=3.20-elapsed;
 cue.buffer=voiceBuffer;cue.connect(vol);vol.connect(bus);
 vol.gain.setValueAtTime(0,now);
 vol.gain.linearRampToValueAtTime(2.32,now+Math.min(.063,span*.3));
 vol.gain.setValueAtTime(2.32,now+span-Math.min(.18,span*.45));
 vol.gain.linearRampToValueAtTime(0,now+span);
 cue.onended=()=>vol.disconnect();
 cue.start(now,Director.titleLength-.229+elapsed,span);
 voices.push(cue);mix.heardOath=true;
}
function skirmish(g,bridgeAt){
 if(ctx.state!=='running')return;
 const z=g.secretSeen?6:g.zone;
 const memory=g.oathAt==null?Infinity:(g.t-g.oathAt)/60;
 const storm=g.secretSeen&&g.enemies?.some(o=>o.storm);
 const level=memory<2.95&&voiceBuffer ? .44 : storm ? .78 : g.locked ? 1.54 : 1.17;
 if(field!==g){
  clearTail(true);stopField();field=g;
 }
 if(!g.opening)movement(g);
 if(!fieldBuffer){
  if(fieldElement&&fieldElement.paused){
   fieldElement.currentTime=bookmarks.get(g)?.file??1.56;
   fieldElement.play().catch(()=>{});
  }
  if(fieldElement)fieldElement.volume=level*.32;
  return;
 }
 const now=ctx.currentTime;
 if(!fieldMix){
  const out=ctx.createGain();out.connect(bus);out.gain.value=level;
  const start=bookmarks.get(g)||(z===0?{index:0,skip:1.4}:{index:z===5?2:z===3||z===6?4:0,skip:0});
  bookmarks.delete(g);
  fieldMix={out,level,live:new Set(),section:z,index:start.index,at:(bridgeAt??now)-start.skip,first:true};
 }
 const mix=fieldMix;
 if(memory<3.10)oath(mix,memory);
 if(mix.level!==level){
  mix.out.gain.setTargetAtTime(level,now,.13);mix.level=level;
 }
 if(mix.at>now+.36)return;
 // A stalled paint must not create a backlog of late notes.
 if(mix.at+barPair<=now){mix.at+=Math.floor((now-mix.at)/barPair)*barPair;}
 const index=mix.first?mix.index:callAfter(mix.index,z,mix.section!==z);
 const at=mix.at,end=at+barPair+handle;
 const start=Math.max(now,bridgeAt!=null?bridgeAt-.245:at-(mix.first?0:handle));
 const src=ctx.createBufferSource(),amp=ctx.createGain();
 const part={index,at,src};
 const offset=index<4?.16+index*barPair:19.68+(index-4)*barPair;
 amp.gain.setValueAtTime(0,start);
 const attack=bridgeAt!=null?.168:start<at?2*handle:.054;
 const crest=Math.min(end-handle,start+attack);
 amp.gain.linearRampToValueAtTime(1,crest);
 amp.gain.setValueAtTime(1,Math.max(end-2*handle,crest));
 amp.gain.linearRampToValueAtTime(0,end);
 src.buffer=fieldBuffer;src.connect(amp);amp.connect(mix.out);
 src.onended=()=>{amp.disconnect();mix.live.delete(part)};
 src.start(start,offset+(start-at),end-start);
 mix.live.add(part);
 mix.section=z;mix.index=index;mix.at+=barPair;mix.first=false;
}
let voiceBuffer,voiceTask,voices=[],voiceOrigin=0,element,lastScene,plan;
function fileTrack(){
 if(!fieldElement){
  fieldElement=new Audio('assets/zhuo-field.m4a');
  fieldElement.loop=true;fieldElement.preload='auto';fieldElement.load();
 }
}
async function decode(file){
 const r=await fetch('assets/'+file+'.m4a');
 if(!r.ok)throw Error('声音载入失败');
 return ctx.decodeAudioData(await r.arrayBuffer());
}
async function prepare(){
 if(!ctx||!on)return;
 if(location.protocol==='file:'){
  if(!element){element=new Audio('assets/ch01-voice.m4a');element.preload='auto';element.load();}
  fileTrack();return;
 }
 if(!palette)palette=instruments();
 if(!fieldBuffer&&!fieldTask)fieldTask=decode('zhuo-field')
  .then(b=>{fieldBuffer=b}).catch(fileTrack).finally(()=>fieldTask=null);
 if(!footage&&!foleyTask)foleyTask=decode('zhuo-foley')
  .then(b=>{footage=b}).catch(()=>{}).finally(()=>foleyTask=null);
 if(!voiceBuffer&&!voiceTask)voiceTask=decode('ch01-voice')
  .then(b=>{voiceBuffer=b}).finally(()=>voiceTask=null);
 // Never hold the first shot waiting for battle music.
 await voiceTask;
}
function silenceVoice(save=false,fall=false){
 clearTail();
 if(fall)tail=[];
 if(space){
  if(fall){
   space.gain.setTargetAtTime(0,ctx.currentTime,.24);
   tail.push(space);
  }
  else space.disconnect();
  space=null;
 }
 stopField(save&&!lastScene,fall);
 stopReel();
 if(element&&!element.paused)element.pause();
 lastScene=null;plan=null;
}
function sceneAudio(g){
 const scene=g?.opening;
 if(!scene||!on||!ctx){
  if(lastScene?.kind==='opening'&&field===g&&fieldMix){
   // The first bar of play already runs beneath the outgoing strings.
   stopReel();lastScene=null;plan=null;
  }
  if(lastScene||(field&&(field!==g||g.state!=='fight'||!g.directed||!on)))
   silenceVoice(!!g&&field===g&&g.state==='lost',g?.state==='lost');
  if(g?.directed&&on&&ctx&&g.state==='fight')skirmish(g);
  return;
 }
 if(lastScene!==scene){
  silenceVoice();lastScene=scene;
  plan=Director.audioPlan(scene.kind,K.party(g));
 }
 const elapsed=scene.t/60;
 const remain=plan.reduce((sum,p)=>sum+p[1],0)-elapsed;
 if(scene.kind==='opening'&&!g.screening&&fieldBuffer&&voices.length&&!field&&remain<.65)
  skirmish(g,voiceOrigin+Director.openingLength);
 if(remain<=.018)return;
 if(voiceBuffer&&!voices.length&&ctx.state==='running'){
  // Queue the two sections on one audio clock. The first 27.75 seconds
  // never restart at the party-specific line, even on a slow display.
  stopReel();
  const now=ctx.currentTime;
  voiceOrigin=now-elapsed;
  let at=0;
  for(const [start,span] of plan){
   const skip=Math.max(0,elapsed-at);
   if(skip<span){
    const src=ctx.createBufferSource(),gain=ctx.createGain();
    src.buffer=voiceBuffer;gain.gain.value=2.78;src.connect(gain);gain.connect(bus);
    src.onended=()=>gain.disconnect();
    src.start(now+Math.max(0,at-elapsed),start+skip,span-skip);
    voices.push(src);
   }
   at+=span;
  }
 }else if(element){
  // Direct file playback cannot fetch/decode a buffer on all platforms.
  let local=elapsed;
  for(const [start,span] of plan){
   if(local<span){
    const offset=start+local;
    if(element.paused||Math.abs(element.currentTime-offset)>.18){
     element.currentTime=offset;element.volume=.89;
     if(element.paused)element.play().catch(()=>{});
    }
    break;
   }
   local-=span;
  }
 }
}
function stopReel(){
 for(const src of voices){try{src.stop()}catch{}src.disconnect();}
 voices=[];voiceOrigin=0;
}
// Slow paints can skip a picture, never a syllable. A pause tears down
// this clock and the next start establishes a new origin at the saved tick.
function filmTime(scene){
 if(!scene||scene!==lastScene||!voices.length||ctx.state!=='running')return null;
 return ctx.currentTime-voiceOrigin;
}
return {wake,play,event,prepare,sceneAudio,filmTime,silenceVoice,set(v){on=v;if(bus)bus.gain.value=v?.32:0;if(!on)silenceVoice(true)},sleep(){silenceVoice(true);if(ctx)ctx.suspend().catch(()=>{})}}})();
