// Story indices are relative to the new timeline. Legacy stage and save indices stay stable.
const Chronicle=(()=>{
const first=12;
const chapters=[
 {name:'涿郡破黄巾',en:'YELLOW TURBANS',date:'中平元年',place:'幽州 · 涿郡',biome:0,
  intro:'张角起兵，黄巾将程远志率军进犯涿郡。刘备与关羽、张飞初领乡勇，沿田陌迎战。',zones:'乡亭 粮场 田陌 土桥 烽堠 围栅',
  events:['乡道已空，黄巾前队正从粮场压来。','程远志亲率后队，黄巾旗已过土桥。'],line:'黄巾列阵！随我迎上涿郡义军。',after:'围栅开了。乡民已沿渠避走，义军守住了回村的路。',boss:'程远志',officer:'yan',skin:'levy',plan:'quake:当头劈 call:聚众|sweep:扫阵 flank:绕栅',waves:'ll ggl/l ag lg/ll ss *g',marks:[0,1,4]},
 {name:'邺城会子龙',en:'THE NORTHERN ROAD',date:'建安四至五年',place:'徐州 → 河北 · 邺',biome:1,
  intro:'刘备还军徐州。刺史车胄守下邳，关羽随军逼近城外渡头。此战之后，刘备才北走河北。',zones:'徐郊 荒驿 旧垒 泗水渡 河堤 下邳',
  events:['沿泗水收拢旧部，再向下邳进兵。','刺史车胄已率部出城，在渡口布下阵势。'],line:'我是徐州刺史。下邳的城门，由我来守！',after:'车胄败亡。次年刘备兵败北投，至邺城与赵云重逢，同帐叙旧。赵云带来的兵士已在帐前列队。',boss:'车胄',officer:'dao',skin:'elite',plan:'lunge:截渡 flank:侧锋|dash:夺舟 press:逼岸',waves:'gl/ll sa agl/g llg se *a',marks:[1,4,3]},
 {name:'博望设伏',en:'BOWANG AMBUSH',date:'约建安七年',place:'南阳 · 博望',biome:0,
  intro:'刘备在博望与夏侯惇等交兵。先退入林道，引追兵越过伏兵埋下的火种。',zones:'南岗 林哨 草场 窄坡 辎道 伏火口',
  events:['沿坡道佯退，等前后两队拉开。','火种在坡口。末阵靠近火把可点燃伏火。'],line:'前队止步！林后还有人。',after:'伏兵收拢，刘备退回荆州驻地。往后数年，新野成了南北之间的门闩。',boss:'李典',skin:'li',plan:'counter:察伏回锋 lunge:探营|counter:止军反刺 flank:回阵',waves:'lg/al as lgl/e eg laa/g *s',marks:[0,1,0],event:'fire'},
 {name:'弃新野',en:'EXODUS FROM XINYE',date:'建安十三年',place:'荆州 · 新野至樊',biome:0,
  intro:'曹仁引前军逼近新野。随刘备南行的百姓堵在巷口，须让车队先过城外的窄门。',zones:'市井 空巷 井栏 仓庭 长街 南门',
  events:['粮车离仓，盾兵堵住街心。','城门已经打开，截住回身追车的前锋。'],line:'查车！城门口一个也别漏。',after:'车辙从南门一路伸向当阳。行伍渐长，追兵却越来越近。',boss:'曹仁',officer:'ren',skin:'retainer',plan:'brace:封街 press:推盾|flank:夹道 dash:赶车',waves:'lg/gl as slg/g es ll/ga *e',marks:[2,1,2]},
 {name:'鏖兵长坂',en:'CHANGBAN FORD',date:'建安十三年',place:'当阳 · 长坂',biome:1,
  intro:'曹军轻骑追上刘备。赵云护送家眷，张飞率骑拒后，渡口须在追骑合围前打通。',zones:'车辙 芦洲 残垒 泥滩 桥引 断桥',
  events:['弃车已堵住浅滩，虎豹骑从侧面追来。','桥上只容两骑并行。张飞在桥东集结断后人马。'],line:'追上前面的行伍，莫在滩上恋战！',after:'桥后尘土散去，刘备一行得以向汉津撤走。江上还有可以求援的盟军。',boss:'曹纯',skin:'chun',plan:'ride:虎豹驰袭 dash:掠阵|flank:迂回 lunge:追锋',waves:'gl/ll se lla/gg aa sg/e *l',marks:[3,4,5],event:'horse'},
 {name:'火烧赤壁',en:'FIRE AT RED CLIFFS',date:'建安十三年冬',place:'长江 · 赤壁至乌林',biome:2,
  intro:'孙刘合兵拒曹。黄盖的火船已出江口，岸上接应队要夺下栈桥。曹操在水营督战，文聘护持退路。',zones:'芦岸 江埠 前栈 缆道 火船 水营',
  events:['江心亮起第一点火光，敌船正在解缆。','曹操在水营收军，文聘已带兵赶往栈桥。'],line:'斩断缆绳！先把人带离火线！',after:'文聘部退，曹操已从乌林引军北还。联军乘势追击，泥道上不断传来车轴折断的声响。',boss:'文聘',officer:'pin',opener:'曹操',skin:'elite',plan:'call:传令 flank:撤营|call:传令 flank:撤营',waves:'as/ll ag laa/es ss ae/g *a',marks:[6,7,6],event:'fire'},
 {name:'华容道',en:'HUARONG MIRE',date:'建安十三年冬',place:'荆州 · 华容道',biome:1,
  intro:'曹军自赤壁退走，雨后泥泞。追兵沿弃辎前进，须从乱石与殿后阵间找出通路。',zones:'泥径 荻塘 车陷 石隘 暮谷 岔道',
  events:['前队回报，弃车旁的坡壁正在落石。','张辽引骑殿后，曹军主队已越过山口。'],line:'车马留给你们。要追主队，就先过我这里。',after:'主队已远，谷中只剩泥水和断辕。诸军转向南岸，争夺荆州的郡县。',boss:'张辽',officer:'liao',skin:'retainer',plan:'twincut:双刃断后 flank:掩骑|lunge:破隘 twincut:错锋',waves:'lg/la es lla/ga sg aa/e *s',marks:[8,4,8],event:'rocks'},
 {name:'取荆南四郡',en:'THE SOUTHERN COMMANDERIES',date:'建安十三至十四年',place:'荆南 · 长沙',biome:0,
  intro:'刘备南取四郡。关羽兵临长沙，韩玄帐下管军校尉杨龄请战，领兵出城。',zones:'南陌 堰口 稻场 郡道 乡栅 长沙城外',
  events:['长沙前军已过堰口，迎着校尉旗向前。','城上鼓响，杨龄挺枪出阵。'],line:'长沙校尉杨龄，来会关将军！',after:'长沙兵籍交割。黄忠收起弓，立在刘备军前，愿随军西行。',boss:'杨龄',officer:'jie',skin:'levy',plan:'sweep:回身挑 flank:抄堰|lunge:破栅 sweep:挑帘',waves:'ll/ag ga ssl/g aa eg/a *s',marks:[1,0,2]},
 {name:'进兵西川',en:'ROADS INTO SHU',date:'建安十六至十九年',place:'益州 · 葭萌至涪',biome:0,
  intro:'应邀入蜀后，两军终于反目。魏延领部曲行军，请一支援队上栈道接应运粮队。',zones:'葭萌 驿亭 栈道 粮关 涪道 涪水',
  events:['竹林尽头是栈道，山上的粮队正在求援。','魏延部曲在粮关会合。张任引军据涪水，封住进路。'],line:'东面的路窄，多少人上来都是一样。',after:'雒城方向的山道贯通，粮车开始西运。成都的使者日夜往返于营前。',boss:'张任',officer:'dun',skin:'retainer',plan:'leap:栈上跃击 lunge:夺隘|call:催军 leap:越涧',waves:'lg/es sa lla/eg es aa/gs *e',marks:[8,0,2],event:'convoy'},
 {name:'刘璋献成都',en:'THE GATES OF CHENGDU',date:'建安十九年',place:'益州 · 雒城至成都',biome:0,
  intro:'刘璋之子刘循据守雒城，挡住通往成都的路。先破雒城守军，再随大队南下受降。',zones:'城郊 牧栏 营道 外哨 城壕 雒城',
  events:['雒城守军换防，先夺城外两座营栅。','刘循亲率守军，列阵雒城门下。'],line:'父亲把雒城交给我，益州军随我迎战！',after:'雒城既下，大军南围成都。刘璋出降，成都开门。马超的西凉骑队在城北归营，孟起立枪听令。',boss:'刘循',officer:'xun',skin:'elite',plan:'gate:横枪闭关 lunge:逐梯|call:召守军 gate:守雒城',waves:'lg/gl es aas/lg ss la/e *a',marks:[1,2,2],event:'horse'},
 {name:'定军山',en:'DINGJUN MOUNTAIN',date:'建安二十四年',place:'汉中 · 定军山',biome:0,
  intro:'刘备渡沔水据山扎营。黄忠候在高处，待夏侯渊分兵救火，全军下击。',zones:'沔水 山麓 砦门 走马岭 鹿角 高脊 定军山',
  events:['守军下山修鹿角，援队正在山脚集结。','黄忠军旗越过山脊。夏侯渊回身列阵。'],line:'高处鼓已响。合阵！守住这道坡。',after:'定军山的鼓声停了。黄忠一战斩夏侯渊，汉中争夺由此转势。五位武将的道路，终于汇到同一面军旗下。',boss:'夏侯渊',skin:'yuan',plan:'flank:下坡斩 sweep:断坡|call:收阵 lunge:回马锋',waves:'sl/ga eg saa/ll es/ga llg ae/ss *e',marks:[0,8,1],event:'fire'}
];
const itinerary=[
 ["涿郡",115.98,39.48,6,-17,"涿郡初战，程远志列阵"],
 ["下邳",117.95,34.14,9,-15,"下邳破车胄，邺城会子龙"],
 ["博望",112.74,33.22,18,-18,"伏火起，追兵入林"],
 ["新野",112.36,32.52,-17,-10,"护百姓，突围出南门"],
 ["长坂",111.79,30.83,-29,-13,"张飞拒桥，虎豹骑至"],
 ["赤壁",113.63,29.87,33,0,"火船入营，争夺栈桥"],
 ["华容道",112.87,30.0,-2,23,"泥道逐敌，破殿后阵"],
 ["长沙",112.98,28.2,14,14,"郡栅交兵，杨龄迎战"],
 ["涪",104.73,31.47,-20,-17,"涪水迎张任，栈道接粮队"],
 ["雒城",104.24,30.99,-10,21,"破雒城，入成都受降"],
 ["定军山",106.68,33.12,14,-16,"战鼓催阵，黄忠下山"],
];
const units={l:'levy',g:'guard',a:'archer',s:'retainer',e:'elite'};
for(const [i,s] of chapters.entries()){
 const [site,lon,lat,labelX,labelY,episode]=itinerary[i];s.map={site,lon,lat,labelX,labelY};s.episode=episode;
 s.number=i+1;s.portrait=s.opener?11:i;s.officer??=s.skin;s.chief=s.boss;s.boss=s.skin;s.chiefs=[s.skin];s.extras=[];s.battleScene='scene'+['-zhuo','-scroll-2',3,'-scroll-4','-scroll-5',9,11,3,'-scroll-9','-scroll-10','-scroll-11'][i];s.scene=s.battleScene.replace('scene-scroll-','chronicle-');s.story=s.intro;
 s.zones=s.zones.split(' ');const rows=s.waves.split(' ').map(v=>v.split('/'));
 const parse=v=>Array.from(v||'',k=>k==='*'?s.skin:units[k]);
 s.waves=rows.map(v=>parse(v[0]));s.backup=rows.map(v=>parse(v[1]));
 s.origins=[0];for(let j=1;j<rows.length;j++)s.origins.push(s.origins[j-1]+[660,775,610,740,695,720][(j+2*i)%6]);
 s.reward=500+i*100;
}
const ids=['guan','zhao','zhang','huang','wei','ma'];
const joins={guan:0,zhang:0,zhao:2,huang:8,wei:9,ma:10};
const hints={guan:'涿郡起兵',zhang:'涿郡起兵',zhao:'通关「邺城会子龙」',huang:'通关「取荆南四郡」',wei:'完成西川援粮',ma:'通关「刘璋献成都」'};
const score=v=>Number.isSafeInteger(v)&&v>=0?v:0;
function profile(v){const n=Number.isInteger(v?.cleared)?Math.max(0,Math.min(chapters.length,v.cleared)):0;
 return {version:1,cleared:n,wei:n>=9&&v?.wei===true,score:score(v?.score),hero:ids.includes(v?.hero)?v.hero:'guan'};}
function stationed(id,i){return id==='guan'&&i>=8?'留镇荆州':'';}
function recruited(p){return ids.filter(id=>joins[id]<=p.cleared&&(id!=='wei'||p.wei));}
function available(p,i,free=false){if(!Number.isInteger(i)||i<0||i>=chapters.length||i>p.cleared||free&&p.cleared!==chapters.length)return [];
 return ids.filter(id=>joins[id]<=(free?p.cleared:i)&&(id!=='wei'||p.wei)&&(free||!stationed(id,i)));}
function settle(p,i,runScore,hero,convoy=false){
 if(!available(p,i,p.cleared===chapters.length).includes(hero))return p;
 const next={...p};if(i===p.cleared){next.cleared++;next.score=score(runScore)+chapters[i].reward;next.hero=hero;}
 if(i===8&&convoy)next.wei=true;return next;
}
return {first,chapters,ids,hints,profile,available,recruited,stationed,settle};
})();
if(typeof module!=='undefined')module.exports=Chronicle;
