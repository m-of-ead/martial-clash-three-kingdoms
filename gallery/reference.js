// Text and portrait comparison use different scales. The body sheet retains the centimetre scale.
function written(person,compact=false){
 const r=person.writing
 if(!r)return ''
 const line=x=>'<p><b>'+esc(x.type)+'</b> '+outside(x.url,x.source)+'　'+esc(x.text)+'</p>'
 return '<section class="reading prose'+(compact?' narrow':'')+'">'+line(r)+(r.info?line(r.info):'')+'<p><b>对图</b> '+esc(r.check)+'</p></section>'
}
function costume(r){
 const item=r.costume
 return '<section class="costume prose"><p><b>衣饰 · '+esc(item.level)+'</b>　'+esc(item.seen)+' '+esc(item.change)+'</p><p class="caption">'+item.refs.map(k=>db.sources.find(x=>x.id===k)).filter(Boolean).map(x=>outside(x.url,x.name)).join('　')+'　<a href="#dress">馆藏对读</a></p></section>'
}
function portraitPanel(person){
 return '<section class="compare-faces"><div class="spread"><h3>面貌对读</h3><div class="row"><select class="outline" id="rival" aria-label="选择对照人物">'+positions(person.face.compare)+'</select><label><input type="checkbox" id="desaturate"> 隐去颜色</label></div></div><p class="caption">这里将颅顶到下颏放到相同大小，便于单看五官。身高请看上面的六向校尺图。小图和遮挡处以原典核对意见为准。</p><div class="facegrid" id="faces"></div></section>'
}
function plotFaces(person){
 const other=db.people.find(x=>x.id===$('rival').value)
 const pair=[person,other]
 $('faces').innerHTML=pair.map((r,i)=>'<article><div class="portraits">'+['front','left45','right'].map(k=>'<canvas width="240" height="240" id="face-'+i+k+'" aria-label="'+esc(r.name+label[k])+'"></canvas>').join('')+'</div><p><b>'+esc(r.name)+'</b>　'+esc(r.face.seen)+'</p><p class="caption">美术核对　'+esc(r.face.design)+'</p><p class="caption">'+esc(r.writing?.text)+'</p></article>').join('')
 pair.forEach((r,i)=>['front','left45','right'].forEach(k=>closeup($('face-'+i+k),r,k)))
 $('rival').onchange=()=>plotFaces(person)
 $('desaturate').onchange=()=>{$('faces').classList.toggle('grey',$('desaturate').checked)}
}
async function closeup(cv,r,k){
 const v=art(r,k)
 if(!v.full)return
 const im=await load(v.full),[x,y,w,h]=v.crop
 const H=(v.chin-v.top)||((v.bottom-v.top)*r.anchor.head/r.anchor.cm)
 const ref=document.createElement('canvas')
 ref.width=w;ref.height=h
 const cx=ref.getContext('2d',{willReadFrequently:true})
 cx.drawImage(im,x,y,w,h,0,0,w,h)
 // Estimate the face centre from the longest continuous silhouette at eye level.
 let middle=w/2
 try{
 let values=[]
 for(const rel of [.38,.44,.49,.53,.56,.60]){
 const row=cx.getImageData(0,Math.round(v.top+rel*H),w,1).data
 let from=0,max=0,centre=middle
 for(let j=0;j<=w;j++){
 if(j<w&&row[4*j+1]<211)continue
 if(j-from>max){centre=(from+j)/2;max=j-from}
 from=j+1
 }
 if(max>H*.33&&max<H*1.7)values.push(centre)
 }
 if(values.length)middle=values.sort((a,b)=>a-b)[Math.floor(values.length/2)]
 }catch{} // A file:// preview can restrict canvas readback.
 const sz=1.35*H,ctx=cv.getContext('2d')
 ctx.fillStyle='#f9edda';ctx.fillRect(0,0,240,240)
 ctx.drawImage(ref,Math.max(0,Math.min(w-sz,middle-sz/2)),Math.max(0,v.top-H*.135),sz,sz,0,0,240,240)
}
function dressPage(){
 $('count').textContent='按年代与身份校核'
 $('list').innerHTML='<div class="prose"><p class="note">看衣料先问是谁穿、何时穿。做活与逃难以素面、便于活动为主。出土的宫廷或贵族衣料只在相应场景取用。唐代与清代展品专作排查，未把单个云纹、菱格、花朵判为断代证据。</p><div class="samples">'+db.objects.map(x=>'<a href="'+esc(x.source)+'" target="_blank" rel="noreferrer"><img loading="lazy" src="'+media(x.thumb)+'" alt="'+esc(x.title)+'"><p>'+esc(x.title)+' ↗</p><small>'+esc(x.date)+' · '+esc(x.credit)+' · CC0</small></a>').join('')+'</div>'+['劳动与日常衣着','汉代实物与年代相邻的比较材料','后世图案排查'].map((heading,i)=>'<h3>'+heading+'</h3><div class="sources">'+db.sources.filter(x=>(x.id.startsWith('F')?0:['T6','T7'].includes(x.id)?2:1)===i).map(x=>'<article><small>'+esc(x.period)+'　·　'+esc(x.museum)+'</small><p>'+outside(x.url,x.name)+'</p><p>'+esc(x.seen)+'</p><p class="caption">使用边界　'+esc(x.limit)+'</p></article>').join('')+'</div>').join('')+'<h3>履和靴</h3><p>'+outside('https://k.sina.com.cn/article_3733965085_de8fc91d019018aoz.html','徐州汉俑图说')+'记录了履和不同靿高的靴。将领的软革平底靴、布束腿是本作选型。年代、地区与身份不同，不能据此断定每个人都穿同一种靴。</p></div>'
}


