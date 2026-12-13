// Verify all film bytes, seek over HTTPS and decode at the same size as the game.
// Run after tests/published-screening.cjs, passing the same evidence directory.
const {chromium}=require('playwright');
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const dir=process.argv[2];
const {base,zip}=JSON.parse(fs.readFileSync(dir+'/web-check.json'));
assert.equal(base,'https://m-of-ead.github.io/martial-clash-three-kingdoms/preview/ink-'+zip.slice(0,8)+'/');
assert.equal(zip,JSON.parse(fs.readFileSync('dist/inventory.json')).sha256);
const films=[['-phone','phone',16.85],['','overture',16.85],['-entry','opening',32.76],['-chapter','chapter',94.4]];

async function check(p,suffix,name,seek){
 const url=base.slice(0,-1)+suffix+'.mp4',file=name+'.mp4';
 const local=fs.readFileSync(dir+'/'+file);
 const hash=crypto.createHash('sha256').update(local).digest('hex');
 assert.equal(local.toString('ascii',4,8),'ftyp');
 assert.ok(local.indexOf('moov')>0&&local.indexOf('moov')<local.indexOf('mdat'));
 const result=await p.evaluate(async({url,seek})=>{
  const response=await fetch(url,{signal:AbortSignal.timeout(300000)});
  if(!response.ok||!response.headers.get('content-type')?.startsWith('video/mp4'))
   throw Error('Unexpected film response '+response.status);
  const data=await response.arrayBuffer();
  const sha256=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),
    n=>n.toString(16).padStart(2,'0')).join('');
  const video=document.createElement('video');
  video.muted=true;video.playsInline=true;video.preload='metadata';
  document.body.replaceChildren(video);
  function event(type,action){
   return new Promise((resolve,reject)=>{
    const z=setTimeout(()=>reject(Error('Timeout on '+url+' '+type)),70000);
    video.addEventListener(type,()=>{clearTimeout(z);resolve()},{once:true});
    video.onerror=()=>{clearTimeout(z);reject(Error(video.error?.message||'decode failed'))};
    action();
   });
  }
  try{
   await event('loadedmetadata',()=>{video.src=url});
   const {videoWidth:width,videoHeight:height,duration}=video;
   await event('seeked',()=>{video.currentTime=seek});
   await video.play();
   await event('timeupdate',()=>{});
   return {sha256,bytes:data.byteLength,width,height,duration,seek,passed:video.currentTime>seek};
  }finally{
   video.pause();video.removeAttribute('src');video.load();
  }
 },{url,seek});
 assert.equal(result.sha256,hash);assert.ok(result.passed);
 console.log(file,result.bytes,'bytes, seek',result.seek,'s, SHA-256 matched');
 return {file,url,...result};
}

(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
 try{
  const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  await p.goto(base+'ASSETS.txt',{waitUntil:'domcontentloaded',timeout:90000});
  const report=[];
  for(const film of films)report.push(await check(p,...film));
  fs.writeFileSync(dir+'/web-films.json',JSON.stringify(report,null,2)+'\n');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
