// Clock and teardown checks, independent of speaker hardware and timers.
// The packed mobile recording is the complementary real WebAudio test.
const test=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs');
const Director=require('../src/director');
const music=fs.readFileSync('src/audio.js','utf8')+'\nMusic';
const approx=(n,v)=>assert.ok(Math.abs(n-v)<1e-5,n+' != '+v);
function create(protocol='https:'){
 const starts=[],files=[],requests=[];
 let ctx;
 class Node{
  connect(to){this.output=to;return to}
  disconnect(){this.output=null}
  start(at,offset,span){starts.push({at,offset,span,node:this})}
  stop(t){this.stopAt=t??ctx.currentTime}
  constructor(){
   this.gain={value:0,setValueAtTime(){},linearRampToValueAtTime(){},setTargetAtTime(){}};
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
  async decodeAudioData(url){return {duration:url.endsWith('voice.m4a')?58.25:29.44}}
 }
 class Audio{
  constructor(url){this.url=url;this.paused=true;files.push(this)}
  load(){}
  pause(){this.paused=true}
  async play(){this.paused=false}
 }
 const m=vm.runInNewContext(music,{Director,K:{party:g=>g.party},location:{protocol},Audio,
  window:{AudioContext},fetch:async url=>{requests.push(url);return {ok:true,arrayBuffer:async()=>url}}});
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
 assert.equal(requests.length,2);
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