// Shared visual review calculations. Pixel landmarks are estimates, never an automatic approval.
function frameReading(art,anchor,frame,spec){
 const messages=[],unseen=[]
 const scale=anchor.cm/(art.bottom-art.top)
 const head=(art.chin-art.top)*scale
 const human=(anchor.cm-anchor.head)/157.5
 const result={head,ratio:anchor.cm/head,messages,unseen}
 if(!Number.isFinite(head)||head<=0||Math.abs(head-anchor.head)>spec.headTolerance)messages.push('头高偏离目标')
 if(!frame)return {...result,unseen:['待核正面骨架']}
 if(frame.level!==true)messages.push('需重画平视正面')
 if(frame.ears){
  result.width=(frame.ears[1]-frame.ears[0])*scale
  result.aspect=result.width/head
  const outside=(a,[low,high])=>a<low||a>high
  if(outside(result.aspect,spec.limits.widthOverHeight)||anchor.cm>=150&&outside(result.width,spec.limits.earSpan))messages.push('头宽与头高不协调')
 }else unseen.push('耳廓遮挡')
 for(const [key,name,ref,limit] of [['belt','腰带',105,'waistDrift'],['fingers','指尖',70,'tipDrift'],['knee','膝位',51,'kneeDrift']]){
  if(frame[key]==null){unseen.push(name+'遮挡');continue}
  let cm=(art.bottom-frame[key])*scale
  result[key]=cm
  if(Math.abs(cm-ref*human)>spec.limits[limit])messages.push(name+'与模型差距较大')
 }
 return result
}
function characterGate(marks,blockers,spec){
 const laws=spec.laws.map(l=>l.id)
 if(blockers.length||marks.some(v=>laws.some(k=>v?.[k]==='reject')))return '退回复核'
 if(marks.length!==6||marks.some(v=>laws.some(k=>v?.[k]!=='pass')))return '待逐项核对'
 return '本机三项已核'
}
if(typeof module==='object')module.exports={frameReading,characterGate}

