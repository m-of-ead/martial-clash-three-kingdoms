'use strict';
const db=window.ATLAS,$=s=>document.getElementById(s)
const label={front:'正面',back:'背面',left:'左侧',right:'右侧',left45:'左 45°',right45:'右 45°'}
const order=Object.keys(label),cols=Object.keys(db.angles)
const titles={people:'人物名册',scale:'人体校尺',dress:'衣冠考据',horses:'车马图鉴',arms:'兵器库',props:'随身道具',gaps:'缺图清单'}
const media=s=>'media/'+s, esc=x=>String(x??'').replace(/[&<>"']/g,t=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[t]))
const buttons=(a,sel,attr)=>a.map(x=>`<button ${attr}="${esc(x[0])}" class="${sel===x[0]?'active':''}" aria-pressed="${sel===x[0]}">${esc(x[1])}</button>`).join('')
const options=(a,sel)=>a.map(x=>`<option value="${esc(x[0])}" ${sel===x[0]?'selected':''}>${esc(x[1])}</option>`).join('')
const opts=[['all','全部图稿'],['missing','缺六向图'],['draft','有六向候选'],['issue','有校阅问题'],['ratio','比例待核'],['large','头高偏大'],['small','头高偏小'],['costume','衣饰待改'],['feature','面貌待核'],['blank','无旧图'],...order.map(k=>[k,'缺'+label[k]])]
const tabs=['原画','校样','模型'], D=$('detail'),V=$('viewer')
let page='',group='',subset=[],p,mode=1,slot='front',modelMix='plain',review={},lastURL='',returnTarget
try{review=JSON.parse(localStorage.getItem('san-guo-review-v1'))||{}}catch{}
const specs=db.checklist, {headTolerance,spreadTolerance}=specs
const withAlternate=r=>r?.alternate?[r,{...r,...r.alternate,anchor:{...r.anchor,detail:r.alternate.detail},alternate:undefined}]:[r]
const peopleByEdition=()=>db.people.flatMap(withAlternate)
const displayName=r=>r.name+(r.phaseName?' · '+r.phaseName:'')
const suffix=r=>r?.phase==='jingzhou'?'/jingzhou':''
const linkTo=(r,tab='people')=>'#'+tab+'/'+r.id+suffix(r)
const lawList=()=>'<div class="lawCards">'+specs.laws.map((s,i)=>'<article><b>'+['一','二','三'][i]+'　'+s.title+'</b><p>'+esc(s.detail)+'</p></article>').join('')+'</div>'
const lawInputs=(r,k)=>'<div class="lawTests"><b>人物三条铁律</b>'+specs.laws.map(x=>'<label class="spread">'+x.title+'<select aria-label="'+x.title+'" data-law="'+x.id+'">'+options([['','未核'],['pass','已对照'],['reject','退回']],check(r,k).laws?.[x.id]||'')+'</select></label>').join('')+'</div>'
const frameStats=r=>frameReading(art(r,'front'),r.anchor,r.frame,specs)
function gateFor(r){
 const blockers=[...frameStats(r).messages,...order.filter(k=>!available(r,k)||deviation(r,k)||fault(r,k))]
 if(highSpread(r))blockers.push('六向差值')
 return characterGate(order.map(k=>check(r,k).laws),blockers,specs)
}
function statsText(r){
 const s=frameStats(r),num=(q,key)=>q!=null?key+'约 '+q.toFixed(1)+' cm':null
 const lines=[num(s.head,'头高'),num(s.width,'耳廓外宽'),num(s.belt,'腰带离地'),num(s.fingers,'指尖离地'),num(s.knee,'膝位离地')].filter(Boolean)
 return `<div class="frameRead"><b>平视正面 · 身体标点</b><p>${lines.join('　')}</p><p>${esc(r.frame?.detail||'首轮仅标了头高，头宽和身体标点仍需核对。')}</p><p class="warn">${s.messages.join('、')}</p><p class="caption">头宽按两耳外缘估测。遮挡处不补数。标点与人体模型用于筛查，无法替代整身目测。</p></div>`
}
function localGate(r,k){
 const v=check(r,k).laws||{}
 return specs.laws.filter(x=>v[x.id]==='reject').map(x=>x.title)
}
function installChecks(r,k){
 document.querySelectorAll('[data-law]').forEach(el=>{
 el.onchange=()=>{
  const prev=check(r,k),laws={...prev.laws,[el.dataset.law]:el.value}
  review[key(r,k)]={...prev,laws}
  storeReview();fillAngles();draw()
  $('gateStatus').textContent=gateFor(r)
  $('liveGate').textContent=gateFor(r)
 }
 })
}
const checklistHtml=()=>lawList()+'<ol class="checklist">'+specs.rules.map(x=>'<li><b>'+esc(x.title)+'</b>　'+esc(x.detail)+'</li>').join('')+'</ol>'
const historyHtml=topic=>'<ol class="timeline">'+db.history[topic].map(([type,title,url,t])=>'<li><b>'+type+'</b> '+outside(url,title)+'　'+esc(t)+'</li>').join('')+'</ol>'
const heightSource=()=>historyHtml('height')+'<p>史传没有给出两人可直接比较的数值。'+esc(specs.pair.why)+'</p>'
const spread=x=>{const a=order.map(k=>measured(x,k)).filter(Number.isFinite);return a.length?Math.max(...a)-Math.min(...a):null}
const highSpread=x=>spread(x)>spreadTolerance
const peakHeight=(r,k)=>{
 const v=art(r,k)
 if(hasPlumes(r)&&v.socket)return Plumes.fitting(db.plume,v,r.anchor.cm).y+Plumes.maxHeight(db.plume)
 return v.peak==null?null:r.anchor.cm*(v.bottom-v.peak)/(v.bottom-v.top)
}
function reviewPanel(r,k){
 const rejected=check(r,k).reject
 const v=art(r,k),estimated=measured(r,k)
 const status=estimated?'估计 '+estimated.toFixed(2)+' cm · '+(r.anchor.cm/estimated).toFixed(2)+' 头身':'待标点'
 return `<details class="reviewFold"><summary>逐项检查 · ${specs.rules.filter(q=>check(r,k).reviewed?.includes(q.id)).length} / ${specs.rules.length}</summary>
 <p>${displayName(r)}　${label[k]}　${status}。六向头高极差 ${spread(r)?.toFixed(2)??'—'} cm。${highSpread(r)?'极差超限。':''}${rejected?'已标缺图。':''}</p>
 ${lawInputs(r,k)}<p class="caption">全套状态　<output id="liveGate">${gateFor(r)}</output>。三项逐向核对。任一退回会计入缺角。</p>
 ${specs.rules.map(q=>`<label class="tickrow"><input type="checkbox" data-test="${q.id}" ${check(r,k).reviewed?.includes(q.id)?'checked':''}><span><b>${q.title}</b>　${q.detail}</span></label>`).join('')}
 <p class="caption">勾选只记录本机已核项目，不能消除缺图和测量警告。标点改变后需要重查。</p></details>`
}
const testColumns=()=>specs.rules.map(x=>x.title)
const testValues=(r,k)=>specs.rules.map(x=>check(r,k).reviewed?.includes(x.id)?'本机已查':'待查')

const key=(r,k)=>[specs.version,r.id,r.phase||'base',k,r.views[k]?.full||'missing',r.views[k]?.crop.join('-'),r.views[k]?.top,r.views[k]?.chin,r.views[k]?.bottom,r.anchor.cm,r.portrait?.full||'',...(hasPlumes(r)?[db.plume.version,r.views[k]?.socket?.join('-')]:[])].join('/')
const check=(r,k)=>review[key(r,k)]||{}
const art=(r,k)=>({...r.views[k],...check(r,k).marks})
const available=(r,k)=>r.views[k]&&!r.views[k].withdrawn&&!check(r,k).reject&&!localGate(r,k).length
const nview=r=>order.filter(k=>available(r,k)).length
const fault=(r,k)=>check(r,k).reject||localGate(r,k).join('、')||r.views[k]?.issue||''
const measured=(r,k)=>{let a=art(r,k);return (a.chin>a.top&&a.bottom>a.chin)?r.anchor.cm*(a.chin-a.top)/(a.bottom-a.top):null}
const deviation=(r,k)=>{let h=measured(r,k);return h!=null&&Math.abs(h-r.anchor.head)>headTolerance}
const issue=r=>frameStats(r).messages.length||highSpread(r)||order.some(k=>fault(r,k)||deviation(r,k))
function storeReview(){try{localStorage.setItem('san-guo-review-v1',JSON.stringify(review))}catch{alert('浏览器未允许本地存储，本次标记仅在本页有效。')}}
const outside=(url,name)=>`<a target="_blank" rel="noreferrer" href="${esc(url)}">${esc(name)} ↗</a>`
const empty=m=>`<div class="empty"><p>${m}</p><button class="outline" data-clear>清空筛选</button></div>`
function reset(){
 const people=page==='people'||page==='gaps'
 const all=people?db.people:db[page]||[]
 $('title').textContent=titles[page];document.title='斗武三国 · '+titles[page]
 $('query').value='';$('query').placeholder=people?'输入姓名或表字':objectTab()?'查题名或人物':'查阵营或人物'
 $('export').hidden=page!=='gaps';document.querySelector('.search').hidden=page==='scale'||page==='dress'
 $('filter').innerHTML=options(people?(page==='gaps'?[['all','全部缺口'],['archive','仅看旧母版'],...opts.slice(1)]:opts):[['all','全部条目'],['blank','缺图'],['exists','已有图']])
 group='全部'
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+page))
 const groups=['全部',...new Set(all.map(x=>x.group))]
 $('groups').innerHTML=buttons(groups.map(x=>[x,x]),group,'data-group')+(people?'<small>六格依次为正、背、左、右、左前斜、右前斜</small>':'')
 $('groups').hidden=page==='scale'||page==='dress'
 draw()
}
function draw(){
 if(page==='dress')return dressPage()
 if(page==='scale')return modelPage()
 const isP=['people','gaps'].includes(page),q=$('query').value.toLowerCase().trim(),f=$('filter').value
 const all=page==='gaps'&&f!=='archive'?peopleByEdition():isP?db.people:db[page]
 subset=all.filter(x=>{
 if(group!=='全部'&&x.group!==group)return false
 if(q&&![x.name,x.alias,x.id,x.faction,x.card,x.subtitle,x.phaseName,...(x.related||[]).flatMap(t=>[t.name,t.id,...t.owners]),...(x.owners||[])].join(' ').toLowerCase().includes(q))return false
 if(f==='blank')return !x.images.length
 if(f==='exists')return !!x.images.length
 if(!isP)return true
 if(f==='issue')return issue(x)||x.costume.level==='重画'||x.face.priority
 if(f==='ratio')return highSpread(x)||frameStats(x).messages.length>0||order.some(k=>deviation(x,k))
 if(f==='large')return order.some(k=>measured(x,k)>x.anchor.head+headTolerance)
 if(f==='small')return order.some(k=>measured(x,k)&&measured(x,k)<x.anchor.head-headTolerance)
 if(f==='costume')return x.costume.level==='重画'
 if(f==='feature')return x.face.priority
 if(f==='missing')return nview(x)<6||page==='people'&&x.alternate&&nview(withAlternate(x)[1])<6
 if(f==='draft')return nview(x)===6&&(!x.alternate||nview(withAlternate(x)[1])===6)
 if(Object.hasOwn(label,f))return !available(x,f)
 if(f==='archive')return Object.keys(x.originals).length<6
 return true
 })
 $('count').textContent='共 '+subset.length+(page==='gaps'?' 套':isP?' 人':' 项')
 if(!subset.length){$('list').innerHTML=empty('没有符合当前条件的条目');return}
 if(page==='gaps')return report()
 $('list').innerHTML=`${page==='horses'?metEntry():''}<div class="grid ${isP?'':objectTab()?'catalog stills':'catalog'}">${subset.map(x=>{
 const pic=isP||objectTab()?x.cover:x.images[0]?.thumb
 const title=esc(x.name),n=isP?nview(x):0
 const missing=isP?6-n+(x.alternate?6-nview(withAlternate(x)[1]):0):0
 return `<button class="card" data-id="${x.id}" aria-label="查看${title}"><div class="cover">${pic?`<img loading="lazy" alt="${title}" src="${media(pic)}">`:isP&&x.views.front?`<canvas data-portrait="${x.id}" class="crop" width="360" height="350"></canvas><span class="badge">候选</span>`:`<div class="letter">${esc(x.name[0])}</div>`}</div><div class="footline"><strong>${title}</strong>${isP?`<small>${esc(x.alias)}</small><span class="flag ${missing?'':'ok'}">${x.views.front?.withdrawn?'旧冠退回':missing?'缺 '+missing+' 向':x.alternate?'两期六向':x.edition?'六向校样':'六向草稿'}</span>`:`<span class="flag">${esc(x.images.length?x.group:'缺图')}</span>`}</div>${isP?`<div class="ticks">${order.map(k=>`<i class="${available(x,k)?'yes':'no'}" title="${label[k]}"></i>`).join('')}</div>`:objectTab()?'':`<small>${esc(x.subtitle)}</small>`}</button>`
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
 $('list').innerHTML=`<div class="note"><b>${old?'旧母版':'外部六视图'}　${missing} 个角度缺图</b>　${old?'只统计独立全身立姿。':'候选稿与定稿分开统计。'}点击任一格看对照。红字表示缺图或需复核。衣饰和面貌单独核查。</div><details class="fold"><summary>检查项与身高依据</summary>${heightSource()}${checklistHtml()}</details><div class="report"><table><thead><tr><th>人物</th><th>身高 cm</th><th>与关羽差值</th>${order.map(k=>`<th>${label[k]}</th>`).join('')}<th>头高极差</th><th>比例检查</th><th>人物三条铁律</th><th>逐项已核</th><th>衣饰</th><th>面貌</th></tr></thead><tbody>${entries.map(x=>`<tr><td><button data-id="${x.id+suffix(x)}">${esc(displayName(x))}</button></td><td>${x.anchor.cm}</td><td>${x.anchor.cm-db.people.find(y=>y.id===specs.pair.first).anchor.cm} cm</td>${order.map(k=>{
 const ok=old?x.originals[k]:available(x,k),bad=!old&&(fault(x,k)||deviation(x,k))
 return `<td><a href="#gaps/${x.id+suffix(x)}/${k}${old?'/old':''}" class="${!ok||bad?'warn':'ok'}">${!old&&x.views[k]?.withdrawn?'退回':!ok?'缺图':bad?'复核':old?'原画':'候选'}</a></td>`
 }).join('')}<td class="${highSpread(x)?'warn':''}">${spread(x)?.toFixed(2)??'—'} cm</td><td>${old?'旧稿':ratioStatus(x)}</td><td class="${gateFor(x)==='退回复核'?'warn':''}">${old?'旧稿':gateFor(x)}</td><td>${old?'—':order.reduce((s,k)=>s+(check(x,k).reviewed?.length||0),0)+' / '+(specs.rules.length*6)}</td><td class="${x.costume.level==='重画'?'warn':''}">${x.costume.level}</td><td>${x.face.priority?'易混':'对读'}</td></tr>`).join('')}</tbody></table></div>`
}
function ratioStatus(x){
 const count=order.filter(k=>measured(x,k)).length
 return highSpread(x)||order.some(k=>deviation(x,k))?'偏差待核':count===6?'已量六向':count?'已量 '+count+' 向':'待标点'
}
const sourceLinks=`${outside('https://zh.wikisource.org/wiki/三國志/卷36#張飛','《三国志·张飞传》')}　${outside('https://zh.wikisource.org/wiki/三國演義/第001回','《三国演义》第一回')}`

function modelPage(){
 $('count').textContent='共用成人头高 '+specs.adultHead+' cm'
 $('list').innerHTML=`<article class="folio prose">
 <div class="spread compareBar"><div class="row"><select aria-label="第一位人物" class="outline" id="pair1">${choices('guan')}</select><span>与</span><select aria-label="第二位人物" class="outline" id="pair2">${choices('zhao')}</select><select aria-label="对照视角" class="outline" id="pairAngle">${options(Object.entries(label),'front')}</select><label><input type="checkbox" id="pairModel"> 叠加人体</label></div><button class="outline" id="savePair">保存同尺图</button></div>
 <div class="comparePair"><div><canvas class="plate" id="pairBoard" aria-label="两位人物共用厘米尺与零线"></canvas><div class="legend"><span>颅顶与足底</span><span>估计下颏</span><span>含发饰最高点</span></div></div>
 <aside><h3 id="pairDelta"></h3><div id="pairStats"></div><p class="caption">身高均为本作暂定值。身高从颅顶量到脚底，发髻、冠缨和胡须另计。背面或遮挡处的下颏位置为估测。</p><details open><summary>关羽与赵云的身高依据</summary>${heightSource()}</details></aside></div>
 <details class="fold"><summary>人物三条铁律与逐项检查</summary>${checklistHtml()}</details>
 <details class="fold"><summary>标准人体与模型下载</summary>
 <img class="plate guide" loading="lazy" src="${media(db.standard)}" alt="180 厘米标准人体六向正交投影">
 <p>成人以颅顶到下颏 ${specs.adultHead} cm 为美术目标，180 cm 等于八头身。童年形象单列，襁褓按平卧身长校样。侧尺按图上标点计算，用来复核已选比例，无法独立证明身高。纸面生成的刻度不参与读数。</p><a class="outline" href="${media(db.standard)}" download="成人八头身六向模型.png">下载标准模型</a></details>
 <details class="fold"><summary>张飞的 168 cm 从哪里来</summary><p>旧游戏按脸心离地 136 像素，加半个头高约 9.69 像素，以每米 86.5 像素换算，取整得 168 cm。史传称张飞雄壮威猛，未注明身长。小说写八尺。外部校样暂取 182 cm。</p><p>${sourceLinks}</p></details>
 <details class="fold"><summary>靴与履</summary><p>${outside('https://www.chnmuseum.cn/zp/zpml/kgfjp/202110/t20211027_251893.shtml','国博 · 杨家湾俑')}和${outside('https://www.chinamuseum.org.cn/detail.html?contentId=1449&id=14','汉代车马俑展')}可比较步骑衣履。六将用朴素软革鞋面、薄平底和布束腿做提案。逐格看脚背、鞋跟和靴口。现有资料不足以还原每位将领的实物。</p></details></article>`
 for(const id of ['pair1','pair2','pairAngle','pairModel'])$(id).onchange=drawPair
 drawPair()
}
const positions=id=>options(db.people.map(x=>[x.id,x.name+' · '+x.anchor.cm+' cm']),id)
const choices=id=>options(peopleByEdition().map(x=>[x.id+suffix(x),displayName(x)+' · '+x.anchor.cm+' cm']),id)
async function drawPair(){
 const rows=peopleByEdition(), people=[$('pair1').value,$('pair2').value].map(id=>rows.find(x=>x.id+suffix(x)===id))
 const k=$('pairAngle').value, models=$('pairModel').checked, cv=$('pairBoard')
 const stamp=Symbol();cv.stamp=stamp;cv.dataset.ready=''
 $('savePair').disabled=true
 const s=8,B=217,pad=17,slotW=101,W=pad+2*slotW,H=B+20
 const slots=await Promise.all(people.map(async r=>{
    const v=art(r,k),z=r.anchor.cm/(v.bottom-v.top)
    const [image,model]=await Promise.all([v.full?load(v.full):null,models?load(r.model):null])
    return {r,v,z,image,model,head:measured(r,k),peak:peakHeight(r,k)}
 }))
 if(cv.stamp!==stamp||!cv.isConnected)return
 cv.width=W*s;cv.height=H*s
 const ctx=cv.getContext('2d');ctx.scale(s,s);ctx.imageSmoothingQuality='high'
 ctx.fillStyle='#f5efdf';ctx.fillRect(0,0,W,H)
 const line=(x,y,ex,ey,col,w=.3)=>{ctx.beginPath();ctx.strokeStyle=col;ctx.lineWidth=w;ctx.moveTo(x,y);ctx.lineTo(ex,ey);ctx.stroke()}
 const text=(str,x,y,size,color='#60553e',align='center')=>{ctx.fillStyle=color;ctx.font='600 '+size+'px Arial,"PingFang SC",sans-serif';ctx.textAlign=align;ctx.fillText(str,x,y)}
 const stats=[]
 for(const [i,{r,v,z,image,model,head,peak}]of slots.entries()){
  const x=pad+i*slotW,cx=x+slotW/2,cm=r.anchor.cm
  ctx.save();ctx.beginPath();ctx.rect(x,0,slotW,B+1.5);ctx.clip()
  if(image){
   const [l,t,w,h]=v.crop
   ctx.drawImage(image,l,t,w,h,cx-w*z/2,B-v.bottom*z,w*z,h*z)
   placePlumes(ctx,r,v,k,cx,B)
  }
  if(model){const width=model.width/6;ctx.globalAlpha=.5;ctx.drawImage(model,cols.indexOf(k)*width,0,width,model.height,cx-39,B-212,78,219)}
  ctx.restore()
  if(!available(r,k))text(r.views[k]?.withdrawn?'旧冠退回':'待补图',cx,B/2,6,'#913622')
  if(peak!=null){
   ctx.setLineDash([1,1]);line(x+6,B-peak,x+slotW-6,B-peak,'#3d4c78',.52);ctx.setLineDash([])
  }
  line(x,B-cm,x+slotW,B-cm,'#993520',.57)
  if(head)line(cx-18,B-cm+head,cx+18,B-cm+head,'#176256',.66)
  ctx.setLineDash([2,1]);line(x,B-cm+r.anchor.head,x+slotW,B-cm+r.anchor.head,'#9d6c38',.31);ctx.setLineDash([])
  text(cm+' cm',x+4,B-cm-2.5,4.6,'#913622','left')
  text(displayName(r)+'  ·  '+label[k],cx,B+8,4.9,'#302c22')
  if(head)text('头高约 '+head.toFixed(1)+' cm　'+(cm/head).toFixed(2)+' 头身',cx,B+15,4.1)
  stats.push({id:r.id,cm,scale:s,crown:(B-cm)*s,sole:B*s,ratio:z*s,chin:(B-cm+head)*s,peak:peak&&((B-peak)*s),imageHeight:(v.bottom-v.top)*z*s})
 }
 line(pad,5,pad,B,'#766e56',.55);text('cm',pad-4,6,4.1,'#6c563d','right')
 for(let y=0;y<=210;y++){
   line(pad-(y%10===0?4:y%5===0?2.8:1.1),B-y,pad,B-y,'#776b57',.33)
   if(y%20===0)text(y,pad-5,B-y+1.45,4.35,'#6c563d','right')
 }
 line(pad,B,W,B,'#993520',.68)
 line(pad+slotW,0,pad+slotW,B,'#bc9d70',.36)
 const diff=people[0].anchor.cm-people[1].anchor.cm
 $('pairDelta').textContent='颅顶相差 '+Math.abs(diff)+' cm'
 $('pairStats').innerHTML=slots.map(({r,head,peak})=>`<section><b><a href="${linkTo(r)}">${displayName(r)} ↗</a>　${r.anchor.cm} cm</b>
 <p>头高约 ${head?.toFixed(1)??'—'} cm　·　${head?(r.anchor.cm/head).toFixed(2):'—'} 头身${peak?'　·　含头饰约 '+peak.toFixed(1)+' cm':''}</p>
 ${(fault(r,k)||deviation(r,k)||highSpread(r))?'<small class="warn">'+esc(fault(r,k)||'头高需核对')+'</small>':''}</section>`).join('')
 cv.dataset.geometry=JSON.stringify(stats);cv.dataset.ready='1'
 $('savePair').disabled=false
 $('savePair').onclick=()=>download(cv.toDataURL(),people.map(displayName).join('与')+'-'+label[k]+'-同尺.png')
}

async function paint(cv,r,k,layout,m){
 const pair=layout==='both',unit=layout==='tile'?3:5,baby=r.anchor.cm<100
 const h=m===0?r.anchor.old:r.anchor.cm,H=r.anchor.head,entry=m===0?r.originals[k]:art(r,k)
 if(m!==2&&entry?.full&&['tile','export','plain','firstPair','trace','bare'].includes(layout))return cleanPlate(cv,r,k,layout,m,entry)
 const showArt=m!==2&&entry?.full,showModel=pair||!showArt||layout==='mix'
 const stamp=Symbol();cv.stamp=stamp
 const [man,im]=await Promise.all([showModel?load(r.model):null,showArt?load(entry.full):null])
 if(cv.stamp!==stamp)return
 const extra=hasPlumes(r)&&showArt?10:0,W=(pair?195:110)+extra,B=215
 cv.width=W*unit;cv.height=225*unit
 const c=cv.getContext('2d');c.scale(unit,unit)
 c.fillStyle='#faf6eb';c.fillRect(0,0,W,225)
 const line=(x,y,x2,y2,color,width=.25)=>{c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 function word(text,x,y,color,size=4.2,align='right'){
 c.fillStyle=color;c.font=size+'px Arial,"PingFang SC",sans-serif';c.textAlign=align;c.fillText(text,x,y)
 }
 const x1=64+(!pair?extra/2:0),x2=pair?148+extra/2:x1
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
 c.save();c.beginPath();c.rect(pair?104:18,0,(pair?91:92)+extra,B+1);c.clip()
 c.globalCompositeOperation='multiply'
 if(layout==='mix')c.globalAlpha=.62
 c.drawImage(im,x,y,w,t,x2-w*z/2,B-z*entry.bottom,w*z,t*z)
 placePlumes(c,r,entry,k,x2,B,cv,layout)
 c.restore()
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
 cv.dataset.ready='1';if(entry?.withdrawn&&showArt)word("退回稿",W-4,10,"#9c3822",5)
 if(!showArt&&m!==2&&!pair){c.fillStyle='#fcf9edbd';c.fillRect(18,0,W-18,215);word('缺图',64,119,'#9c3928',8,'center')}
}
function head(text,extra='',viewer=false,catalog=false){
 return `<div class="head spread"><div class="row"><h2>${esc(text)}</h2><small>${esc(extra)}</small></div><div class="row"><button class="outline" data-move="-1">‹ 上一${viewer?'张':catalog?'件':'位'}</button><button class="outline" data-move="1">下一${viewer?'张':catalog?'件':'位'} ›</button><button class="close" data-close aria-label="关闭">×</button></div></div>`
}
function sample(x,i){
 return `<button data-pic="${i}"><img src="${media(x.thumb)}" alt="${esc(x.caption)}" loading="lazy"><small>${esc(x.caption)}${x.shared?' · 合绘':''}</small></button>`
}

function personCover(r){
 if(r.portrait)return `<button class="heroFace" data-face aria-label="查看${esc(r.name)}正面定妆"><img alt="${esc(r.name)}正面" src="${media(r.portrait.thumb)}"><span>${r.views?.front?.withdrawn?'退回稿':'正面定妆'}　＋</span></button>`
 return `<button class="heroFace" data-open-front aria-label="查看${esc(r.name)}正面全身"><canvas class="crop" width="360" height="350" data-portrait="${r.id}"></canvas><span>正面取景　＋</span></button>`
}
const stageText=r=>r.views?.front?.withdrawn?'旧冠退回 · 待重画':r.edition==='first'?'按初版校形':r.edition==='single'?'单人六向':r.edition?'六向新稿':'六向草稿'
function openPerson(r){
 p=r
 const a=p.anchor,first=r.edition==='first'
 const main=db.people.find(x=>x.id===r.id)
 const links=[...db.arms,...db.props].filter(x=>x.owners?.includes(p.name)||x.related?.some(t=>t.owners.includes(p.name)))
 $('inner').innerHTML=head(p.name,[p.alias,p.faction].filter(Boolean).join(' · '))+`<div class="pad studio">
 ${main.alternate?`<div class="phase spread"><div class="row">${withAlternate(main).map(y=>`<a class="${y.phase===r.phase?'active':''}" href="${linkTo(y,page)}">${y.phaseName}</a>`).join('')}</div><span>${p.period}</span><a class="link" href="#scale">同尺对照 ↗</a></div>`:''}
 <section class="biohero">${personCover(r)}
 <article><div class="facts"><span class="edition">${stageText(r)}</span><span>${a.cm<100?'身长':'身高'} <b>${a.cm}</b> cm</span><span>头高目标 <b>${a.head.toFixed(1)}</b> cm</span><span>目标 <b>${(a.cm/a.head).toFixed(2)}</b> 头身</span></div>
 <p class="features">${esc(p.face.seen)} ${esc(p.costume.seen)}</p>${written(p,true)}${evidenceLink(p)}${hypothesis(p)}
 </article></section>
 <div class="spread sectionNav"><div class="switch">${buttons([['1','六向立姿'],['2','人体模型'],...(first?[['0','初版五向']]:[])],String(mode),'data-mode')}</div><small id="coverage"></small></div>
 <div class="angles" id="angles"></div>
 <div class="spread actions"><p class="caption">${first?'点击立姿可查看原图与初版对照。左前斜为补绘。':'点击立姿放大，与人体模型同尺比较。'}左右按画面方向标注。</p><div class="row"><button class="outline" id="strip">下载六向校尺图</button><button class="outline" id="facelink">面貌对读</button></div></div>
 <div class="note" id="reason"></div>
 ${['lu-bu','deng-mao'].includes(p.id)?`<details class="fold"><summary>${p.id==='lu-bu'?'吕布本人有无双翎？尺寸取自哪里？':'邓茂的头形、披发与黄巾各有什么依据？'}</summary>${historyHtml(p.id)}${p.id==='deng-mao'?'<p>'+esc(p.note)+'</p>':hypothesis(p)}</details>`:''}
 ${p.id==='guan'?`<details class="fold"><summary>从涿郡到荆州，关羽何时改善衣装？</summary><p>归曹是有记载的厚待节点。更早已有领兵经历，无法从赏赐倒推他第一次穿好甲的时间。</p>${historyHtml('guan')}</details>`:''}
 ${['guan','zhao','zhang'].includes(p.id)?`<details class="fold"><summary>身高依据与同尺对照</summary>${heightSource()}<p><a class="link" href="#scale">查看关羽与赵云同尺图 ↗</a></p></details>`:''}
 <details class="fold"><summary>人物出处与衣饰说明</summary>
 <div class="prose"><p>${esc(p.bio)}</p><p>${esc(p.note)}</p>
 <p>${esc(a.detail)}${/[。]$/.test(a.detail)?'':'。'}${a.old!==a.cm?' 旧版身高 '+a.old+' cm，当前校样采用 '+a.cm+' cm。':''}身高为本作美术值。</p>${p.id==='zhang'?`<p>168 cm 来自游戏图集像素换算。史传未记身高，小说写八尺。新版暂用 182 cm。${sourceLinks}</p>`:''}</div>
 ${costume(p)}</details>
 ${links.length?`<div class="row related"><b>相关器物</b>${links.map(x=>`<a class="link" href="#${x.accessory?'props':'arms'}/${x.id}">${esc(x.name)}</a>`).join('')}</div>`:''}
 <details class="fold" id="portraits"><summary>面貌对读</summary>${portraitPanel(p)}</details>
 <details class="fold"><summary>人物三条铁律与逐项检查　<small id="gateStatus">${gateFor(r)}</small></summary>${statsText(r)}${checklistHtml()}<p>颅顶到脚底对齐，冠髻与须尾另计。下颏被挡时为估测。成人共用目标头高，超过 ±1.5 cm 的方向列入复核。目标头身比不能代替画面实测。</p><div class="row"><a class="link" href="#scale">校尺依据</a><button class="outline" id="template">下载该人物模型</button></div></details>
 ${p.images.length?`<details class="fold" id="archive"><summary>初版参考 · ${p.images.length} 幅</summary><div class="samples">${p.images.map(sample).join('')}</div></details>`:''}
 </div>`
 const face=document.querySelector('.heroFace [data-portrait]');if(face)lazy.observe(face)
 fillAngles()
 $('strip').hidden=!!p.views.front?.withdrawn&&mode===1
 const faceBox=$('portraits')
 faceBox.addEventListener('toggle',()=>{
  if(!faceBox.isConnected||!faceBox.open)return
  plotFaces(r)
  if(faceBox.dataset.goto){
   delete faceBox.dataset.goto
   requestAnimationFrame(()=>faceBox.scrollIntoView({block:'start'}))
  }
 })
}
function fillAngles(){
 const first=p.edition==='first',old=mode===0
 $('coverage').textContent=mode===2?'六向正交投影':old?'原有 '+Object.keys(p.originals).length+' / 6':p.views.front?.withdrawn?'0 / 6　·　六向退回':nview(p)+' / 6　·　'+(first?'五向修订 · 一向补绘':ratioStatus(p))
 $('angles').innerHTML=order.map(k=>{
 const v=old?p.originals[k]:p.views[k],missing=old?!v:mode===1&&!available(p,k)
 const bad=mode===1&&(deviation(p,k)||fault(p,k))
 return `<button data-angle="${k}" aria-label="${label[k]} · ${mode===1&&v?.withdrawn?'已退回':missing?'缺图':tabs[mode]}"><canvas width="330" height="675" id="cv-${k}"></canvas><div><b>${label[k]}</b><small class="${missing||bad?'warn':''}">${mode===1&&v?.withdrawn?'退回 · 待重画':missing?'缺图':mode===2?'人体模型':old?'初版':fault(p,k)?'需复核':first?(k==='left45'?'补绘':'据初版'):(p.edition?'校样':'草稿')}${bad&&!fault(p,k)?' · 头高待核':''}</small></div></button>`
 }).join('')
 const missing=order.filter(k=>old?!p.originals[k]:mode===1&&!available(p,k))
 const reason=mode===1&&p.views.front?.withdrawn?'这六张是退回稿，仅供追查比例与冠饰问题，不计为可用视角。':(mode===1&&highSpread(p)?'同人六向头高极差 '+spread(p).toFixed(2)+' cm，需复查。 ':'')+(missing.length?'缺'+missing.map(k=>label[k]).join('、')+'。 ':'')+(old?'初版按原画旧尺展示，叠印时换算到本次校样的同一高度。':mode===2?'同一人体按六个方向投影，头高扣除冠帽、发髻和胡须。':[...new Set(order.map(k=>fault(p,k)).filter(Boolean))].map(t=>order.filter(k=>fault(p,k)===t).map(k=>label[k]).join('、')+' · '+t).join('　'))
 $('reason').hidden=!reason
 $('reason').textContent=reason
 order.forEach(k=>paint($('cv-'+k),p,k,'tile',mode))
}

const objectTab=()=>page==='arms'||page==='props'
function objectLink(name){
 const target=db.people.find(x=>x.name===name||name==='黄巾部众'&&x.id==='yellow-followers')
 return target?`<a class="link" href="#people/${target.id}">${esc(name)} ↗</a>`:esc(name)
}
function openObject(r){
 p=r
 const owners=(r.owners||[]).map(objectLink).join('　')
 $('inner').innerHTML=head(r.name,r.group,false,true)+`<div class="pad still">
 <div class="objectspread"><section class="triple"><div class="viewStrip">${r.images.map((a,i)=>`<button data-pic="${i}" aria-label="${a.caption}"><canvas id="prop${i}"></canvas><span>${['正面','侧面','背面'][i]}</span></button>`).join('')}</div>
 <div class="spread"><small>点选一个方向查看原尺寸</small><a class="link" href="${media(r.images[0].full)}" target="_blank" rel="noopener">完整三视图 ↗</a></div></section>
 <aside class="prose"><h3>题名依据</h3><p>${esc(r.evidence)}</p>${r.book?outside(r.book.url,r.book.name):''}
 <h3>设定边界</h3><p>${esc(r.note)}</p><p class="caption">外观为本作美术提案。素面、低彩度与磨旧程度均为画面选择。</p>
 <h3>关联人物</h3><p>${owners||'名册暂无明确归属。'}</p>
 ${r.related?.length?`<div class="caption">原册相关题名　${r.related.map(x=>esc(x.name)+' '+x.owners.map(objectLink).join(' ')).join('、')}</div>`:''}
 <details><summary>年代与配色参考</summary>${db.materials.map(x=>`<p>${outside(x.url,x.name)}<br>${esc(x.seen)}</p>`).join('')}</details></aside></div></div>`
 r.images.forEach((v,i)=>plotObj($('prop'+i),v))
}
async function plotObj(cv,x){
 const im=await load(x.full),[a,b,w,h]=x.crop
 cv.width=w;cv.height=h;cv.getContext('2d').drawImage(im,a,b,w,h,0,0,w,h)
 cv.dataset.ready='1'
}
function facePhoto(){
 picIndex=-2
 history.replaceState(null,'',linkTo(p,page)+'/face')
 const v=p.portrait
 $('image').innerHTML=head(displayName(p)+(p.views?.front?.withdrawn?' · 旧定妆退回':' · 正面定妆'),v.width+' × '+v.height,true)+`<div class="pad stage portraitStage"><div class="image-scroll"><img class="fig" id="zoom" src="${media(v.full)}" alt="${esc(v.caption)}"></div><aside><h3>${esc(p.name)}　${esc(p.alias)}</h3><p>${esc(p.face.seen)}</p>${written(p,true)}${evidenceLink(p)}<p>${esc(p.face.design)}</p><p class="caption">自然定妆 · 平视，眉间和嘴角放松。身高与头身比按全身稿校验。${hasPlumes(p)?'正面去翎，双翎见六向和尺寸图。':''}</p><a class="link" href="${media(v.full)}" target="_blank" rel="noopener">原图 · ${v.width} × ${v.height} ↗</a></aside></div>`
 if(!V.open)V.showModal()
}
function objectPic(i){
 const x=p.images[i];if(!x)return
 picIndex=i
 history.replaceState(null,'','#'+page+'/'+p.id+'/'+['front','side','back'][i])
 $('image').innerHTML=head(x.caption,'单向图',true)+`<div class="pad"><div class="image-scroll"><canvas class="fig" id="zoom"></canvas></div>
 <div class="spread"><small>点击切换原尺寸 · ${x.crop[2]} × ${x.crop[3]}</small><button class="outline" id="getProp">保存单图</button></div></div>`
 const cv=$('zoom')
 plotObj(cv,x).then(()=>{$('getProp').onclick=()=>download(cv.toDataURL(),x.caption+'.png')})
 if(!V.open)V.showModal()
}

// One source rectangle per view. No non-uniform transforms are applied to the artwork.
async function cleanPlate(cv,r,k,layout,m,entry){
 const small=layout==='tile', orig=m===0, h=orig?r.anchor.old:r.anchor.cm
 const z=h/(entry.bottom-entry.top)
 const pair=layout==='firstPair',overlay=layout==='trace'
 const first=r.originals[k], showOriginal=(pair||overlay)&&first
 const stamp=Symbol();cv.stamp=stamp
 const [im,base]=await Promise.all([load(small&&entry.thumb?entry.thumb:entry.full),showOriginal?load(first.full):null])
 if(cv.stamp!==stamp)return
 // Export at native detail. The scale is fixed to the anatomical distance.
 const s=small?4:Math.max(5,Math.ceil(1/z))
 const B=215, total=225, guide=15,slotW=98,W=guide+(pair?2:1)*slotW
 cv.width=W*s;cv.height=total*s
 const c=cv.getContext('2d',{willReadFrequently:!small});c.scale(s,s)
 c.imageSmoothingQuality='high'
 c.fillStyle='#f9f2e4';c.fillRect(0,0,W,total)
 const line=(x,y,x2,y2,color,width=.32)=>{c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 const text=(str,x,y,size,align='right',fill='#765e40')=>{c.font=size+'px Arial,"PingFang SC",sans-serif';c.fillStyle=fill;c.textAlign=align;c.fillText(str,x,y)}
 function draw(sheet,v,cx,alpha=1,thumb=false){
  const [x,y,w,t]=v.crop,scale=h/(v.bottom-v.top)
  c.save();c.beginPath();c.rect(cx-slotW/2,0,slotW,B+1.3);c.clip()
  c.globalAlpha=alpha
  c.drawImage(sheet,...(thumb?[0,0,sheet.width,sheet.height]:[x,y,w,t]),cx-w*scale/2,B-v.bottom*scale,w*scale,t*scale)
  if(!orig)placePlumes(c,r,v,k,cx,B,cv,layout)
  c.restore()
 }
 const mid=guide+slotW/2
 if(showOriginal)draw(base,first,mid)
 draw(im,entry,pair?mid+slotW:mid,overlay?.5:1,small&&entry.thumb)
 line(guide,B-210,guide,B,'#958064',.34)
 for(let i=0;i<=210;i+=small?5:1){
  const y=B-i
  line(guide-(i%10===0?4:i%5===0?2.5:1.2),y,guide,y,'#8d7155',.38)
  if(i%20===0&&Math.abs(h-i)>8)text(i,10.3,y+1.5,small?5.2:4)
 }
 text('cm',11,7,small?4.6:4)
 text(h,13,B-h+1.8,small?6:5,'right','#96361e')
 for(const value of [0,h]){
  line(guide,B-value,guide+8,B-value,'#a23d23',.66)
  line(W-8,B-value,W,B-value,'#a23d23',.66)
 }
 if(!small&&layout!=='plain'){
  for(const value of [0,h,h-r.anchor.head]){
   c.setLineDash(value===h-r.anchor.head?[1.4,1.4]:[4,2]);line(guide,B-value,W,B-value,'#8037238f',.33);c.setLineDash([])
  }
  if(entry.chin)line((pair?mid+slotW:mid)-13,B-h+(entry.chin-entry.top)*z,(pair?mid+slotW:mid)+13,B-h+(entry.chin-entry.top)*z,'#185c51',.56)
 }
 if(pair){text('初版 · 同高对照',mid,222,4.3,'center');text('高清校样',mid+slotW,222,4.3,'center')}
 if(overlay)text('初版与校样各半',mid,222,4.3,'center')
 if(entry.withdrawn)text('退回稿',W-4,10,small?6:5,'right','#9c3822')
 cv.dataset.ready='1'
}

function openCatalog(r){
 if(objectTab())return openObject(r)
 p=r
 const horse=page==='horses'
 $('inner').innerHTML=head(p.name,p.group)+`<div class="pad"><div class="split"><div class="sample">${p.images.length?`<button data-pic="0" style="width:100%"><img src="${media(p.images[0].thumb)}" alt="${esc(p.name)}"></button><small>${esc(p.images[0].caption)}</small>`:'<div class="empty">尚无独立图稿</div>'}</div><article class="prose"><h3>${esc(p.subtitle)}</h3><p>${esc(p.evidence)}</p><p>${esc(p.design)}</p><div class="note">${esc(p.limits)}</div>${horse?metEntry(p):''}${horse?p.sources.map(z=>`<p>${outside(z.url,z.title)}</p>`).join(''):(p.owners||[]).map(name=>db.people.find(x=>x.name===name)).filter(Boolean).map(x=>`<a class="link" href="#people/${x.id}">${esc(x.name)}</a>　`).join('')}</article></div>
 ${p.images.length>1?`<h3>资料对照</h3><div class="samples">${p.images.slice(1).map((x,i)=>sample(x,i+1)).join('')}</div>`:''}
 ${p.images.filter(x=>x.credit).map(x=>`<p class="caption prose">${outside(x.source,x.credit)}　${outside(x.licenseURL,x.license)}</p>`).join('')}</div>`
}
let picIndex=-1
function picture(i){
 if(objectTab())return objectPic(i)
 picIndex=i;const x=p.images[i]
 if(!x)return
 $('image').innerHTML=head(p.name,x.caption,true)+`<div class="pad"><div class="image-scroll"><img class="fig" id="zoom" src="${media(x.crop?x.thumb:x.full)}" alt="${esc(x.caption)}"></div><div class="spread"><span>${esc(x.caption)}</span><a class="link" href="${media(x.full)}" target="_blank" rel="noopener">整张图版 ↗</a></div>${x.credit?`<p class="prose">${outside(x.source,x.credit)}　${outside(x.licenseURL,x.license)}</p>`:''}</div>`
 if(!V.open)V.showModal()
}

function openAngle(k){
 slot=k;picIndex=-1
 const a=art(p,k),v=mode===0?p.originals[k]:mode===2?null:a
 const record=check(p,k),headHeight=p.anchor.head
 const hasFirst=mode===1&&p.originals[k]
 const layouts=mode===2?[['mix','人体模型']]:[['plain','净稿'],...(hasPlumes(p)?[['bare','去翎校形']]:[]),...(hasFirst?[['firstPair','初版对照'],['trace','叠看初版']]:[]),['both','人体对照'],['mix','叠加人体']]
 if(!layouts.some(([k])=>k===modelMix))modelMix=layouts[0][0]
 $('image').innerHTML=head(displayName(p)+' · '+label[k],mode===2?'模型':tabs[mode]+'对照',true)+`<div class="pad"><div class="stage"><div class="image-scroll study"><canvas class="fig" id="inspection" width="975" height="1125" aria-label="点击按原像素放大"></canvas></div>
 <aside><div class="switch">${buttons(layouts,modelMix,'data-mix')}</div>
 <h3>${mode===0?p.anchor.old:p.anchor.cm} cm　<small>目标头高 ${headHeight.toFixed(1)} cm</small></h3>
 <p id="verdict"></p>${mode===1&&hasPlumes(p)?`<p class="caption">${modelMix==='bare'?'已隐去双翎，仅对照面貌与颅顶。':plumeCaption(k)} ${hypothesis(p)}</p>`:''}${k==='front'&&mode===1&&p.frame?`<details><summary>整身比例读数</summary>${statsText(p)}</details>`:''}${v?.full?`<p class="caption">取景 ${v.crop[2]} × ${v.crop[3]} px　·　点击图稿放大 ${mode===1&&p.edition==='first'?'<a class="link" target="_blank" rel="noopener" href="'+media(v.full)+'">查看原图 ↗</a>':''}</p>`:''}
 ${written(p,true)}<p>${esc(v?.full?v.remark:mode===2?'用于核对角度、头高、肩线与足底。':'尚缺该角度的独立立姿。')}</p><p class="warn">${esc(v?.issue)}</p>
 ${mode===1&&v?.full?`${reviewPanel(p,k)}<details id="edit"><summary>校正标点</summary><small>拖动滑块调整裁切框内的像素位置。标点仅保存于本机。</small>${[['top','颅顶'],['chin','下颏'],['bottom','脚底']].map(([field,t])=>`<p><label>${t} <input type="range" id="mark-${field}" min="0" max="${v.crop[3]}" value="${v[field]??Math.round(v.top+(v.bottom-v.top)*headHeight/p.anchor.cm)}"><output id="value-${field}"></output></label></p>`).join('')}<button class="outline" id="save">保存标点</button> <button class="outline" id="restore">恢复初值</button></details>
 <p><label>检查结果　<select id="local">${options([['',a.withdrawn?'已退回 · 待重画':'保留候选'],['角度有误','角度有误 · 计缺图'],['头部过大','头部过大 · 计缺图'],['头部过小','头部过小 · 计缺图'],['体态有误','体态有误 · 计缺图'],['衣装有误','衣装有误 · 计缺图']],record.reject)}</select></label></p><small>此处标记仅影响本机，可从缺图清单导出。</small>`:''}
 <div class="row" style="margin-top:16px"><button class="solid" id="download">保存对照图</button>${v?.full?'<button class="outline" id="single">单图带尺</button>':''}</div></aside></div></div>`
 if(!V.open)V.showModal()
 if(mode===1&&a.withdrawn){
   $('download').hidden=true
   if($('single'))$('single').hidden=true
   $('verdict').insertAdjacentHTML('beforebegin',evidenceLink(p))
 }
 function refresh(){
 const val=measured(p,k)
 $('verdict').textContent=mode!==1?'按侧边厘米尺比较。':val?'估计头高 '+val.toFixed(1)+' cm，约 '+(p.anchor.cm/val).toFixed(2)+' 头身。'+(deviation(p,k)?'与目标相差超过 1.5 cm，待复核。':'仍需核对服装和角度。'):'未独立量取下颏。虚线为目标位置。'
 paint($('inspection'),p,k,modelMix,mode)
 }
 refresh()
 if($('local')){
 installChecks(p,k)
 document.querySelectorAll('[data-test]').forEach(el=>{el.onchange=()=>{
   const reviewed=[...document.querySelectorAll('[data-test]:checked')].map(item=>item.dataset.test)
   review[key(p,k)]={...check(p,k),reviewed};storeReview()
   document.querySelector('.reviewFold summary').textContent='逐项检查 · '+reviewed.length+' / '+specs.rules.length
 }})
 $('local').onchange=e=>{review[key(p,k)]={...check(p,k),reject:e.target.value,reviewed:[],laws:{}};storeReview();fillAngles();draw();openAngle(k)}
 const vals=()=>Object.fromEntries(['top','chin','bottom'].map(f=>[f,+$('mark-'+f).value]))
 for(let f of ['top','chin','bottom'])$('mark-'+f).oninput=()=>{
 const marks=vals();$('value-'+f).textContent=marks[f]
 if(marks.top<marks.chin&&marks.chin<marks.bottom&&marks.bottom-marks.top>=(v.bottom-v.top)*.8){
 const old=review[key(p,k)];review[key(p,k)]={...record,marks};refresh();review[key(p,k)]=old
 }}
 $('save').onclick=()=>{const marks=vals();if(marks.top>=marks.chin||marks.chin>=marks.bottom||marks.bottom-marks.top<(v.bottom-v.top)*.8)return alert('请按颅顶、下颏、脚底从上到下标记，勿截短身体。');review[key(p,k)]={...check(p,k),marks,reviewed:[],laws:{}};storeReview();fillAngles();draw();openAngle(k)}
 $('restore').onclick=()=>{review[key(p,k)]={...check(p,k),marks:null,reviewed:[],laws:{}};storeReview();fillAngles();draw();openAngle(k)}
 }
}


function download(url,name){
 const a=document.createElement('a');a.href=url;a.download=name;a.click()
}
async function output(kind){
 if(p.views?.front?.withdrawn&&mode===1&&kind!=='template')return
 if(kind==='download')return captioned($('inspection'),displayName(p)+'-'+label[slot]+'-对照.png')
 const single=kind==='single',model=kind==='template'
 const keys=single?[slot]:order,sheets=await Promise.all(keys.map(async k=>{
 const cv=document.createElement('canvas');await paint(cv,p,k,'export',model?2:mode);return cv
 }))
 const canvas=document.createElement('canvas')
 const H=Math.max(...sheets.map(v=>v.height))
 const W=Math.ceil(Math.max(...sheets.map(v=>H*v.width/v.height)))
 canvas.width=W*keys.length;canvas.height=H+80
 const c=canvas.getContext('2d');c.fillStyle='#faf6eb';c.fillRect(0,0,canvas.width,canvas.height)
 sheets.forEach((s,i)=>{const width=H*s.width/s.height;c.drawImage(s,i*W+(W-width)/2,0,width,H);c.fillStyle='#323126';c.font='25px serif';c.textAlign='center';c.fillText(p.name+' · '+label[keys[i]]+' · '+(model?'模型':tabs[mode]),(i+.5)*W,canvas.height-25)})
 captioned(canvas,displayName(p)+'-'+(single?label[slot]:'六向')+'-'+(model?'模型':tabs[mode])+'.png')
}
function captioned(image,name){
 const obj=p.writing
 const cv=document.createElement('canvas')
 const wide=image.width>2000
 const box=wide?image.width:590
 const ctx=cv.getContext('2d'),size=wide?36:23
 const blocks=[displayName(p)+'　·　'+p.anchor.cm+' cm 校样　·　目标头高 '+p.anchor.head.toFixed(1)+' cm',obj.source+'　'+obj.text,obj.info?obj.info.source+'　'+obj.info.text:'','对图　'+obj.check,hasPlumes(p)?'双翎　'+db.plume.version+'　'+db.plume.measure+' 单根 '+db.plume.length+' cm，六向共用。来源为万全《小宴》的戏曲造型。':'','衣饰　'+p.costume.seen+' '+p.costume.change,'面貌　'+p.face.seen,'校阅稿　冠帽、胡须及背面遮挡处为估测，身高是项目美术值。',...[...specs.laws,...specs.rules].map(q=>q.title+'　'+q.detail)].filter(Boolean)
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
 const rows=[['人物','角色编号','视角','校样厘米','目标头高','候选图','旧原画','头高估计','比例检查','问题','颅顶px','下颏px','脚底px','衣饰意见','面貌核对','原书','情境或原典描述','校验要点','来源链接','辅助原典','辅助描述','辅助链接','时期','图上头身比','目标头身比','六向头高极差 cm','含头饰最高点 cm','冠饰版本','单根长 cm','冠饰说明','与关羽身高差 cm','判定说明','校样图版','关羽和赵云','人物三条铁律',...specs.laws.map(q=>q.title),...specs.laws.map(q=>q.title+'要求'),'耳廓外宽 cm','腰带离地 cm','指尖离地 cm','膝位离地 cm',...testColumns(),...specs.rules.map(q=>q.title+'要求')]]
 for(const x of subset)for(const k of order){
 const a=art(x,k)
 rows.push([x.name,x.id,label[k],x.anchor.cm,x.anchor.head,x.views[k]?.withdrawn?'退回重画':available(x,k)?'有':'缺',x.originals[k]?'有':'缺',measured(x,k)?.toFixed(2),measured(x,k)?(deviation(x,k)||highSpread(x))?'偏差待核':'已量':'待标点',fault(x,k),a.top,a.chin,a.bottom,x.costume.level+' · '+x.costume.change,x.face.design,x.writing.source,x.writing.text,x.writing.check,x.writing.url,x.writing.info?.source,x.writing.info?.text,x.writing.info?.url,x.phaseName,measured(x,k)?(x.anchor.cm/measured(x,k)).toFixed(2):'',(x.anchor.cm/x.anchor.head).toFixed(2),spread(x)?.toFixed(2),peakHeight(x,k)?.toFixed(2),...(hasPlumes(x)?[db.plume.version,db.plume.length,plumeCaption(k)]:['','','']),x.anchor.cm-db.people.find(v=>v.id==='guan').anchor.cm,a.remark,a.full,specs.pair.why,gateFor(x),...specs.laws.map(q=>({pass:'已对照',reject:'退回'})[check(x,k).laws?.[q.id]]||'待核'),...specs.laws.map(q=>q.detail),...['width','belt','fingers','knee'].map(v=>k==='front'?frameStats(x)[v]?.toFixed(2):''),...testValues(x,k),...specs.rules.map(q=>q.detail)])
 }
 const url=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(row=>row.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
 download(url,'斗武三国-六向检查.csv');setTimeout(()=>URL.revokeObjectURL(url),3000)
}
function route(){
 const [target,id,...path]=location.hash.slice(1).split('/')
 const tab=Object.hasOwn(titles,target)?target:'people'
 if(V.open)V.close()
 if(tab!==page){if(D.open)D.close();page=tab;reset();window.scrollTo(0,0)}
 const src=(db[tab]||db.people).find(x=>x.id===id)
 if(!src){if(D.open)D.close();p=null;return}
 const row=path[0]==='jingzhou'&&src.alternate?withAlternate(src)[1]:src
 const k=path[row===src?0:1],old=path.at(-1)==='old'
 if(p?.id!==id||p?.phase!==row.phase||!D.open){mode=row.edition==='first'&&(old||$('filter').value==='archive')?0:1;modelMix='plain'}
 if(old)mode=0
 if(row.anchor)openPerson(row);else openCatalog(row)
 if(!D.open)D.showModal()
 D.scrollTop=0
 if(Object.hasOwn(label,k)&&row.anchor)openAngle(k)
 if(k==='face'&&row.portrait)facePhoto()
 if(k==='plume'&&hasPlumes(row))plumePage()
 if(k==='crown'&&hasPlumes(row))showEvidence('crown',path[1])
 if(k==='headwear'&&row.faction==='黄巾')showEvidence('headwear',path[1]||row.id)
 if(k==='met-44410'&&tab==='horses')showEvidence('met-44410',path[1])
 if(objectTab()&&['front','side','back'].includes(k))objectPic(['front','side','back'].indexOf(k))
}
function closeDialog(){
 if(V.open){V.close();history.replaceState(null,'',linkTo(p,page));return}
 D.close();p=null;history.replaceState(null,'','#'+page)
 returnTarget?.focus({preventScroll:true})
}
function move(by){
 if(V.open){
 if(picIndex===-4)return stepEvidence(by)
 if(picIndex===-3){changePlume(order[(order.indexOf(plumeAngle)+by+6)%6]);return}
 if(picIndex===-2){
  const list=peopleByEdition().filter(x=>x.portrait)
  const i=list.findIndex(r=>linkTo(r)===linkTo(p))
  location.hash=linkTo(list[(i+by+list.length)%list.length],page)+'/face'
  return
 }
 if(picIndex>=0)return picture((picIndex+by+p.images.length)%p.images.length)
 let k=order[(order.indexOf(slot)+by+6)%6]
 history.replaceState(null,'',linkTo(p,page)+'/'+k+(mode===0?'/old':''));openAngle(k);return
 }
 if(!p||!D.open)return
 let loop=subset.length&&subset.some(r=>r.id===p.id)?subset:db[page]||db.people
 let ix=loop.findIndex(r=>linkTo(r)===linkTo(p))
 if(ix===-1)ix=loop.findIndex(r=>r.id===p.id)
 location.hash=linkTo(loop[(ix+by+loop.length)%loop.length],page)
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
 const b=e.target.closest('button,#zoom,#inspection');if(!b)return
 const d=b.dataset
 if('close'in d)return closeDialog()
 if('move'in d)return move(+d.move)
 if('clear'in d)return reset()
 if(d.group){group=d.group;document.querySelectorAll('[data-group]').forEach(g=>{g.classList.toggle('active',g===b);g.setAttribute('aria-pressed',g===b)});return draw()}
 if(d.id){returnTarget=b;location.hash=page+'/'+d.id;return}
 if('mode'in d){mode=+d.mode;openPerson(p);return}
 if('face'in d)return facePhoto()
 if('openFront'in d){mode=1;d.angle='front'}
 if(d.angle){history.replaceState(null,'',linkTo(p,page)+'/'+d.angle+(mode===0?'/old':''));return openAngle(d.angle)}
 if('pic'in d)return picture(+d.pic)
 if('mix'in d){modelMix=d.mix;return openAngle(slot)}
 if(b.id==='zoom'||b.id==='inspection')return b.classList.toggle('zoom')
 if(b.id==='facelink'){
 const box=$('portraits')
 if(box.open)box.scrollIntoView({block:'start'})
 else{box.dataset.goto='1';box.open=true}
 return
}
 if(b.id==='export')return csv()
 if(['strip','template','single','download'].includes(b.id))return output(b.id)
})
route()
