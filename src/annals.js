// Storage keeps engine stages stable. The ordered reading sequence is independent.
const Annals=(()=>{
const C=typeof module!=='undefined'?require('./chronicle'):Chronicle;
const sources=typeof module!=='undefined'?require('./annal-sources'):AnnalSources;
const first=C.first;
function rival(title,look,pattern,hp=145,trait=''){
 return {title,look,pattern,hp,trait};
}
const extra=[
{name:'三英战吕布',date:'初平元年',place:'司隶 · 虎牢关',panel:0,site:'虎牢',label:[33,0],
 intro:'关东诸侯会兵讨董。华雄压到营前，刘备与关、张闻鼓出阵。先解围，再会关下的飞将。',after:'吕布收骑退入关中。诸侯各怀异志，刘备转依公孙瓒，后相徐州。吕布夺下邳，及曹军围城，徐州又易其主。',line:'诸侯营中，还有谁敢上前！',
 zones:'盟营 汜水 前哨 关道 辕门 虎牢',waves:'lg g as el sg *',scene:'scene0',chief:'吕布',officer:'boss',plan:'ride:辕门驰突 sweep:画戟横江|leap:飞将越阵 twincut:双回戟',trait:'alliance',
 captains:{1:[rival('华雄','yan','quake:搦战|press:夺营',180)]}},
{name:'白马解围',date:'建安五年',place:'东郡 · 白马',panel:1,site:'白马',label:[22,-18],
 intro:'刘备在袁绍营中，关羽暂从曹操。白马被围，关羽望见颜良麾盖，须穿过卫队打开渡口。',after:'颜良阵亡，白马围解。关羽自觉已报曹公厚遇，封存赏赐，遣书告辞，往寻刘备。',line:'麾盖所在，便是河北前军！',
 zones:'河堤 渡津 苇岸 前垒 中军 麾盖',waves:'ag sl gg as e *gg',scene:'scene-scroll-2',biome:1,chief:'颜良',officer:'yuan',trait:'standard',plan:'twincut:麾下连斩 press:逼河|dash:突围 twincut:横刀回阵'},
{name:'千里走单骑',date:'建安五年',place:'中原 · 五关至古城',panel:4,site:'洛阳',label:[-54,-12],
 intro:'关羽护家眷出许都。每清一处关口，便发信放行后车。前路渺茫，古城鼓声却似故人。',after:'蔡阳倒在阵前，张飞疑心尽释，兄弟相认。另据云别传，刘备在邺与赵云重会，同帐叙旧。',line:'古城城下，今日要分胜负！',
 zones:'东岭关 洛阳 汜水关 荥阳 滑州渡 古城',waves:'l g s la g *',scene:'scene3',fields:['scene3','scene-scroll-10','scene0','scene-scroll-4','scene-scroll-2','scene-scroll-10'],chief:'蔡阳',officer:'yuan',trait:'drums',plan:'dash:催鼓 sweep:回斩|twincut:连鼓扑阵',
 captains:{0:[rival('孔秀','jie','gate:闭关|lunge:拒道',114)],1:[rival('韩福','huang','shoot:遥应|shoot:引弦',92),rival('孟坦','dao','flank:诱追|dash:返骑',103)],2:[rival('卞喜','liao','call:伏兵|volley:飞袭',108)],3:[rival('王植','ren','brace:守驿|press:逼舍',122,'embers')],4:[rival('秦琪','li','ride:锁渡|counter:拒舟',138)]}},
{name:'义释严颜',date:'建安十八至十九年',place:'巴郡 · 江州',panel:2,site:'江州',label:[20,22],
 intro:'刘备进围雒城，张飞溯江西上。巴郡太守严颜守江州，须破其守势，生擒主将。',after:'严颜挺立帐下，至死不屈。张飞壮其言，亲解其缚，待以上宾之礼。江州既定，援军西上。',line:'我州但有断头将军，无降将军！',
 zones:'舟岸 石梁 竹道 郡垒 城曲 江州',waves:'as sg al s e *',scene:'scene-scroll-9',chief:'严颜',officer:'ren',trait:'capture',resolve:'解缚释严颜',plan:'brace:坚壁 counter:还击|gate:守江州 sweep:出垒'},
{name:'葭萌战马超',date:'建安十九年',place:'益州 · 葭萌',panel:5,site:'葭萌',label:[-51,-40],
 intro:'马超潼关败后辗转汉中。演义写他来争葭萌，张飞请战，刘备在关上观阵，盼能结识西凉豪杰。',after:'两骑挑灯罢斗，刘备遣人通意。史载马超在成都被围时来归，西凉部众将到城北。',line:'关上点灯，你我再战一阵！',
 zones:'山驿 西麓 暮关 夜哨 灯阵 葭萌',waves:'gl sa eg s al *',scene:'scene3',chief:'马超',officer:'ma',trait:'gallop',resolve:'挑灯罢斗',plan:'ride:西凉驰阵 flank:回辔|dash:踏沙回锋 lunge:追灯'},
{name:'宕渠破张郃',date:'建安二十至二十一年',place:'巴西 · 宕渠',panel:3,site:'宕渠',label:[34,0],
 intro:'张郃徙巴西百姓往汉中，张飞与之相拒五十余日。别军已绕山侧，待前后军隔断，山口合围。',after:'张郃弃马缘山而走，率余众退回南郑。巴西得安，刘备得以向汉中进军。',line:'山路只容一队，传令后军跟上！',
 zones:'巴西 山径 别道 石峡 隘口 宕渠',waves:'ls ga e aa gs *',scene:'scene-scroll-11',chief:'张郃',officer:'li',trait:'ravine',resolve:'弃马遁山',event:'rocks',plan:'flank:换道 counter:回阵|lunge:穿隘 flank:争山口'}
];
Object.values(extra[2].captains).flat().forEach((r,i)=>r.gateFace=i);
const unit={l:'levy',g:'guard',a:'archer',s:'retainer',e:'elite'};
extra.forEach((s,i)=>{
 s.battleScene=s.scene;s.scene=s.scene.replace('scene-scroll-','chronicle-');s.biome??=0;s.number=[2,3,4,9,9,10][i];s.portrait=-1;s.boss=s.officer;s.chiefs=[s.boss];s.extras=[...new Set(Object.values(s.captains||{}).flat().map(r=>r.look))];s.zones=s.zones.split(' ');s.waves=s.waves.split(' ').map(w=>Array.from(w,k=>unit[k]||s.boss));s.backup=s.waves.map(()=>[]);s.origins=s.zones.map((_,j)=>j*690);s.reward=500+s.number*100;s.events=[s.intro.split('。')[1],s.line];s.story=s.intro;s.marks=[0,1,3];s.en=s.name;
 s.map={site:s.site,labelX:s.label[0],labelY:s.label[1]};
});
const stages=C.chapters.map(s=>({...s,map:{...s.map}})).concat(extra);
Object.assign(stages[0],{
 captains:{2:[rival('邓茂','dao','brace:架兵拒路 quake:举斧当关|lunge:抢步压阵 quake:奋力一劈',138,'vanguard')]},
 events:['邓茂领黄巾前锋拦住田陌。','鼓声一到，黄巾后队便会驰援营栅。'],
 after:'邓茂、程远志相继败阵。土桥通了，乡亲们得以回村。六年后，关东诸侯起兵讨董，刘关张再度并骑，直赴虎牢关。'
});
Object.assign(stages[1],{name:'下邳诛车胄',after:'车胄败亡，刘备复据徐州。曹军东来，刘备北投袁绍，关羽暂留曹营，兄弟自此分途。'});
Object.assign(stages[2].map,{labelX:50,labelY:-7});Object.assign(stages[8].map,{labelX:-42,labelY:-8});
stages[2].after+='刘备三顾诸葛亮于隆中，问计荆益。';
stages[4].trait='bridge';
stages[5].intro='刘备遣使联孙权，周瑜统军，黄盖率火船先发。夺栈桥接应吴军，截住文聘的后队。';
Object.assign(stages[7],{chief:'黄忠',officer:'huang',boss:'huang',chiefs:['huang'],extras:['jie'],portrait:-1,panel:6,trait:'mercy',resolve:'收弓相敬',plan:'shoot:引弓 shoot:鸣弦|shoot:连珠',captains:{3:[rival('杨龄','jie','lunge:请战|sweep:挑帘',160)]},waves:[...stages[7].waves.slice(0,-1),['huang']],line:'关将军，今日还你不杀之恩！',events:['杨龄出城请战。','城上弓声响，黄忠亲自来迎。'],after:'两将惜才，各留余地。魏延救下黄忠，长沙归附。黄忠愿随刘备西行，魏延之名也传到军中。'});
stages[6].after='演义写关羽念旧，放曹操北还。史载曹军由华容泥道撤离。刘备转而南取荆州诸郡。';
stages[10].after='黄忠乘高下击，夏侯渊阵亡。刘备遂有汉中。秋，群下推刘备为汉中王，魏延受命镇汉中。';
const order=[0,11,1,12,13,2,3,4,5,6,7,8,14,15,9,16,10];
const chapters=order.map((id,i)=>{
 const s=stages[id],q=sources[id];Object.assign(s,q,{index:i,stage:id+first,episode:q.goal,story:s.intro});Object.assign(s.map,{lon:q.lon,lat:q.lat});return s;
});
const prelude={...extra[1],name:'潼关争渡',place:'关中 · 潼关',date:'建安十六年',en:'TONG PASS',index:null,number:9,stage:29,panel:null,
 intro:'马超与关中诸将起兵拒曹。曹操北渡，许褚护主争舟。此时马超尚未归刘备。',goal:'追至北渡，迫退虎卫',after:'许褚护曹操渡河，关中诸军终因离间而败。马超辗转依张鲁，始有葭萌相会之事。',grade:'史传与演义',note:'许褚护渡见史传，阵前较武取演义',eventId:'EV-211-tongguan',siteId:'LOC-tongguan',focus:'马超',map:{site:'潼关',lon:110.3,lat:34.6},
 chief:'许褚',officer:'warden',boss:'warden',chiefs:['warden'],trait:'ferry',resolve:'护主北渡',plan:'leap:虎跃 quake:撼岸|brace:护舟 quake:断流',
 zones:'潼关 河滩 沙嘴 津道 芦岸 北渡'.split(' '),waves:'lg s ga la e *'.split(' ').map(w=>Array.from(w,k=>unit[k]||'warden')),line:'舟至河心，再无追路！',events:['关中骑军已到津道。','许褚殿后，渡舟正在离岸。']};
prelude.story=prelude.intro;stages.push(prelude);
const stageAt=i=>chapters[i]?.stage,index=stage=>stages[stage-first]?.index??-1;
const joins={guan:-1,zhang:-1,zhao:13,huang:7,wei:8,ma:9};
function profile(v){
 const old=C.profile(v),modern=v?.version===2;
 const done=modern?order.filter(n=>Array.isArray(v.done)&&v.done.includes(n)):order.filter(n=>n<old.cleared);
 const frontier=order.findIndex(n=>!done.includes(n));
 const legacy=modern?C.profile({cleared:v.legacy}).cleared:old.cleared;
 return {...old,version:2,done,legacy,cleared:frontier<0?order.length:frontier,wei:done.includes(8)&&v?.wei===true};
}
const unlocked=(p,i)=>chapters[i]&&(i<=p.cleared||p.done.includes(order[i])||p.legacy>0&&order[i]===p.legacy&&p.legacy<11);
const canFree=p=>p.done.length>0;
const stationed=(id,i)=>id==='guan'&&i>=11?'留镇荆州':'';
const recruited=p=>C.ids.filter(id=>joins[id]<0||(p.done.includes(joins[id])||id==='zhao'&&p.legacy>=2)&&(id!=='wei'||p.wei));
function available(p,i,free=false){if(!unlocked(p,i)||free&&!p.done.includes(order[i]))return [];return recruited(p).filter(id=>free||order.indexOf(joins[id])<i&&!stationed(id,i));}
function settle(p,i,score,hero,convoy,free=false){
 if(!available(p,i,free).includes(hero))return p;
 return profile({...p,hero,done:[...p.done,order[i]],wei:p.wei||order[i]===8&&convoy,score:p.done.includes(order[i])?p.score:score+chapters[i].reward});
}
return {first,chapters,stages,prelude,stageAt,index,profile,canFree,available,recruited,settle,stationed,hints:{...C.hints,wei:'第十二回「进兵西川」· 接应粮队并通关',zhao:'通关「千里走单骑」后邺城重会'}};
})();
if(typeof module!=='undefined')module.exports=Annals;
