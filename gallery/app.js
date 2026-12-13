'use strict';
const db=window.ATLAS,$=s=>document.getElementById(s)
const label={front:'正面',back:'背面',left:'左侧',right:'右侧',left45:'左 45°',right45:'右 45°'}
const order=Object.keys(label),cols=Object.keys(db.angles)
const titles={people:'人物名册',scale:'人体校尺',dress:'衣冠考据',horses:'车马图鉴',arms:'兵器库',gaps:'缺图清单'}
const media=s=>'media/'+s, esc=x=>String(x??'').replace(/[&<>"']/g,t=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[t]))
const buttons=(a,sel,attr)=>a.map(x=>`<button ${attr}="${esc(x[0])}" class="${sel===x[0]?'active':''}" aria-pressed="${sel===x[0]}">${esc(x[1])}</button>`).join('')
const options=(a,sel)=>a.map(x=>`<option value="${esc(x[0])}" ${sel===x[0]?'selected':''}>${esc(x[1])}</option>`).join('')
const opts=[['all','全部图稿'],['missing','缺六向图'],['draft','有六向候选'],['issue','有校阅问题'],['ratio','头高待核'],['large','头高偏大'],['small','头高偏小'],['costume','衣饰待改'],['feature','面貌待核'],['blank','无旧图'],...order.map(k=>[k,'缺'+label[k]])]
const tabs=['原画','校样','模型'], D=$('detail'),V=$('viewer')
let page='',group='',subset=[],p,mode=1,slot='front',modelMix=false,review={},lastURL='',returnTarget
try{review=JSON.parse(localStorage.getItem('san-guo-review-v1'))||{}}catch{}
const key=(r,k)=>r.id+'/'+k
const check=(r,k)=>review[key(r,k)]||{}
const art=(r,k)=>({...r.views[k],...check(r,k).marks})
const available=(r,k)=>r.views[k]&&!check(r,k).reject
const nview=r=>order.filter(k=>available(r,k)).length
const fault=(r,k)=>check(r,k).reject||r.views[k]?.issue||''
const measured=(r,k)=>{let a=art(r,k);return (a.chin>a.top&&a.bottom>a.chin)?r.anchor.cm*(a.chin-a.top)/(a.bottom-a.top):null}
const deviation=(r,k)=>{let h=measured(r,k);return h!=null&&Math.abs(h-r.anchor.head)>1.5}
const issue=r=>order.some(k=>fault(r,k)||deviation(r,k))
function storeReview(){try{localStorage.setItem('san-guo-review-v1',JSON.stringify(review))}catch{alert('浏览器未允许本地存储，本次标记仅在本页有效。')}}
const outside=(url,name)=>`<a target="_blank" rel="noreferrer" href="${esc(url)}">${esc(name)} ↗</a>`
const empty=m=>`<div class="empty"><p>${m}</p><button class="outline" data-clear>清空筛选</button></div>`
function reset(){
 const people=page==='people'||page==='gaps'
 const all=people?db.people:db[page]||[]
 $('title').textContent=titles[page];document.title='斗武三国 · '+titles[page]
 $('query').value='';$('query').placeholder=people?'输入姓名或表字':page==='arms'?'查题名或人物':'查阵营或人物'
 $('export').hidden=page!=='gaps';document.querySelector('.search').hidden=page==='scale'||page==='dress'
 $('filter').innerHTML=options(people?(page==='gaps'?[['all','全部缺口'],['archive','仅看旧母版'],...opts.slice(1)]:opts):[['all','全部条目'],['blank','缺图'],['exists','已有图']])
 group='全部'
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+page))
 const groups=['全部',...new Set(all.map(x=>x.group))]
 $('groups').innerHTML=buttons(groups.map(x=>[x,x]),group,'data-group')+(people?'<small>原头像与校样分列　·　六格表示校样覆盖</small>':'')
 $('groups').hidden=page==='scale'||page==='dress'
 draw()
}
function draw(){
 if(page==='dress')return dressPage()
 if(page==='scale')return modelPage()
 const isP=['people','gaps'].includes(page),q=$('query').value.toLowerCase().trim(),f=$('filter').value
 const all=isP?db.people:db[page]
 subset=all.filter(x=>{
 if(group!=='全部'&&x.group!==group)return false
 if(q&&![x.name,x.alias,x.id,x.faction,x.card,x.subtitle,...(x.owners||[])].join(' ').toLowerCase().includes(q))return false
 if(f==='blank')return !x.images.length
 if(f==='exists')return !!x.images.length
 if(!isP)return true
 if(f==='issue')return issue(x)||x.costume.level==='重画'||x.face.priority
 if(f==='ratio')return order.some(k=>deviation(x,k))
 if(f==='large')return order.some(k=>measured(x,k)>x.anchor.head+1.5)
 if(f==='small')return order.some(k=>measured(x,k)&&measured(x,k)<x.anchor.head-1.5)
 if(f==='costume')return x.costume.level==='重画'
 if(f==='feature')return x.face.priority
 if(f==='missing')return nview(x)<6
 if(f==='draft')return nview(x)===6
 if(Object.hasOwn(label,f))return !available(x,f)
 if(f==='archive')return Object.keys(x.originals).length<6
 return true
 })
 $('count').textContent='共 '+subset.length+(isP?' 人':' 项')
 if(!subset.length){$('list').innerHTML=empty('没有符合当前条件的条目');return}
 if(page==='gaps')return report()
 $('list').innerHTML=`<div class="grid ${isP?'':'catalog'}">${subset.map(x=>{
 const pic=isP?x.cover:x.images[0]?.thumb
 const title=esc(x.name),n=isP?nview(x):0
 const missing=isP?6-n:0
 return `<button class="card" data-id="${x.id}" aria-label="查看${title}"><div class="cover">${pic?`<img loading="lazy" alt="${title}" src="${media(pic)}">`:isP&&x.views.front?`<canvas data-portrait="${x.id}" class="crop" width="360" height="350"></canvas><span class="badge">候选</span>`:`<div class="letter">${esc(x.name[0])}</div>`}</div><div class="footline"><strong>${title}</strong>${isP?`<small>${esc(x.alias)}</small><span class="flag ${missing?'':'ok'}">${missing?'缺 '+missing+' 向':'六向候选'}</span>`:`<span class="flag">${esc(x.images.length?x.group:'缺图')}</span>`}</div>${isP?`<div class="ticks">${order.map(k=>`<i class="${available(x,k)?'yes':'no'}" title="${label[k]}"></i>`).join('')}</div>`:`<small>${esc(x.subtitle)}</small>`}</button>`
 }).join('')}</div>`
 lazy.disconnect();document.querySelectorAll('[data-portrait]').forEach(el=>lazy.observe(el))
}
const cache=new Map()
function load(name){if(!cache.has(name))cache.set(name,new Promise((ok,no)=>{const img=new Image();img.onload=()=>ok(img);img.onerror=no;img.src=media(name)}));return cache.get(name)}
const lazy=new IntersectionObserver(entries=>entries.forEach(async e=>{
 if(!e.isIntersecting)return
 const el=e.target;lazy.unobserve(el)
 const r=db.people.find(x=>x.id===el.dataset.portrait),v=r.views.front,im=await load(v.full),c=el.getContext('2d')
 const [x,y,w,h]=v.crop,z=Math.min(w,h*.45,(v.bottom-v.top)*.51),top=Math.max(0,v.top-.14*(v.bottom-v.top))
 c.fillStyle='#f7eddb';c.fillRect(0,0,360,350);c.drawImage(im,x+(w-z)/2,y+top,z,z*350/360,0,0,360,350)
}),{rootMargin:'250px'})
function report(){
 const old=$('filter').value==='archive',entries=subset
 const missing=entries.reduce((n,x)=>n+6-(old?Object.keys(x.originals).length:nview(x)),0)
 $('list').innerHTML=`<div class="note"><b>${old?'旧母版':'外部六视图'}　${missing} 个角度缺图</b>　${old?'只统计独立全身立姿。':'候选稿与定稿分开统计。'}点击任一格看对照。红字表示缺图或需复核。衣饰和面貌单独核查。</div><div class="report"><table><thead><tr><th>人物</th>${order.map(k=>`<th>${label[k]}</th>`).join('')}<th>比例检查</th><th>衣饰</th><th>面貌</th></tr></thead><tbody>${entries.map(x=>`<tr><td><button data-id="${x.id}">${esc(x.name)}</button></td>${order.map(k=>{
 const ok=old?x.originals[k]:available(x,k),bad=!old&&(fault(x,k)||deviation(x,k))
 return `<td><a href="#gaps/${x.id}/${k}${old?'/old':''}" class="${!ok||bad?'warn':'ok'}">${!ok?'缺图':bad?'复核':old?'原画':'候选'}</a></td>`
 }).join('')}<td>${old?'旧稿':ratioStatus(x)}</td><td class="${x.costume.level==='重画'?'warn':''}">${x.costume.level}</td><td>${x.face.priority?'易混':'对读'}</td></tr>`).join('')}</tbody></table></div>`
}
function ratioStatus(x){
 const count=order.filter(k=>measured(x,k)).length
 return order.some(k=>deviation(x,k))?'偏差待核':count===6?'已量六向':count?'已量 '+count+' 向':'待标点'
}
const sourceLinks=`${outside('https://zh.wikisource.org/wiki/三國志/卷36#張飛','《三国志·张飞传》')}　${outside('https://zh.wikisource.org/wiki/三國演義/第001回','《三国演义》第一回')}`
function modelPage(){
 $('count').textContent='成人头高 22.5 cm'
 $('list').innerHTML=`<article class="folio prose"><img class="plate guide" src="${media(db.standard)}" alt="180 厘米标准人体六向正交投影"><div class="spread"><h3>同一把尺，看不同身高</h3><a class="outline" href="${media(db.standard)}" download="成人八头身六向模型.png">下载标准模型</a></div><p>成人以颅顶到下颏 22.5 cm 为美术目标，180 cm 等于八头身。发髻、头巾、冠缨和胡须不计。人物高矮靠躯干和四肢调整，肩宽由体型决定。童年形象单列，襁褓按平卧身长校样。</p><div class="row"><label>同尺比较　</label><select class="outline" id="pair1">${positions('guan')}</select><select class="outline" id="pair2">${positions('zhang')}</select></div><div class="stage" id="comparePair"></div>
 <h3>先核比例，再定衣装</h3><p>人物详情的六格可切换旧原画、外部校样和人体模型。点开每格，左边是按身高生成的模型，右边是整人等比校尺的画稿。以侧边程序尺和脚底零线为准。纸面残留的横线只能参考。</p><p>颅顶和下颏之间是头高。遮挡处需要估计。自动取景的角色要补人工标点，不能据此判定合格。暂把与目标相差超过 1.5 cm 的视图列入复核。记录只保存在本浏览器，可在缺图清单导出。</p>
 <h3>张飞的 168 cm 从哪里来</h3><p>旧游戏按脸心离地 136 像素，加半个头高约 9.69 像素，以每米 86.5 像素换算，取整得 168 cm。史传称张飞雄壮威猛，未注明身长。小说写八尺。新版校样暂用 182 cm，便于同刘备、关羽比较。</p><p>${sourceLinks}</p>
 <h3>靴与履</h3><p>${outside('https://k.sina.com.cn/article_3733965085_de8fc91d019018aoz.html','徐州汉俑资料')}可见高低不同的靴，也有麻履、革履。${outside('https://www.chinamuseum.org.cn/detail.html?contentId=1449&id=14','汉代车马俑展')}还记录了着靴步卒。六将用朴素软革鞋面、薄平底和布束腿做提案，不设包脚金属片。逐格看脚背、鞋跟和靴口。现有资料不足以还原每位将领的实物。</p></article>`
 $('pair1').onchange=$('pair2').onchange=drawPair;drawPair()
}
const positions=id=>options(db.people.map(x=>[x.id,x.name+' · '+x.anchor.cm+' cm']),id)
function drawPair(){
 const r=[$('pair1').value,$('pair2').value].map(id=>db.people.find(x=>x.id===id))
 $('comparePair').innerHTML=r.map((x,i)=>`<div style="max-width:48%"><canvas class="plate" id="pairCanvas${i}" ></canvas><a class="link" href="#people/${x.id}">${esc(x.name)} · ${x.anchor.cm} cm</a></div>`).join('')
 r.forEach((x,i)=>paint($('pairCanvas'+i),x,'front','both',1))
}