;
// Single measured feather component. Body views are orthographic and never rescale this prop.
// Coordinates in centimetres relative to the middle of the crown fitting, +z towards the nose.
// The definition, source and measured historical *draft* traces live in data/plume-standard.json.
const Plumes=(()=>{
 const cache=new WeakMap()
 function distance(a,b){return Math.hypot(...a.map((x,k)=>x-b[k]))}
 function arc(points){return points.slice(1).reduce((n,p,i)=>n+distance(points[i],p),0)}
 function build(d){
  if(cache.has(d))return cache.get(d)
  const steps=800
  const raw=Array.from({length:steps+1},(_,j)=>{
   const t=j/steps,q=1-t,b=[q*q*q,3*t*q*q,3*t*t*q,t*t*t]
   return [0,1,2].map(i=>d.control.reduce((n,v,k)=>n+v[i]*b[k],0))
  })
  const f=d.length/arc(raw)
  let travelled=0
  const model=raw.map((p,i)=>{
   if(i)travelled+=distance(raw[i-1],p)*f
   const t=travelled/d.length
   // Broad vanes near the root narrow to a fine point along the physical length.
   const half=d.maxWidth/2*Math.sqrt(Math.min(1,t*7))*Math.max(0,1-t)**.68
   return {x:p[0]*f+d.root,y:p[1]*f,z:p[2]*f,s:travelled,half}
  })
  cache.set(d,model)
  return model
 }
 function project(d,deg){
  const a=deg*Math.PI/180,c=Math.cos(a),h=Math.sin(a)
  return [-1,1].map(side=>{
   const points=build(d).map(v=>({x:side*v.x*c+h*v.z,y:-v.y,depth:v.z*c-side*v.x*h,s:v.s,half:v.half}))
   const cm=arc(points.map(v=>[v.x,v.y]))
   const far=side*h>0.01
   return {side,points,cm,far}
  }).sort((a,b)=>Number(b.far)-Number(a.far))
 }
 function maxHeight(d){return Math.max(...build(d).map(v=>v.y+v.half))}
 function fitting(d,v,h){
  const cm=h/(v.bottom-v.top)
  return {x:(v.socket[0]-v.crop[2]/2)*cm,y:(v.bottom-v.socket[1])*cm}
 }
 // Draw the catalogue's removable coloured layer using lengths along the 3-D shaft for all
 // stripes, taper and individual barbs. No random seeds or independent per-view length edits.
 function draw(ctx,d,deg,x,y,diagram=false,mask=[]){
  ctx.save();ctx.translate(x,y)
  const projected=project(d,deg)
  for(const {points:ps,far} of projected){
   // In exact profile the two symmetric shafts coincide. The farther one is occluded.
   if(!diagram&&far&&Math.abs(deg)===90)continue
   const tucked=far&&Math.abs(deg)===45&&!diagram
   const pts=ps
   const n=pts.length
   if(n<2)continue
   const path=(points,color,width,fill=false)=>{
    ctx.beginPath()
    points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y))
    if(fill){ctx.closePath();ctx.fillStyle=color;ctx.fill()}
    else{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
   }
   const quill=v=>[v.x,v.y]
   const oblique=far&&Math.abs(deg)===45
   ctx.save()
   ctx.lineJoin='round';ctx.lineCap='round'
   if(tucked){
    // Use the observed upper contour of the cap and hair, not an arbitrary length cut.
    ctx.beginPath();ctx.moveTo(-60,-60);ctx.lineTo(60,-60)
    for(const [u,v] of mask.slice().reverse())ctx.lineTo(u,v)
    ctx.closePath();ctx.clip()
   }
   if(diagram&&oblique){
    ctx.setLineDash([.8,.8])
    path(pts.map(quill),'#955734',.48)
   }else{
    const sides=[-1,1]
    const edges=pts.map((v,i)=>{
     const p=pts[Math.max(0,i-1)],q=pts[Math.min(n-1,i+1)],dx=q.x-p.x,dy=q.y-p.y,l=Math.hypot(dx,dy)||1
     return sides.map(s=>{
      let r=s*v.half*(oblique ? .63 : 1)
      r*=1+.027*Math.sin(v.s*22+s)+.016*Math.sin(v.s*41)+.036*Math.cos(v.s*7)+.012*Math.cos(v.s*3)
      return [v.x-r*dy/l,v.y+r*dx/l]
     })
    })
    const outline=[...edges.map(e=>e[0]),...edges.map(e=>e[1]).reverse()]
    path(outline,'#804327',0,true)
    path(outline,'#482112',.08)
    // Narrow curved chevrons of russet and umber follow the shaft.
    for(let i=0;i<n;i++){
     const v=pts[i],t=v.s/d.length
     const stripe=(v.s/d.length*d.barCount+.06*Math.sin(1.4*v.s))%1
     for(const j of [0,1]){
      const k=Math.min(n-1,i+Math.round(3+v.half*6)),end=edges[k][j]
      const col=stripe<.33?(j?'#532b19':'#391c13'):stripe<.48?(j?'#c48a53':'#9e5c32'):stripe<.88?(j?'#a8582c':'#80351e'):(j?'#7b3720':'#5a2b17')
      const mid=pts[Math.floor((k+i)/2)]
      const barb=()=>{ctx.beginPath();ctx.moveTo(v.x,v.y);ctx.quadraticCurveTo(mid.x*.7+end[0]*.3,mid.y*.7+end[1]*.3,...end)}
      barb();ctx.strokeStyle=col;ctx.lineWidth=.27*(1-.33*t);ctx.stroke()
      if(i%2===j){
       barb();ctx.strokeStyle=i%3===0?'#28150688':'#f9ce8878';ctx.lineWidth=.048;ctx.stroke()
      }
     }
    }
    // Draw the finer highlights last, so adjacent pigment does not cover the pen work.
    for(let i=2;i<n-12;i+=2){
     const v=pts[i]
     for(const j of [0,1]){
      const k=Math.min(n-1,i+Math.round(3+v.half*(5.8+.64*Math.sin(i*.42))))
      const q=edges[k][j],mid=pts[Math.floor((k+i)/2)]
      ctx.beginPath();ctx.moveTo(v.x,v.y)
      ctx.quadraticCurveTo(mid.x*.68+q[0]*.32,mid.y*.68+q[1]*.32,...q)
      ctx.strokeStyle=(i/2+j)%3?'#43160780':'#ffdc978a'
      ctx.lineWidth=.084+.022*Math.sin(i*.72);ctx.stroke()
     }
    }
    path(pts.map(quill),'#482512',.19)
    path(pts.map(p=>[p.x-.035,p.y]),'#dab477',.064)
    if(!tucked){
     // Root clasp sits on the cap rim and does not add to the measured length.
     const v=pts[0],q=pts[8]
     ctx.translate(v.x,v.y);ctx.rotate(Math.atan2(q.y-v.y,q.x-v.x))
     path([[-.32,-.32],[.95,-.42],[.95,.42],[-.32,.32]],'#613920',0,true)
     path([[.73,-.38],[.73,.38]],'#cc9455',.18)
     path([[.04,-.3],[.04,.3]],'#dfb672',.13)
    }
   }
   ctx.restore()
   if(diagram){
    for(let k=0;k<=d.length;k+=10){
     const p=ps.find(p=>p.s>=k-1e-6)||ps.at(-1)
     ctx.fillStyle='#ffecb2';ctx.strokeStyle='#6e371d';ctx.lineWidth=.16
     ctx.beginPath();ctx.arc(p.x,p.y,k%50?.43:.76,0,2*Math.PI);ctx.fill();ctx.stroke()
    }
   }
  }
  ctx.restore()
  return projected.map(p=>p.cm)
 }
 return {build,project,arc,fitting,maxHeight,draw}
})()
if(typeof module==='object')module.exports=Plumes

