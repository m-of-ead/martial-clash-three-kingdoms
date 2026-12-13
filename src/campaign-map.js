// A regional itinerary. Coordinates locate story sites, including the disputed Huarong corridor.
const CampaignMap=(()=>{
 const W=730,H=505;
 const point=(lon,lat)=>[Math.round(23+(lon-101)*39),Math.round(17+(40.8-lat)*33)];
 const project=coords=>coords.map(([lon,lat])=>point(lon,lat).join(',')).join(' ');
 const rivers=[
  [[102.6,35.9],[103.7,36.1],[104.7,36.9],[106.2,38.3],[106.8,40.3],[108.9,40.6],[111.1,40.1],[111,38.9],[110.6,37.2],[110.4,35.9],[110.3,34.6],[111.4,34.8],[112.6,34.9],[113.6,34.9],[114.4,35.35],[115.4,35.8],[116.3,36.6],[117.4,37.1],[118.2,37.8]],
  [[102.9,26.5],[103.7,28.5],[104.7,28.8],[105.5,28.9],[106.5,29.6],[107.4,29.7],[108.4,30.8],[109.5,31.0],[110.4,31.0],[111.3,30.7],[111.7,30.3],[112.4,30.3],[112.9,29.8],[113.1,29.5],[113.6,29.9],[114.3,30.6],[114.9,30.4],[115.4,30.1],[116.3,29.7],[117.1,30.2],[117.8,30.9],[118.4,31.3]],
  [[106.6,33.15],[107.1,33.08],[107.8,33.25],[108.9,32.7],[110.1,32.8],[111.2,32.5],[112.15,32.0],[112.3,31.45],[112.7,30.75],[113.45,30.55],[114.3,30.6]],
  [[104.0,31.5],[103.6,31.0],[103.8,30.5],[103.7,29.6],[104.7,28.8]],
  [[105.7,32.6],[105.7,32.3],[105.9,31.6],[106.1,31.1],[106.1,30.5],[106.5,29.6]],
  [[112.4,26.6],[112.8,27.4],[113.0,28.2],[112.9,28.9],[113.1,29.5]]];
 const lettering=[['幽 州',114.0,39.6],['冀 州',116.8,37.1],['豫 州',115.0,34.2],['徐 州',117.6,34.1],['荆 州',110.2,29.1],['益 州',103.5,31.9],['秦 岭',107.9,34.0],['汉 水',109.2,32.55],['大 江',115.6,29.7],['河 水',112.7,35.4],['江 东',117.1,28.4]];
 const crests=[[103.4,34.0,5],[105.5,34.0,9],[107.7,34.1,8],[109.7,33.9,5],[104.5,32.5,5],[107.1,31.8,7],[109.0,31.6,6],[112.8,38.1,8],[112.5,36.7,5],[109,28.2,6]];
 function terrain(){
  const water=rivers.map((r,i)=>'<polyline class="map-water" stroke-width="'+(i<2?3.5:2)+'" points="'+project(r)+'"/>').join('');
  const names=lettering.map(([name,lon,lat])=>{const [x,y]=point(lon,lat);return '<text class="map-land" x="'+x+'" y="'+y+'">'+name+'</text>'}).join('');
  const hills=crests.map(([lon,lat,n],k)=>{const [x,y]=point(lon,lat);let d='';for(let i=0;i<n;i++){const a=x+9*i,b=y+4*Math.sin(i+k),h=5+(i*7+k)%9;d+='M'+(a-8)+' '+b+'l8 -'+h+' 10 '+h+'m-10 -'+h+' 3 '+(h*.8)+' ';}return '<path class="map-hills" d="'+d+'"/>'}).join('');
  return water+hills+names;
 }
 function render(el,chapters,index,buttons,choose){
  const s=chapters[index],m=s.map,source=buttons[index];
  const route=project(chapters.map(c=>[c.map.lon,c.map.lat]));
  const line=chapters.slice(0,index+1).map(c=>point(c.map.lon,c.map.lat).join(' '));
  const journey=index&&!matchMedia('(prefers-reduced-motion:reduce)').matches?'<circle r="5" fill="#b02515"><animateMotion dur="1.4s" fill="freeze" path="M'+line.at(-2)+'L'+line.at(-1)+'"/></circle>':'';
  const sites=chapters.map((c,j)=>{
   const [x,y]=point(c.map.lon,c.map.lat),a=x+c.map.labelX,b=y+c.map.labelY;
   return '<g><path d="M'+x+' '+y+' L'+a+' '+b+'" stroke="#604a39"/><circle cx="'+x+'" cy="'+y+'" r="3" fill="#954a30"/></g>';
  }).join('');
  el.innerHTML='<div class="map-scroll"><div class="map-paper"><svg viewBox="0 0 '+W+' '+H+'" aria-hidden="true">'+terrain()+'<polyline class="map-trail" opacity=".3" points="'+route+'"/><polyline class="map-trail" points="'+line.join(' ')+'"/>'+sites+journey+'</svg><div class="map-compass">北 ▲</div><div class="map-title">汉末诸州行军图</div></div></div><article class="map-info"><small></small><h3></h3><p class="map-place"></p><p class="map-story"></p><label>查阅回目 <select></select></label><button class="secondary map-deploy"></button></article>';
  const paper=el.querySelector('.map-paper'),select=el.querySelector('select');
  for(const [j,c] of chapters.entries()){
   const [x,y]=point(c.map.lon,c.map.lat),b=document.createElement('button');
   b.className='map-pin';b.dataset.pin=j;b.dataset.state=buttons[j].dataset.state;
   b.style.left=(x+c.map.labelX)/W*100+'%';b.style.top=(y+c.map.labelY)/H*100+'%';
   b.textContent=c.map.site;b.setAttribute('aria-pressed',String(j===index));b.setAttribute('aria-label',buttons[j].getAttribute('aria-label')+'，'+c.map.site);
   b.onclick=()=>choose(j);paper.append(b);select.add(new Option(c.name,j));
  }
  select.value=String(index);select.onchange=()=>choose(Number(select.value));
  el.querySelector('.map-info small').textContent=s.date;
  el.querySelector('h3').textContent=s.name;el.querySelector('.map-place').textContent=s.place+'　·　对阵 '+s.chief;
  el.querySelector('.map-story').textContent=s.event==='convoy'?s.intro+' 西川援粮：在粮关击败截粮先锋，再破张任，魏延便可入队。':s.intro;
  const story=document.createElement('p');story.className='map-source';story.textContent=s.focus+' · '+s.goal+'。'+s.grade+' · '+s.note+'。地望'+s.precision+'。';
  el.querySelector('.map-story').after(story);
  if(s.trait==='drums'){
   const roll=document.createElement('div');roll.className='gate-roll';roll.setAttribute('aria-label','五关守将');
   for(const [z,foes] of Object.entries(s.captains))for(const f of foes){
    const n=f.gateFace,fig=document.createElement('figure');fig.title=s.zones[z]+' · '+f.title;
    fig.innerHTML='<i aria-hidden="true" style="background-position:'+n%3*50+'% '+(n>=3?100:0)+'%"></i><b>'+f.title+'</b><small>'+s.zones[z]+'</small>';roll.append(fig);
   }
   story.after(roll);
  }
  if(s.interludes){
   const notes=document.createElement('details');notes.className='map-notes';notes.innerHTML='<summary>军中纪事 · '+s.interludes.length+' 则</summary>';
   const detail=document.createElement('p');detail.setAttribute('aria-live','polite');
   const stamp=document.createElement('span');stamp.className='chron-stamp';stamp.hidden=true;paper.append(stamp);
   for(const n of s.interludes){
    const b=document.createElement('button');b.textContent=n.name;
    b.onclick=()=>{const known=Number.isFinite(n.lon)&&Number.isFinite(n.lat);stamp.hidden=!known;
     if(known){const [x,y]=point(n.lon,n.lat);stamp.style.left=x/W*100+'%';stamp.style.top=y/H*100+'%';}
     const tag=({'B':'史传','B-注':'裴注','B+D':'史传与演义','D':'演义'})[n.grade]||n.grade;
     detail.textContent=n.era+' · '+n.site+'（'+n.precision+'） · '+tag+'。'+n.detail;};
    notes.append(b);
   }
   notes.append(detail);notes.ontoggle=()=>{if(notes.open)notes.querySelector('button').click();else stamp.hidden=true};story.after(notes);
  }
  const deploy=el.querySelector('.map-deploy');deploy.disabled=source.disabled;
  deploy.textContent=source.disabled?source.title.split(' · ').at(-1):s.event==='convoy'?'点将 · 西川援粮 →':'点将出征 →';deploy.onclick=()=>source.click();
  const note=document.createElement('p');note.className='map-note';note.textContent='朱线表示故事次序。地点取近似方位，五关仅标洛阳，古城未定位，华容道示撤军区域。';el.append(note);
 }
 return {render};
})();