async function paint(cv,r,k,layout,m){
 const pair=layout==='both',unit=layout==='tile'?3:5,baby=r.anchor.cm<100
 const h=m===0?r.anchor.old:r.anchor.cm,H=r.anchor.head,entry=m===0?r.originals[k]:art(r,k)
 const showArt=m!==2&&entry?.full,showModel=pair||!showArt||layout==='mix'
 const stamp=Symbol();cv.stamp=stamp
 const [man,im]=await Promise.all([showModel?load(r.model):null,showArt?load(entry.full):null])
 if(cv.stamp!==stamp)return
 const W=pair?195:110,B=215
 cv.width=W*unit;cv.height=225*unit
 const c=cv.getContext('2d');c.scale(unit,unit)
 c.fillStyle='#faf6eb';c.fillRect(0,0,W,225)
 const line=(x,y,x2,y2,color,width=.25)=>{c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 function word(text,x,y,color,size=4.2,align='right'){
 c.fillStyle=color;c.font=size+'px Arial,"PingFang SC",sans-serif';c.textAlign=align;c.fillText(text,x,y)
 }
 const x1=64,x2=pair?148:x1
 for(let a=0;a<=210;a++){
 let y=B-a
 if(a%10===0){line(18,y,W,y,'#d8d0be');if(a%20===0)word(a,10.5,y+1.4,'#655f55',layout==='tile'?5.7:4.3)}
 line(17,y,a%10===0?11.5:a%5===0?13:15,y,'#625f55',.35)
 }
 line(17,B-210,17,B,'#48423b',.42);word('cm',11,6,'#655f55',4.3)
 if(man){
 const sw=man.width/6
 c.globalAlpha=layout==='mix'?.64:1
 c.drawImage(man,cols.indexOf(k)*sw,0,sw,man.height,x1-39,B-212,78,219)
 c.globalAlpha=1
 }
 if(im){
 const [x,y,w,t]=entry.crop,z=h/(entry.bottom-entry.top)
 c.save();c.beginPath();c.rect(pair?104:18,0,pair?91:92,B+1);c.clip()
 c.globalCompositeOperation='multiply'
 if(layout==='mix')c.globalAlpha=.62
 c.drawImage(im,x,y,w,t,x2-w*z/2,B-z*entry.bottom,w*z,t*z);c.restore()
 if(entry.chin){let y=B-h+(entry.chin-entry.top)*z;line(x2-13,y,x2+13,y,'#176557',.75)}
 }
 for(const a of [h,0,h-H]){
 const y=B-a
 c.setLineDash(a===h-H?[1.5,1.25]:[])
 line(17,y,W,y,a===h-H?'#99652eb0':'#a3322db0',.48)
 c.setLineDash([])
 }
 c.fillStyle='#faf6eb';c.fillRect(0,B-h-3.6,16,7.4)
 word(h,14.5,B-h+1.9,'#922b22',5.7)
 if(pair){word('人体模型',x1,222,'#655748',4.6,'center');word(showArt?tabs[m]:'缺少立姿',x2,222,'#655748',4.6,'center')}
 if(!showArt&&m!==2&&!pair){c.fillStyle='#fcf9edbd';c.fillRect(18,0,W-18,215);word('缺图',64,119,'#9c3928',8,'center')}
}
function head(text,extra='',viewer=false){
 return `<div class="head spread"><div class="row"><h2>${esc(text)}</h2><small>${esc(extra)}</small></div><div class="row"><button class="outline" data-move="-1">‹ 上一${viewer?'张':'位'}</button><button class="outline" data-move="1">下一${viewer?'张':'位'} ›</button><button class="close" data-close aria-label="关闭">×</button></div></div>`
}
function sample(x,i){
 return `<button data-pic="${i}"><img src="${media(x.thumb)}" alt="${esc(x.caption)}" loading="lazy"><small>${esc(x.caption)}${x.shared?' · 合绘':''}</small></button>`
}
function openPerson(r){
 p=r;let a=p.anchor
 const bio=`<h3>人物与衣装</h3><div class="prose"><p>${esc(p.bio)}</p><p>${esc(p.note)} ${esc(a.detail)}。</p>${p.id==='zhang'?`<p>168 cm 是旧游戏像素换算。史传未记身高，小说写八尺。新版暂定 182 cm。${sourceLinks}</p>`:''}</div>`
 const links=db.arms.filter(x=>x.owners?.includes(p.name))
 $('inner').innerHTML=head(p.name,[p.alias,p.faction].filter(Boolean).join(' · '))+`<div class="pad">
 <div class="metrics"><span><b>${a.cm}</b> cm　${a.cm<100?'身长':'校样身高'}</span><span>目标头高 <b>${a.head.toFixed(1)}</b> cm</span><span><b>${(a.cm/a.head).toFixed(2)}</b> 头身</span><span class="muted">${a.source==='美术暂定'?'美术暂定，未见旧身高':esc(a.source)+' '+a.old+' cm'}${a.old!==a.cm?' · 新值为提案':''}</span></div>
 ${written(p)}
 <div class="spread"><div class="switch">${buttons([['1','六向校样'],['2','人体模型'],['0','旧原画']],String(mode),'data-mode')}</div><small id="coverage"></small></div>
 <div class="angles" id="angles"></div>
 <div class="caption">按鼻尖朝向标左右。红线为颅顶和地面，虚线为目标下颏，深绿短线为下颏估计。点选任一视角，与模型同尺比较。</div>
 <div class="note" id="reason"></div> ${costume(p)}
 <div class="row"><button class="outline" id="facelink">面貌对读</button><button class="outline" id="strip">下载六向校尺图</button><button class="outline" id="template">下载该人物模型</button><a class="link" href="#scale">校尺依据</a></div>
 ${portraitPanel(p)}${bio}${links.length?`<div class="row">兵器库　${links.map(x=>`<a class="link" href="#arms/${x.id}">${esc(x.name)}</a>`).join('')}</div>`:''}
 <h3>旧稿对读　<small>${p.images.length} 幅</small></h3>${p.images.length?`<div class="samples">${p.images.map(sample).join('')}</div>`:'<small>未找到可归入此人的旧图。</small>'}</div>`
 fillAngles();plotFaces(r)
}
function fillAngles(){
 $('coverage').textContent=mode===2?'正交投影 · 六个独立方向':mode===0?'旧立姿 '+Object.keys(p.originals).length+' / 6':'候选 '+nview(p)+' / 6　·　'+ratioStatus(p)
 $('angles').innerHTML=order.map(k=>{
 let missing=mode===0?!p.originals[k]:mode===1&&!available(p,k)
 const mark=mode===1&&(deviation(p,k)||fault(p,k)),h=measured(p,k)
 return `<button data-angle="${k}"><canvas width="330" height="675" id="cv-${k}"></canvas><b>${label[k]}</b><small class="${missing||mark?'warn':''}">${missing?'缺图':mode===2?'标准模型':mode===0?'旧图':fault(p,k)?'需复核':h?'头高约 '+h.toFixed(1)+' cm':'待量头高'}</small></button>`
 }).join('')
 const missing=order.filter(k=>mode===0?!p.originals[k]:mode===1&&!available(p,k))
 $('reason').innerHTML=esc((missing.length?'缺'+missing.map(k=>label[k]).join('、')+'。 ':'')+(mode===0?'原画按原有校尺显示，头像、骑姿和动作帧单独收录。':mode===2?'此人六向模型以同一具人体正交投影。发髻、冠缨和胡须在量头时排除。':'候选图尚未定稿。'+(p.views.front?.auto?'已按站姿轮廓取景，需核实冠下颅顶和下颏。':'遮挡处为目测估计。按侧尺读数，画中原有横线仅供参考。')+order.filter(k=>fault(p,k)).map(k=>' '+label[k]+' · '+fault(p,k)).join('')))
 order.forEach(k=>paint($('cv-'+k),p,k,'tile',mode))
}
function openCatalog(r){
 p=r
 const horse=page==='horses'
 $('inner').innerHTML=head(p.name,p.group)+`<div class="pad"><div class="split"><div class="sample">${p.images.length?`<button data-pic="0" style="width:100%"><img src="${media(p.images[0].thumb)}" alt="${esc(p.name)}"></button><small>${esc(p.images[0].caption)}</small>`:'<div class="empty">尚无独立图稿</div>'}</div><article class="prose"><h3>${esc(p.subtitle)}</h3><p>${esc(p.evidence)}</p><p>${esc(p.design)}</p><div class="note">${esc(p.limits)}</div>${horse?p.sources.map(z=>`<p>${outside(z.url,z.title)}</p>`).join(''):(p.owners||[]).map(name=>db.people.find(x=>x.name===name)).filter(Boolean).map(x=>`<a class="link" href="#people/${x.id}">${esc(x.name)}</a>　`).join('')}</article></div>
 ${p.images.length>1?`<h3>资料对照</h3><div class="samples">${p.images.slice(1).map((x,i)=>sample(x,i+1)).join('')}</div>`:''}
 ${p.images.filter(x=>x.credit).map(x=>`<p class="caption prose">${outside(x.source,x.credit)}　${outside(x.licenseURL,x.license)}</p>`).join('')}</div>`
}
let picIndex=-1
function picture(i){
 picIndex=i;const x=p.images[i]
 if(!x)return
 $('image').innerHTML=head(p.name,x.caption,true)+`<div class="pad"><div class="image-scroll"><img class="fig" id="zoom" src="${media(x.crop?x.thumb:x.full)}" alt="${esc(x.caption)}"></div><div class="spread"><span>${esc(x.caption)}</span><a class="link" href="${media(x.full)}" target="_blank" rel="noopener">整张图版 ↗</a></div>${x.credit?`<p class="prose">${outside(x.source,x.credit)}　${outside(x.licenseURL,x.license)}</p>`:''}</div>`
 if(!V.open)V.showModal()
}
function openAngle(k){
 slot=k;picIndex=-1
 const a=art(p,k),v=mode===0?p.originals[k]:mode===2?null:a
 const record=check(p,k),headHeight=p.anchor.head
 $('image').innerHTML=head(p.name+' · '+label[k],mode===2?'模型':tabs[mode]+'对照',true)+`<div class="pad"><div class="stage"><canvas class="compare" id="inspection" width="975" height="1125"></canvas>
 <aside><div class="switch">${buttons([['0','并排'],['1','叠合']],modelMix?'1':'0','data-mix')}</div>
 <h3>${mode===0?p.anchor.old:p.anchor.cm} cm　<small>目标头高 ${headHeight.toFixed(1)} cm</small></h3>
 ${written(p,true)}<p id="verdict"></p><p>${esc(v?.full?v.remark:mode===2?'用于核对角度、头高、肩线与足底。':'尚缺该角度的独立立姿。')}</p><p class="warn">${esc(v?.issue)}</p>
 ${mode===1&&v?.full?`<details id="edit"><summary>校正标点</summary><small>拖动滑块调整裁切框内的像素位置。标点仅保存于本机。</small>${[['top','颅顶'],['chin','下颏'],['bottom','脚底']].map(([field,t])=>`<p><label>${t} <input type="range" id="mark-${field}" min="0" max="${v.crop[3]}" value="${v[field]??Math.round(v.top+(v.bottom-v.top)*headHeight/p.anchor.cm)}"><output id="value-${field}"></output></label></p>`).join('')}<button class="outline" id="save">保存标点</button> <button class="outline" id="restore">恢复初值</button></details>
 <p><label>检查结果　<select id="local">${options([['','保留候选'],['角度有误','角度有误 · 计缺图'],['头部过大','头部过大 · 计缺图'],['头部过小','头部过小 · 计缺图'],['体态有误','体态有误 · 计缺图'],['衣装有误','衣装有误 · 计缺图']],record.reject)}</select></label></p><small>此处标记仅影响本机，可从缺图清单导出。</small>`:''}
 <div class="row" style="margin-top:16px"><button class="solid" id="download">保存对照图</button>${v?.full?'<button class="outline" id="single">单图带尺</button>':''}</div></aside></div></div>`
 if(!V.open)V.showModal()
 function refresh(){
 const val=measured(p,k)
 $('verdict').textContent=mode!==1?'按侧边厘米尺比较。':val?'估计头高 '+val.toFixed(1)+' cm，约 '+(p.anchor.cm/val).toFixed(2)+' 头身。'+(deviation(p,k)?'与目标相差超过 1.5 cm，待复核。':'仍需核对服装和角度。'):'未独立量取下颏。虚线为目标位置。'
 paint($('inspection'),p,k,modelMix||mode===2?'mix':'both',mode)
 }
 refresh()
 if($('local')){
 $('local').onchange=e=>{review[key(p,k)]={...record,reject:e.target.value};storeReview();fillAngles();draw();openAngle(k)}
 const vals=()=>Object.fromEntries(['top','chin','bottom'].map(f=>[f,+$('mark-'+f).value]))
 for(let f of ['top','chin','bottom'])$('mark-'+f).oninput=()=>{
 const marks=vals();$('value-'+f).textContent=marks[f]
 if(marks.top<marks.chin&&marks.chin<marks.bottom){
 const old=review[key(p,k)];review[key(p,k)]={...record,marks};refresh();review[key(p,k)]=old
 }}
 $('save').onclick=()=>{const marks=vals();if(marks.top>=marks.chin||marks.chin>=marks.bottom)return alert('请按颅顶、下颏、脚底从上到下标记。');review[key(p,k)]={...record,marks};storeReview();fillAngles();draw();openAngle(k)}
 $('restore').onclick=()=>{review[key(p,k)]={...record,marks:null};storeReview();fillAngles();draw();openAngle(k)}
 }
}


function download(url,name){
 const a=document.createElement('a');a.href=url;a.download=name;a.click()
}
async function output(kind){
 if(kind==='download')return captioned($('inspection'),p.name+'-'+label[slot]+'-对照.png')
 const single=kind==='single',model=kind==='template'
 const keys=single?[slot]:order,sheets=await Promise.all(keys.map(async k=>{
 const cv=document.createElement('canvas');await paint(cv,p,k,'export',model?2:mode);return cv
 }))
 const canvas=document.createElement('canvas')
 canvas.width=sheets[0].width*keys.length;canvas.height=sheets[0].height+80
 const c=canvas.getContext('2d');c.fillStyle='#faf6eb';c.fillRect(0,0,canvas.width,canvas.height)
 sheets.forEach((s,i)=>{c.drawImage(s,i*s.width,0);c.fillStyle='#323126';c.font='25px serif';c.textAlign='center';c.fillText(p.name+' · '+label[keys[i]]+' · '+(model?'模型':tabs[mode]),(i+.5)*s.width,canvas.height-25)})
 captioned(canvas,p.name+'-'+(single?label[slot]:'六向')+'-'+(model?'模型':tabs[mode])+'.png')
}
function captioned(image,name){
 const obj=p.writing
 const cv=document.createElement('canvas')
 const wide=image.width>2000
 const box=wide?image.width:590
 const ctx=cv.getContext('2d'),size=wide?36:23
 const blocks=[p.name+'　·　'+p.anchor.cm+' cm 校样　·　目标头高 '+p.anchor.head.toFixed(1)+' cm',obj.source+'　'+obj.text,obj.info?obj.info.source+'　'+obj.info.text:'','对图　'+obj.check,'衣饰　'+p.costume.seen+' '+p.costume.change,'面貌　'+p.face.seen,'校阅稿　冠帽、胡须及背面遮挡处为估测，身高是项目美术值。'].filter(Boolean)
 ctx.font=size+'px serif'
 let lines=[]
 for(const b of blocks){
   let line=''
   for(const ch of b){
     if(ctx.measureText(line+ch).width>box-78){lines.push(line);line=''}
     line+=ch
   }
   lines.push(line,'')
 }
 const space=Math.ceil(size*1.38),height=lines.length*space+72
 cv.width=wide?box:image.width+box
 cv.height=wide?image.height+height:Math.max(height,image.height)
 ctx.fillStyle='#faf6eb';ctx.fillRect(0,0,cv.width,cv.height);ctx.drawImage(image,0,0)
 ctx.font=size+'px serif';ctx.fillStyle='#282621'
 lines.forEach((s,i)=>ctx.fillText(s,(wide?0:image.width)+32,(wide?image.height:0)+52+i*space))
 download(cv.toDataURL(),name)
}
function csv(){
 const rows=[['人物','角色编号','视角','校样厘米','目标头高','候选图','旧原画','头高估计','比例检查','问题','颅顶px','下颏px','脚底px','衣饰意见','面貌核对','原书','情境或原典描述','校验要点','来源链接','辅助原典','辅助描述','辅助链接']]
 for(const x of subset)for(const k of order){
 const a=art(x,k)
 rows.push([x.name,x.id,label[k],x.anchor.cm,x.anchor.head,available(x,k)?'有':'缺',x.originals[k]?'有':'缺',measured(x,k)?.toFixed(2),measured(x,k)?deviation(x,k)?'偏差待核':'已量':'待标点',fault(x,k),a.top,a.chin,a.bottom,x.costume.level+' · '+x.costume.change,x.face.design,x.writing.source,x.writing.text,x.writing.check,x.writing.url,x.writing.info?.source,x.writing.info?.text,x.writing.info?.url])
 }
 const url=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(row=>row.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
 download(url,'斗武三国-六向检查.csv');setTimeout(()=>URL.revokeObjectURL(url),3000)
}
function route(){
 const [target,id,k,old]=location.hash.slice(1).split('/')
 const tab=Object.hasOwn(titles,target)?target:'people'
 if(V.open)V.close()
 if(tab!==page){if(D.open)D.close();page=tab;reset();window.scrollTo(0,0)}
 const row=(db[tab]||db.people).find(x=>x.id===id)
 if(!row){if(D.open)D.close();p=null;return}
 if(p!==row||!D.open){mode=old==='old'?0:1;if($('filter').value==='archive')mode=0}
 if(old==='old')mode=0
 if(row.anchor)openPerson(row);else openCatalog(row)
 if(!D.open)D.showModal()
 D.scrollTop=0
 if(Object.hasOwn(label,k)&&row.anchor)openAngle(k)
}
function closeDialog(){
 if(V.open&&picIndex>=0){V.close();return}
 if(V.open){V.close();history.replaceState(null,'','#'+page+'/'+p.id);return}
 D.close();p=null;history.replaceState(null,'','#'+page)
 returnTarget?.focus({preventScroll:true})
}
function move(by){
 if(V.open){
 if(picIndex>=0)return picture((picIndex+by+p.images.length)%p.images.length)
 let k=order[(order.indexOf(slot)+by+6)%6]
 history.replaceState(null,'','#'+page+'/'+p.id+'/'+k+(mode===0?'/old':''));openAngle(k);return
 }
 if(!p||!D.open)return
 const loop=subset.includes(p)?subset:db[page]||db.people
 location.hash=page+'/'+loop[(loop.indexOf(p)+by+loop.length)%loop.length].id
}
for(const d of [V,D]){
 d.addEventListener('cancel',e=>{e.preventDefault();closeDialog()})
 d.addEventListener('click',e=>{if(e.target===d)closeDialog()})
}
window.addEventListener('hashchange',route)
$('query').addEventListener('input',draw);$('filter').addEventListener('change',draw)
document.addEventListener('keydown',e=>{
 if(!D.open||e.target.matches('select,input'))return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
})
document.addEventListener('click',e=>{
 const b=e.target.closest('button,#zoom');if(!b)return
 const d=b.dataset
 if('close'in d)return closeDialog()
 if('move'in d)return move(+d.move)
 if('clear'in d)return reset()
 if(d.group){group=d.group;document.querySelectorAll('[data-group]').forEach(g=>{g.classList.toggle('active',g===b);g.setAttribute('aria-pressed',g===b)});return draw()}
 if(d.id){returnTarget=b;location.hash=page+'/'+d.id;return}
 if('mode'in d){mode=+d.mode;openPerson(p);return}
 if(d.angle){history.replaceState(null,'','#'+page+'/'+p.id+'/'+d.angle+(mode===0?'/old':''));return openAngle(d.angle)}
 if('pic'in d)return picture(+d.pic)
 if('mix'in d){modelMix=!!+d.mix;return openAngle(slot)}
 if(b.id==='zoom')return b.classList.toggle('zoom')
 if(b.id==='facelink')return document.querySelector('.compare-faces').scrollIntoView({block:'start'})
 if(b.id==='export')return csv()
 if(['strip','template','single','download'].includes(b.id))return output(b.id)
})
route()

