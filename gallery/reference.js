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