;
// Presentation layer for the one calibrated pair. A portrait and an anatomical reference
// deliberately omit it. A drawn costume, its thumbnail and every costume export share it.
const hasPlumes=r=>r?.id===db.plume?.character
function placePlumes(ctx,r,v,k,mid,baseline,canvas,layout){
 if(!hasPlumes(r)||!v.socket||layout==='bare')return
 const d=db.plume,root=Plumes.fitting(d,v,r.anchor.cm)
 const z=r.anchor.cm/(v.bottom-v.top)
 const mask=(v.occlusion||[]).map(([x,y])=>[(x-v.socket[0])*z,(y-v.socket[1])*z])
 const cm=Plumes.draw(ctx,d,db.angles[k],mid+root.x,baseline-root.y,false,mask)
 if(canvas)canvas.dataset.plumes=JSON.stringify({id:d.version,angle:k,cm,shaft:d.length})
}
function hypothesis(r){
 if(hasPlumes(r))return '<a class="studyLink" href="'+linkTo(r,page)+'/plume">双翎尺寸图　2 × '+db.plume.length+' cm　↗</a>'
 return ''
}
function plumeCaption(k){
 const d=db.plume
 const values=Plumes.project(d,db.angles[k]).map(f=>f.cm.toFixed(1)).reverse()
 return '每根沿轴 '+d.length+' cm，'+label[k]+'投影'+(values[0]===values[1]?'约 '+values[0]+' cm':'近翎约 '+values[0]+' cm，远翎约 '+values[1]+' cm')+'。'
}
function diagram(canvas,k,compare){
 const d=db.plume,angle=db.angles[k]
 const s=14,w=116,h=110,origin=58,seat=28
 const c=canvas.getContext('2d');canvas.width=w*s;canvas.height=h*s;c.scale(s,s)
 const ink='#452d1f',accent='#98412f',muted='#6a6354',teal='#2b6861'
 const words=(v,x,y,size=2,align='left',color=ink,strong=false)=>{
  c.font=(strong?'600 ':'')+size+'px "PingFang SC","Microsoft YaHei",sans-serif'
  c.fillStyle=color;c.textAlign=align;c.fillText(v,x,y)
 }
 const line=(x,y,u,v,col,size=.09)=>{
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=size;c.stroke()
 }
 c.fillStyle='#fbf6e9';c.fillRect(0,0,w,h)
 words('吕布   /   双翎尺寸图',5,6,3,'left',ink,true)
 words(label[k]+'     ·     '+d.version,111,6,2.06,'right',muted)
 c.fillStyle='#fffaf0';c.fillRect(4,9,108,75)
 for(let i=-5;i<=5;i++)line(origin+10*i,9,origin+10*i,84,'#e8dfc9')
 for(let j=-1;j<=5;j++)line(4,seat+10*j,112,seat+10*j,j?'#e1d7c2':'#c4b694')
 c.save();c.translate(origin,seat)
 c.strokeStyle='#746045';c.lineWidth=.23;c.fillStyle='#e3cb9d'
 c.beginPath();c.roundRect(-4,-.68,8,1.68,.3);c.fill();c.stroke()
 c.restore()
 const cm=Plumes.draw(c,d,angle,origin,seat,true)
 const old=compare&&d.previous.find(i=>i.angle===k)
 if(old){
  const [x,y]=old.points[0],base=origin+(k==='front'?-d.root:0)
  c.beginPath();old.points.forEach(([u,v],i)=>{
   const a=base+(u-x)/old.pxPerCm,b=seat+(v-y)/old.pxPerCm
   if(i)c.lineTo(a,b);else c.moveTo(a,b)
  })
  c.setLineDash([.78,.61]);c.strokeStyle=teal;c.lineWidth=.45;c.stroke();c.setLineDash([])
  line(7,12.6,12,12.6,teal,.42);words('上版约 '+(Plumes.arc(old.points)/old.pxPerCm).toFixed(0)+' cm',14,13.2,1.95,'left',teal)
 }
 const multi=Math.abs(angle)===45
 const center=multi?origin+(angle<0?-22:22):origin+(angle===90?18:angle===-90?-18:0)
 const anch=multi?(angle<0?'right':'left'):'center'
 words('单根羽轴',center,46.6,2.3,anch,muted)
 words(d.length+' cm',center,53,5.7,anch,accent,true)
 words('沿轴每 10 cm 标一点',center,58.5,2.04,anch,muted)
 words(multi?'虚线含遮挡段':Math.abs(angle)===90?'两根在侧面重合':'左右两根等长',center,62,1.9,anch,muted)
 const last=cm.at(-1).toFixed(1)
 words('画面投影    '+(multi?'近 '+last+' cm    远 '+cm[0].toFixed(1)+' cm':last+' cm'),8,89,2.55,'left',ink,true)
 words('基准尺    cm',108,89,2.05,'right',muted)
 line(8,93,108,93,muted,.19)
 for(let j=0;j<=100;j++){
  line(8+j,93,8+j,93+(j%10===0?1.85:j%5===0?1.28:.67),muted,.102)
  if(j%10===0)words(j,8+j,97.4,1.96,'center',muted)
 }
 words('长度取材于万全《小宴》吕布的双翎。沿外露羽轴从冠侧量至尖端。',8,103,2.1,'left',ink)
 words('剧例据《北京日报》报道。弧度、色斑与量法均为本作设定，汉末实物未详。',8,106.8,1.93,'left',muted)
 canvas.dataset.angle=k
}
let plumeAngle='front'
function changePlume(k){
 plumeAngle=k
 const old=db.plume.previous.some(x=>x.angle===k)
 $('lbOld').disabled=!old
 $('lbOld').parentNode.hidden=!old
 $('plumeProj').textContent=plumeCaption(k)
 document.querySelectorAll('[data-plume-angle]').forEach(b=>{
  const active=b.dataset.plumeAngle===k
  b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))
 })
 diagram($('plumeDiagram'),k,old&&$('lbOld').checked)
}
function plumePage(k='front'){
 picIndex=-3
 const d=db.plume
 $('image').innerHTML=head('吕布 · 双翎尺寸图',d.version,true)+'<div class="pad plumeStudy"><div class="plumeGrid"><section>'+
 '<div class="switch">'+buttons(order.map(v=>[v,label[v]]),k,'data-plume-angle')+'</div>'+
 '<canvas id="plumeDiagram" aria-label="六向切换，圆点按每根羽轴的实际弧长间隔十厘米。"></canvas>'+
 '<div class="spread"><label><input type="checkbox" id="lbOld" checked> 叠看上版弧线</label><button id="keepPlume" class="outline">下载尺寸图</button></div></section>'+
 '<article><h3>两根，每根沿轴 '+d.length+' 厘米</h3><p>'+outside(d.reference.url,d.reference.title)+'　'+esc(d.reference.note)+'</p>'+
 '<p class="note" id="plumeProj"></p><p>'+esc(d.description)+'</p>'+
 '<p>青色虚线是上版正面和左侧的手工描线，按当时各自的人体画尺换算。只能比较同向图上的长短。新稿以同一个三维模型转向，六张图都从冠侧量至翎尖。</p>'+
 '<h3>本人记载、冠制和后世造型</h3>'+historyHtml('lu-bu')+'</article></div></div>'
 document.querySelectorAll('[data-plume-angle]').forEach(b=>b.onclick=()=>changePlume(b.dataset.plumeAngle))
 $('lbOld').onchange=()=>changePlume(plumeAngle)
 $('keepPlume').onclick=()=>download($('plumeDiagram').toDataURL(),'吕布-双翎-'+label[plumeAngle]+'-'+d.version+'.png')
 changePlume(k)
 if(!V.open)V.showModal()
 V.scrollTop=0
}

