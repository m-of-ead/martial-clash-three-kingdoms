// Export the illustrated reel at exact game tick boundaries. The release and
// high resolution master share the same camera, timing, actors and plate cells.
// No video is shipped in the game. Needs Playwright, Chrome and ffmpeg.
// node tools/ink-film.cjs <output.mp4> [high-res-atlas.webp] [chapter.wav]
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {once}=require('node:events'),{spawn}=require('node:child_process');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const [out,master,sound]=process.argv.slice(2);
assert.ok(out&&out.endsWith('.mp4'),'Supply a local .mp4 path');
const width=master?1760:960;
const Director=require('../src/director');
const root=process.cwd(),ticks=Math.round(Director.titleLength*60);
const types={js:'text/javascript',css:'text/css',webp:'image/webp',html:'text/html',png:'image/png'};
const server=http.createServer((req,res)=>{
 const key=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
 if(!/^(index\.html|src\/[\w-]+\.(?:js|css)|assets\/[\w-]+\.(?:webp|png)|manifest.webmanifest)$/.test(key))return res.writeHead(404).end();
 const file=key==='assets/overture.webp'&&master?master:path.join(root,key);
 if(!fs.existsSync(file))return res.writeHead(404).end();
 res.setHeader('Content-Type',types[path.extname(file).slice(1)]||'application/json');
 fs.createReadStream(file).pipe(res);
});
async function render(){
 server.listen(0,'127.0.0.1');await once(server,'listening');
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});
 try{
  const p=await browser.newPage({viewport:{width,height:width/2},serviceWorkers:'block'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:'+server.address().port+'/');
  await p.evaluate(async w=>{
   document.body.classList.add('playing');
   document.querySelector('#battle').hidden=false;
   document.querySelector('#screen').style.width=w+'px';
   await Paint.load(0,Annals.first,true);
   const scene=K.create(0,Annals.first,0,{opening:true});
   const canvas=document.querySelector('#battle canvas');
   window.inkFrame=t=>{
    if(scene.opening?.t!==t)throw Error('Picture drift at '+t);
    Paint.draw(scene);
    if(canvas.width!==w||canvas.height!==w/2)throw Error('Canvas backing mismatch');
    K.tick(scene,{});
    return canvas.toDataURL('image/jpeg',.978).split(',')[1];
   };
  },width);
  const processVideo=spawn(process.env.FFMPEG||'ffmpeg',['-y','-v','error','-f','image2pipe',
    '-r','60','-c:v','mjpeg','-i','pipe:0','-i',sound||'assets/ch01-voice.m4a',
    '-t',String(ticks/60),'-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p',
    '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
    '-c:v','libx264','-crf','17','-preset','medium','-g','120','-c:a','aac','-b:a','224k','-ar','48000',
    '-metadata','title=斗武三国 · 听雷','-metadata','comment=Music: Imperial China Cinematic by Shane Ivers - https://www.silvermansound.com | https://www.silvermansound.com/free-music/imperial-china-cinematic | CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ | Excerpted, re-sequenced and mixed with original sound design and dialogue. | Steps: HaelDB. Fabric: Iochi Glaucus. Ground and grass: D4XX and StephenSaldanha, selected by congusbongus. CC0 source clips, collection CC BY 4.0. Edited and mixed. https://opengameart.org/content/horse-gallop-on-different-surfaces | Thunder / Lightning Ambience - Field Recording by Gregor Quendel, CC BY 4.0. Cut, filtered and mixed. https://opengameart.org/content/thunder-lightning-ambience-field-recording',
    '-af','afade=t=out:st='+(Director.titleLength-.50)+':d=0.38','-movflags','+faststart',out],
    {stdio:['pipe','ignore','inherit']});
  const exit=once(processVideo,'close');
  try{
   for(let frame=0;frame<ticks;frame++){
    const data=await p.evaluate(t=>window.inkFrame(t),frame);
    if(!processVideo.stdin.write(Buffer.from(data,'base64')))await once(processVideo.stdin,'drain');
    if(frame%180===0)console.log('draw',frame,ticks);
   }
  }finally{processVideo.stdin.end()}
  assert.equal((await exit)[0],0);
  assert.deepEqual(errors,[]);
  console.log('frames',ticks,'bytes',fs.statSync(out).size);
 }finally{await browser.close()}
}
render().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
