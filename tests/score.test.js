// Clock and teardown checks, independent of speaker hardware and timers.
// The packed mobile recording is the complementary real WebAudio test.
const test=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs');
const Director=require('../src/director');
const music=fs.readFileSync('src/audio.js','utf8')+'\nMusic';
const approx=(n,v)=>assert.ok(Math.abs(n-v)<1e-5,n+' != '+v);
function create(protocol='https:',noClips=false){
 const starts=[],files=[],requests=[];
 let ctx;
 class Node{
  connect(to){this.output=to;return to}
  disconnect(){this.output=null}
  start(at,offset,span){starts.push({at,offset,span,node:this})}
  stop(t){this.stopAt=t??ctx.currentTime}
  constructor(){
   this.gain={value:0,setValueAtTime(){},linearRampToValueAtTime(){},setTargetAtTime(v,t,d){this.decay=d}};
   this.playbackRate={};this.pan={};
  }
 }
 class AudioContext{
  constructor(){ctx=this;this.currentTime=1;this.destination={};this.sampleRate=48000}
  async resume(){this.state='running'}
  async suspend(){this.state='suspended'}
  createGain(){return new Node()}
  createBufferSource(){return new Node()}
  createStereoPanner(){return new Node()}
  createBuffer(_,n,hz){return {getChannelData:()=>new Float32Array(n),duration:n/hz}}
  async decodeAudioData(url){return {duration:url.endsWith('voice.m4a')?58.25:url.endsWith('foley.m4a')?9.98:29.44}}
 }
 class Audio{
  constructor(url){this.url=url;this.paused=true;files.push(this)}
  load(){}
  pause(){this.paused=true}
  async play(){this.paused=false}
 }
 const m=vm.runInNewContext(music,{Director,K:{party:g=>g.party},location:{protocol},Audio,
  window:{AudioContext},fetch:async url=>{requests.push(url);return {ok:!(noClips&&url.endsWith('foley.m4a')),arrayBuffer:async()=>url}}});
 m.wake();
 const game={directed:true,party:[{id:'guan'}],state:'fight',opening:Director.start(),zone:0,locked:true};
 return {m,game,files,ctx,requests,starts,update(s){
  ctx.currentTime=1+s;
  if(game.opening)game.opening.t=Math.round(s*60);
  m.sceneAudio(game);
 }};
}
test('a full voiced run enters the same bar without a gap, across both players',async()=>{
 const {m,game,requests,starts,update}=create();
 game.party.push({id:'zhang'});
 await Promise.all([m.prepare(),m.prepare()]);
 assert.equal(requests.length,3);
 update(0);update(9);update(26);update(28);update(32.2);
 assert.equal(starts.length,3);
 const [film,duet,bridge]=starts;
 approx(film.span,27.75);approx(film.at+film.span,duet.at);
 approx(duet.offset,48.25);
 approx(bridge.at,duet.at+duet.span-.245);
 approx(bridge.offset+.245,1.56);
 game.opening=null;update(32.76);
 assert.equal(starts.length,3);assert.equal(bridge.node.stopAt,undefined);
 update(36.03);
 const second=starts[3];
 approx(bridge.at+bridge.span-second.at,.16);
 approx(bridge.offset+bridge.span-second.offset,.16);
 assert.ok(starts.every(s=>s.offset>=0&&s.offset+s.span<=s.node.buffer.duration));
});
test('full screening returns to the saved lobby without scheduling a battle',async()=>{
 const {m,game,starts,update}=create();
 game.screening=true;await m.prepare();update(0);update(32.7);m.sleep();
 assert.equal(starts.length,1);
 assert.equal(starts[0].span,32.75);
 assert.ok(starts[0].node.stopAt);
});
test('cancel a queued music entry, seek a late order, suspend then resume at the same note',async()=>{
 const {m,game,starts,update,ctx}=create();
 game.party=[{id:'zhang'}];await m.prepare();
 update(0);update(32.21);m.sleep();m.wake();
 for(const item of starts)assert.ok(item.node.stopAt);
 update(32.24);approx(starts[3].offset,43.25+game.opening.t/60-27.75);
 approx(m.filmTime(game.opening),game.opening.t/60);
 update(32.38);m.silenceVoice();game.opening=null;update(32.4);
 const first=starts.at(-1);approx(first.offset,1.56);update(33.05);m.sleep();
 assert.equal(first.node.stopAt,ctx.currentTime);m.wake();update(33.86);
 approx(starts.at(-1).offset,1.56+.65);
 const n=starts.length;
 m.set(false);update(35);assert.equal(starts.length,n);
 m.set(true);update(36);assert.equal(starts.length,n+1);
});
test('combat stops on loss, returns in time and culminates in a single title reprise',async()=>{
 const {m,game,starts,update}=create();await m.prepare();
 game.opening=null;game.zone=5;update(0);update(.9);
 game.state='lost';update(1);assert.ok(starts[0].node.stopAt);
 game.state='fight';update(7);approx(starts[1].offset,10.76);
 game.secretSeen=true;update(10.6);approx(starts[2].offset,19.6);
 game.opening=Director.start('ending');update(0);
 approx(starts.at(-1).offset,32.75);
 game.opening=null;game.state='won';m.event('win');update(7);
 const last=starts.at(-1);approx(last.offset,Director.titleHit-.072);assert.ok(last.span<2.2);
 m.sleep();assert.ok(last.node.stopAt);
});
test('direct file playback seeks the party branch, then pauses both transports',async()=>{
 const {m,game,files,update,requests}=create('file:');
 game.party=[{id:'ma'}];await m.prepare();update(0);update(28);
 assert.equal(requests.length,0);assert.equal(files.length,2);
 const [speech,score]=files;approx(speech.currentTime,53.5);
 game.opening=null;update(32.75);
 assert.ok(speech.paused&&score.loop&&!score.paused);m.set(false);
 assert.ok(files.every(f=>f.paused));
});
test('foley follows weight transfer, changes with the lane and stops in the air',async()=>{
 const {m,game,starts,update}=create();await m.prepare();
 game.opening=null;game.cam=100;game.p=game.party[0];
 Object.assign(game.p,{x:200,hp:100,walk:5,mount:650,stride:2});
 const clips=()=>starts.filter(s=>s.node.buffer.duration===9.98);
 update(0);update(.1);
 assert.equal(clips().length,1);assert.ok(clips()[0].node.output.output.pan.value<0);
 game.p.x=880;game.p.stride=138;update(.4);
 assert.ok(clips()[1].node.output.output.pan.value>0);
 game.p.mount=0;game.p.z=30;game.p.stride=184;update(.55);
 game.p.z=0;game.p.walk=0;update(.6);
 assert.equal(clips().length,2);
 game.p.walk=2;update(.7);game.p.stride+=46;update(.96);
 assert.deepEqual(clips().map(c=>c.offset),[0,.4,.87,1.12]);
 m.event('swing');m.event('hit');m.event('hit');
 assert.deepEqual(clips().slice(-2).map(c=>c.offset),[2.46,1.37]);
 for(const c of clips())assert.ok(c.offset+c.span<=2.780001);
});
test('a failed optional clip bank never delays the story or silences combat',async()=>{
 const {m,game,starts,update}=create('https:',true);await m.prepare();
 update(0);approx(starts[0].span,32.75);game.opening=null;update(32.75);
 m.event('jump');m.event('hit');
 assert.ok(starts.find(s=>Math.abs(s.node.buffer.duration-.28)<=1/24000));
 assert.ok(starts.find(s=>s.node.buffer.duration===29.44));
 assert.ok(!starts.find(s=>s.node.buffer.duration===9.98));
});
test('loss leaves a tail, quick continue crossfades it and sleep clears it',async()=>{
 const {m,game,starts,update}=create();await m.prepare();
 game.opening=null;update(0);game.state='lost';update(1);
 const passage=starts[0].node.output.output;
 approx(passage.gain.decay,.133);approx(starts[0].node.stopAt,2.62);
 game.state='fight';update(1.05);
 approx(passage.gain.decay,.012);approx(starts[1].offset,2.56);
 game.state='lost';update(1.5);m.sleep();
 assert.equal(starts[1].node.output.output.output,null);
});
test('the hidden transformation recalls exactly the camp voices without rewinding the score',async()=>{
 const {m,game,starts,update}=create();await m.prepare();
 const calls=()=>starts.filter(s=>s.node.buffer.duration===58.25);
 game.opening=null;game.secretSeen=true;game.t=4412;update(0);
 assert.equal(calls().length,0);
 game.oathAt=game.t;update(.02);
 game.t+=36;update(.62);
 assert.equal(calls().length,1);
 const first=calls()[0];approx(first.offset,18.521);
 approx(first.offset+first.span,21.721);
 assert.equal(starts[0].node.stopAt,undefined);
 m.sleep();assert.ok(first.node.stopAt);m.wake();update(3.25);
 assert.equal(calls().length,2);approx(calls()[1].offset,first.offset+.6);
 approx(calls()[1].span,first.span-.6);
 game.t+=200;update(6.8);m.sleep();m.wake();update(9);
 assert.equal(calls().length,2);
});
test('a group of flashes rings once, and the final landing gets its own close peal',async()=>{
 const {m,game,starts,update}=create();await m.prepare();
 game.opening=null;game.t=28;update(0);
 m.event('thunder');m.event('thunder');game.t+=19;
 game.bolts=[{x:114,t:0,blue:true}];update(.31);m.event('thunder');
 game.t++;game.skyfallAt=game.t;game.bolts=[];update(.325);m.event('thunder');
 const calls=starts.filter(s=>s.node.buffer.duration===9.98);
 assert.deepEqual(calls.map(s=>s.offset),[2.78,5.04,7.56]);
 for(const {offset,span,node} of calls)assert.ok(offset+span<=node.buffer.duration);
});