;
// Evidence viewers. Originals stay intact. Detail crops and context use logged pixel rectangles.
let studyKind='',studyPosition=0
function evidenceLink(r){
 if(r.views?.front?.withdrawn)return `<a class="sourceLink returned" href="${linkTo(r,page)}/crown">旧冠退回　·　看 5 张古图和 1 张剧照 ↗</a>`
 if(r.faction==='黄巾')return `<a class="sourceLink" href="${linkTo(r,page)}/headwear">看黄巾首领与头巾依据 ↗</a>`
 return ''
}
function metEntry(r){
 const href=(r?linkTo(r,'horses'):'#horses/horse-han')+'/met-44410'
 if(r)return `<a class="sourceLink" href="${href}">大都会 44410　·　查看陶骑俑 13 图 ↗</a>`
 return `<a class="metEntry" href="${href}"><span>文物对照　/　汉代</span><b>${esc(db.met.title)}</b><span>大都会艺术博物馆　·　44410</span>
 <div>${[0,9,10,11].map(i=>`<img alt="" src="${media(db.met.images[i].full)}">`).join('')}</div>
 <strong>查看 13 张馆藏照片　↗</strong></a>`
}
const evidenceNav=()=>`<div class="evidenceNav">
 <a href="#people/lu-bu/crown">束发冠图证</a>
 <a href="#people/lu-bu/plume">双翎尺寸</a>
 <a href="#people/deng-mao/headwear">黄巾史料</a>
 <a href="#horses/horse-han/met-44410">汉代骑俑</a></div>`
function evidenceSources(rows){
 return `<section class="sourceRows">${rows.map(([kind,title,url,body])=>`<article><div><small>${esc(kind)}</small>${outside(url,title)}</div><p>${esc(body)}</p></article>`).join('')}</section>`
}
function crownArticle(){
 const d=db.crown
 return `<div class="atlasStudy">
 <div class="studyKicker"><span>明清图像 × 5　/　京剧照片 × 1</span><b>${esc(d.status)}</b></div>
 <div class="printRow" id="prints">${d.images.map((x,i)=>`<button data-study="${i}" aria-pressed="false"><img src="${media(x.thumb)}" alt="${esc(x.subject)}冠发局部"><small>0${i+1}　${esc(x.title)}</small></button>`).join('')}</div>
 <div class="stageCredit">第六图为 ${outside(d.images[5].url,d.images[5].credit)}　·　${outside(d.images[5].licenseURL,d.images[5].license)}，缩略图和局部有裁切，原图未改。</div>
 <div class="studyScene">
 <figure class="evidenceCanvas"><canvas id="plateArea" aria-label="冠发局部"></canvas></figure>
 <article><div id="plateDetail" aria-live="polite"></div>
 <div id="plateSwitch" class="switch">${buttons([['detail','看冠部'],['context','看头顶全貌'],['full','全幅']],'context','data-plate')}</div>
 <div id="plateCredit" class="caption"></div></article>
 </div>
 <section class="keyTake"><h3>设计取舍</h3><p>${esc(d.decision)}</p><ol>${d.guard.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></section>
 <div class="studyKicker"><b>对照实物、文献和戏曲</b><span>按原始资料的适用范围分开看</span></div>
 ${evidenceSources(d.links)}${evidenceNav()}</div>`
}
async function showPlate(mode){
 const target=$('plateArea')
 if(!target)return
 const plate=db.crown.images[studyPosition],stamp=Symbol()
 target.stamp=stamp
 target.dataset.ready='0'
 target.dataset.id=plate.id
 target.dataset.mode=mode
 target.setAttribute('aria-label',plate.title+' · '+({detail:'冠发局部',context:'冠与翎',full:'原图全幅'})[mode])
 V.querySelectorAll('[data-plate]').forEach(el=>{
   const on=el.dataset.plate===mode
   el.setAttribute('aria-pressed',on);el.classList.toggle('active',on)
 })
 const box=mode==='full'?[0,0,...plate.dim]:plate[mode]
 const original=await load(plate.full)
 if(!target.isConnected||target.stamp!==stamp)return
 target.width=box[2];target.height=box[3]
 target.getContext('2d').drawImage(original,...box,0,0,box[2],box[3])
 target.dataset.ready='1'
}
function crownPanel(){
 const d=db.crown,x=d.images[studyPosition]
 $('plateDetail').innerHTML=`<small>${x.id}　·　${esc(x.subject)}</small><h3>${esc(x.title)}</h3><p>${esc(x.look)}</p><p class="bound">${esc(x.limit)}</p>`
 $('plateCredit').innerHTML=`<div>${outside(x.url,'图档与出处')}　${outside(media(x.full),'原图 '+x.dim.join(' × '))}</div>${esc(x.source)}　${x.licenseURL?outside(x.originalURL,x.credit)+' · '+outside(x.licenseURL,x.license)+' · 局部裁切':esc(x.credit)+' · 公版'}`
 showPlate($('plateArea').dataset.mode||'detail')
}
function metArticle(){
 const m=db.met
 return `<section class="atlasStudy"><div class="studyKicker"><span>大都会艺术博物馆　/　${esc(m.date)}</span><b>${esc(m.accession)}</b></div>
 <div class="studyScene metScene"><a id="photoLink" class="evidenceCanvas" target="_blank" rel="noopener"><img id="metPhoto" alt=""></a>
 <article><div id="photoDetail" aria-live="polite"></div><p class="bound">${esc(m.purpose)}</p>
 <p class="caption">马高 34.3、长 47.5 厘米。骑者高 33、宽 24.8 厘米。以上是馆方登记的陶俑尺寸。</p></article></div>
 <div class="museumGrid">${['人马合置','马体','骑者'].map(group=>`<section><h3>${group}</h3><div>${m.images.map((x,i)=>x.group===group?`<button data-study="${i}" aria-pressed="false"><img src="${media(x.full)}" alt="${esc(x.group)} · ${esc(x.title)}"><small>${esc(x.title)}</small></button>`:'').join('')}</div></section>`).join('')}</div>
 <p class="caption">${esc(m.credit)}。　${outside(m.source,'馆藏页')}　${outside(m.licenseURL,m.license)}　${outside('https://github.com/m-of-ead/martial-clash-three-kingdoms/blob/00ec939f1a122ad50d8b3874dd41bcfaaa276078/references/historical-reference/visual-atlas/met-44410.md','GitHub 图册')}</p>${evidenceNav()}</section>`
}
function metPanel(){
 const m=db.met,x=m.images[studyPosition],image=$('metPhoto')
 image.src=media(x.full)
 image.alt=m.title+' · '+x.group+' · '+x.title
 $('photoLink').href=image.src
 $('photoDetail').innerHTML=`<small>${studyPosition+1} / ${m.images.length}　·　${m.medium}　·　${x.id}</small><h3>${esc(x.group)}　·　${esc(x.title)}</h3><p>${esc(x.note)}</p><div>${outside(x.url,'馆方照片')}　${outside(media(x.full),'大图 '+x.dim.join(' × '))}</div>`
}
function yellowArticle(){
 const y=db.yellow
 return `<div class="atlasStudy"><div class="studyKicker"><span>中平元年　/　184</span><b>${esc(y.projection)}</b></div>
 <div class="yellowIntro"><img alt="邓茂覆发方案 · 待核" src="${media(db.people.find(x=>x.id==='deng-mao').portrait.thumb)}">
 <article><h3>黄巾是识别标志</h3><p>${esc(y.summary)}</p><p class="bound">${esc(y.unknown)}</p>
 <p>${esc(y.variant)}</p><a class="link" href="#people/deng-mao/front">查看邓茂覆发校样　↗</a></article></div>
 <div class="rolesGrid">${y.roles.map(([id,name,title],i)=>`<button data-study="${i}" aria-pressed="false"><b>${esc(name)}</b><small>${esc(title)}</small></button>`).join('')}</div>
 <div class="keyTake" id="yellowText" aria-live="polite"></div>
 <div class="studyKicker"><b>逐条对照</b><span>史传、后人辑引、制度和小说分列</span></div>
 ${evidenceSources(y.sources)}${evidenceNav()}</div>`
}
function yellowPanel(){
 const [id,name,title,note]=db.yellow.roles[studyPosition]
 $('yellowText').innerHTML=`<b>${esc(name)}　·　${esc(title)}</b><p>${esc(note)}</p><a class="link" href="#people/${id}">回到${esc(name)}名册　↗</a>`
}
function studyRows(){return studyKind==='headwear'?db.yellow.roles:studyKind==='crown'?db.crown.images:db.met.images}
function setStudy(i,change=true){
 const list=studyRows()
 studyPosition=(i+list.length)%list.length
 const item=list[studyPosition],id=studyKind==='headwear'?item[0]:item.id
 if(change)history.replaceState(null,'',linkTo(p,page)+'/'+studyKind+'/'+id)
 V.querySelectorAll('[data-study]').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.study===studyPosition)))
 if(studyKind==='crown')crownPanel()
 else if(studyKind==='headwear')yellowPanel()
 else metPanel()
}
function stepEvidence(by){setStudy(studyPosition+by)}
function showEvidence(kind,id){
 studyKind=kind;picIndex=-4
 const [title,subtitle,make]=kind==='crown'?[db.crown.title,'版画、实物与文献',crownArticle]:kind==='headwear'?[db.yellow.title,'史料与推定',yellowArticle]:[db.met.title,'大都会 · 44410',metArticle]
 $('image').innerHTML=head(title,subtitle,true)+make()
 const start=studyRows().findIndex(x=>String(x.id??x[0])===id)
 setStudy(Math.max(0,start),false)
 if(!V.open)V.showModal()
 V.scrollTop=0
}
document.addEventListener('click',event=>{
 const b=event.target.closest('#image [data-study],#image [data-plate]')
 if(!b||picIndex!==-4)return
 if('study'in b.dataset){
   setStudy(+b.dataset.study)
   if(studyKind==='met-44410'&&$('photoLink').getBoundingClientRect().top<V.getBoundingClientRect().top)V.scrollTop=0
   if(studyKind==='headwear')$('yellowText').scrollIntoView({block:'nearest'})
 }else showPlate(b.dataset.plate)
})
