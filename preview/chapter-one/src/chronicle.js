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

const AnnalSources=[{"eventId": "EV-184-oath", "siteId": "LOC-zhuo", "lon": 115.98, "lat": 39.49, "precision": "近似", "grade": "演义", "refs": ["YY001"], "focus": "关羽、张飞", "goal": "保乡里，护军过桥，破程远志", "note": "程远志出自演义，张角雷法为原创"}, {"eventId": "EV-199-chezhou", "siteId": "LOC-xiapi", "lon": 117.88689, "lat": 34.11826, "precision": "古县治", "grade": "史传", "refs": ["SG32", "SG01", "SG36"], "focus": "关羽、张飞", "goal": "破车胄，夺下邳", "note": "车胄败亡有史据，阵前交手为改编"}, {"eventId": "EV-202-bowang", "siteId": "LOC-bowang", "lon": 112.75, "lat": 33.13, "precision": "近似", "grade": "史传", "refs": ["SG32", "SG18"], "focus": "赵云", "goal": "引追军入伏火", "note": "李典察伏有史据，决战为改编", "interludes": [{"id": "EV-207-longzhong", "name": "三顾与隆中对", "era": "约建安十二年", "detail": "刘备延请诸葛亮，形成战略构想；躬耕地存在争议。", "site": "隆中", "lon": 112.04, "lat": 31.99, "precision": "争议", "grade": "B"}]}, {"eventId": "EV-208-retreat", "siteId": "LOC-xinye", "lon": 112.35843, "lat": 32.52487, "precision": "古县治", "grade": "史传", "refs": ["SG01", "SG32", "SG06", "YY040"], "focus": "张飞", "goal": "护百姓出南门", "note": "曹仁为演义对手"}, {"eventId": "EV-208-changban", "siteId": "LOC-changban", "lon": 111.79, "lat": 30.81, "precision": "近似", "grade": "史传", "refs": ["SG32", "SG36", "SG09", "YY041", "YY042", "CT-ZHAO"], "focus": "赵云、张飞", "goal": "寻阿斗，守断桥", "note": "史载曹纯追击，桥头交锋为改编", "interludes": [{"id": "EV-208-alliance", "name": "夏口孙刘联盟", "era": "建安十三年", "detail": "孙刘合作抗曹。", "site": "夏口", "lon": 114.27, "lat": 30.55, "precision": "近似", "grade": "B"}]}, {"eventId": "EV-208-redcliffs", "siteId": "LOC-chibi", "lon": 113.63, "lat": 29.88, "precision": "争议", "grade": "史传", "refs": ["SG54", "SG01", "SG32", "SG47"], "focus": "刘备军、周瑜、黄盖", "goal": "接火船，夺栈桥", "note": "文聘接战为改编，曹操撤离"}, {"eventId": "EV-208-huarong", "siteId": "LOC-huarong", "lon": 112.77368, "lat": 30.22024, "precision": "古县治", "grade": "史传与演义", "refs": ["SG01", "SG54", "YY050", "GUAN"], "focus": "关羽", "goal": "追至泥道，放曹北还", "note": "义释为演义，张辽殿后为改编"}, {"eventId": "EV-209-changsha", "siteId": "LOC-changsha", "lon": 112.97, "lat": 28.2, "precision": "近似", "grade": "演义", "refs": ["YY053", "SG36", "SG40"], "focus": "关羽、黄忠", "goal": "战杨龄，会黄忠", "note": "二将相惜为演义"}, {"eventId": "EV-212-luo", "siteId": "LOC-fu", "lon": 104.73, "lat": 31.47, "precision": "近似", "grade": "史传", "refs": ["SG31", "SG32", "SG37"], "focus": "黄忠、魏延", "goal": "接粮队，破张任", "note": "涪水单挑为改编"}, {"eventId": "EV-212-luo", "siteId": "LOC-luocheng", "lon": 104.29, "lat": 30.99, "precision": "近似", "grade": "史传", "refs": ["SG31", "SG32", "SG37"], "focus": "刘备军", "goal": "破雒城，赴成都受降", "note": "刘循守雒，受降在成都", "interludes": [{"id": "EV-214-chengdu", "name": "马超归刘、成都受降", "era": "建安十九年", "detail": "马超转投刘备，刘璋出降；不等同击杀刘璋。", "site": "成都", "lon": 104.07, "lat": 30.67, "precision": "近似", "grade": "B"}]}, {"eventId": "EV-219-dingjun", "siteId": "LOC-dingjun", "lon": 106.68, "lat": 33.12, "precision": "近似", "grade": "史传", "refs": ["SG36", "SG32", "SG09"], "focus": "黄忠", "goal": "乘高破鹿角，定汉中", "note": "黄忠下击有史据", "interludes": [{"id": "EV-219-hanshui", "name": "汉水营战", "era": "建安二十四年", "detail": "裴注引《云别传》记赵云营战、救黄忠相关事件；具体地望待核。", "site": "汉水营战", "lon": 106.85, "lat": 33.07, "precision": "区域", "grade": "B-注"}, {"id": "EV-219-king", "name": "刘备为汉中王、魏延镇汉中", "era": "建安二十四年", "detail": "刘备称汉中王，魏延受命守汉中。", "site": "汉中／南郑", "lon": 107.02, "lat": 33.07, "precision": "近似", "grade": "B"}]}, {"eventId": "EV-190-hulao", "siteId": "LOC-hulao", "lon": 113.21, "lat": 34.84, "precision": "文学锚点", "grade": "演义", "refs": ["YY005", "SG46"], "focus": "刘备、关羽、张飞", "goal": "破华雄，合战吕布", "note": "三英战吕布为演义，史载孙坚军破华雄", "interludes": [{"id": "EV-191-pingyuan", "name": "刘备依公孙瓒、平原任职与早期赵云", "era": "初平二–三年前后", "detail": "刘备依公孙瓒领平原相，赵云曾为主骑；早年相识见裴注，具体会面日期地点不详。", "site": "平原", "lon": 116.43, "lat": 37.16, "precision": "近似", "grade": "B"}, {"id": "EV-193-xuzhou", "name": "救援徐州、刘备领徐州", "era": "初平四年–兴平元年", "detail": "曹操征徐州，刘备助陶谦，陶谦死后刘备领徐州。", "site": "下邳", "lon": 117.88689, "lat": 34.11826, "precision": "古县治", "grade": "B"}, {"id": "EV-196-xiapi", "name": "吕布夺下邳、刘备失徐州", "era": "建安元年", "detail": "刘备与袁术相持，吕布夺下邳；刘备再辗转。", "site": "下邳", "lon": 117.88689, "lat": 34.11826, "precision": "古县治", "grade": "B"}, {"id": "EV-198-lubu", "name": "下邳之围、吕布败亡", "era": "建安三年末", "detail": "曹刘合兵围吕布；公历岁末常见198/199差异。", "site": "下邳", "lon": 117.88689, "lat": 34.11826, "precision": "古县治", "grade": "B"}]}, {"eventId": "EV-200-baima", "siteId": "LOC-baima", "lon": 114.52, "lat": 35.57, "precision": "近似", "grade": "史传", "refs": ["SG36", "SG01", "CT-GUAN"], "focus": "关羽", "goal": "破麾下卫队，解白马围", "note": "关羽斩颜良见关羽传"}, {"eventId": "EV-200-fivepasses", "siteId": "LOC-luoyang", "lon": 112.66, "lat": 34.73, "precision": "近似", "grade": "演义", "refs": ["YY027", "GUAN", "FIVE", "SG36"], "focus": "关羽", "goal": "护两嫂过五关，古城释疑", "note": "五关与古城为演义，洛阳作文学锚点，其余不定线", "interludes": [{"id": "EV-200-gucheng", "name": "古城会", "era": "小说对应建安五年", "detail": "小说关张重会；具体古城地望未证。", "site": "古城", "lon": null, "lat": null, "precision": "未定位", "grade": "D"}, {"id": "EV-200-ye", "name": "邺城会赵云", "era": "约建安五年", "detail": "裴注《云别传》述刘备在邺与赵云相见；月份未定。", "site": "邺", "lon": 114.48, "lat": 36.28, "precision": "近似", "grade": "B"}]}, {"eventId": "EV-213-bajun", "siteId": "LOC-bajun", "lon": 106.56, "lat": 29.56, "precision": "近似", "grade": "史传", "refs": ["SG36", "SG32"], "focus": "张飞", "goal": "生擒严颜，解缚为宾", "note": "张飞擒释严颜见张飞传"}, {"eventId": "EV-214-jiameng-duel", "siteId": "LOC-jiameng", "lon": 105.71, "lat": 32.32, "precision": "近似", "grade": "演义", "refs": ["YY065", "SG36"], "focus": "张飞、马超", "goal": "挑灯较勇，战至罢斗", "note": "挑灯夜战为演义，马超归刘有史据", "interludes": [{"id": "EV-211-tongguan", "name": "潼关之战", "era": "建安十六年", "detail": "马超韩遂等抗曹败；演义许褚裸衣战马超另属D。", "site": "潼关", "lon": 110.25, "lat": 34.55, "precision": "近似", "grade": "B"}]}, {"eventId": "EV-215-dangqu", "siteId": "LOC-dangqu", "lon": 106.97, "lat": 30.84, "precision": "区域", "grade": "史传", "refs": ["SG36", "SG17", "SG09", "YY070"], "focus": "张飞", "goal": "断前后军，安巴西", "note": "张郃败走见张飞传", "interludes": [{"id": "EV-215-yiyang", "name": "益阳会谈与湘水划界", "era": "建安二十年", "detail": "鲁肃邀关羽会面，史传有双方将军单刀会谈；湘水划界；关羽独闯宴会为文学强化。", "site": "益阳", "lon": 112.35, "lat": 28.59, "precision": "区域", "grade": "B+D"}]}];
if(typeof module!=='undefined')module.exports=AnnalSources;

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

// Single coordinate contract for gameplay and visual review. All units are game pixels.
const StageArt=(()=>{
const data=typeof module!=='undefined'?require('./poses'):Poses;
Object.assign(data.frames,typeof module!=='undefined'?require('./chronicle-poses'):ChroniclePoses);
Object.assign(data.frames,typeof module!=='undefined'?require('./unarmed-poses'):UnarmedPoses);
const cast=[
 ['guan','关羽','武将','偃月刀'],['zhao','赵云','武将','长枪'],['zhang','张飞','武将','蛇矛'],
 ['guard','刀兵','敌兵','长刀'],['archer','弓手','敌兵','弓'],['elite','精兵','敌兵','重刀'],
 ['boss','吕布','主将','长戟'],['warden','许褚','主将','重锤'],['admiral','曹操','主将','剑'],
 ['horse','栗色战马','坐骑','空鞍'],['rider','关羽骑战','骑乘','偃月刀']
];
const heroIds=['guan','zhao','zhang','huang','wei','ma'];
const foot=(id,classic)=>classic&&heroIds.slice(0,3).includes(id)?id+'-foot':id;
const bare=id=>['guan','zhang'].includes(id)?id+'-foot':id+'-bare';
const seat=id=>id==='guan'?'rider':id+'-seat',seated=id=>id==='rider'||id.endsWith('-seat');
const skills=['断铠击','飞翔剑','粉碎拳','斩断弓','斩马蹴','踏沙回锋'];
cast.splice(3,0,['huang','黄忠','武将','弓'],['wei','魏延','武将','刀'],['ma','马超','武将','骑枪']);
cast.push(['ritualist','张角','主将','天公法杖'],['ritualist-seat','张角骑战','骑乘','天公法杖']);
cast.push(['yuan','夏侯渊','主将','刀'],['xun','刘循','主将','长枪'],['xun-seat','刘循骑战','骑乘','长枪']);
cast.push(...[['li','李典'],['dun','夏侯惇'],['ren','曹仁'],['dao','淳于导'],['jie','夏侯杰'],['yan','晏明'],['liao','张辽'],['huangxu','徐晃']].map(([id,n])=>[id,n,'主将','步战']));
for(let [i,id] of heroIds.entries()){
 let n=cast[i][1];if(i<3)cast.push([id+'-foot',n+'步战','九关',i===1?'剑':'拳']);
 cast.push([id+'-sig',n+'招式','名技',skills[i]]);
}
for(let id of [...heroIds.slice(1),'dun','huangxu'])cast.push([seat(id),cast.find(x=>x[0]===id)[1]+'骑战','骑乘','战马']);
cast.push(['levy','郡兵','敌兵','矛'],['retainer','盾卫','敌兵','盾'],['chun','曹纯','前锋','虎豹骑'],['en','夏侯恩','前锋','佩剑'],['pin','文聘','前锋','江夏守将'],['chun-seat','曹纯骑战','骑乘','虎豹骑']);
for(const id of ['zhao','huang','wei','ma'])cast.push([bare(id),cast.find(r=>r[0]===id)[1]+'徒手','失械','拳脚']);
const labels=['待机','迈步','过步','换步','蓄势','挥击','收势','追击','腾空','受击','倒地','胜势'];
const extras=['举刀','斜挥','归势','落地','擒拿','投摔'];
const horseNames=['驻立','左触地','收腿','右触地','蹬地','腾跃','半扬蹄','扬蹄'];
const riderNames=['驻马','行进','蓄势','骑击','收势','扬蹄'];
// The original combat indexes are also used by hitboxes and arrow sockets.
const gaitFrames=[1,2,3,12,13,14,15,16];
const gaitNames=['近脚着地','近脚承重','远膝过步','远脚前送','远脚着地','远脚承重','近膝过步','近脚前送'];
const marches=new Map();
for(const [id,frames] of Object.entries(data.frames)){
 if(frames[1]?.plant==null)continue;
 const step=frames[0].stepLength;
 const halves=[0,4].map(start=>{
  const keys=gaitFrames.slice(start,start+4),lead=frames[keys[0]].plant;
  // Bound the hold on each painting when neighboring support boots nearly overlap.
  const stops=keys.map((key,i)=>Math.max((i-.32)*step/4,
    Math.min((i+.32)*step/4,lead-frames[key].plant)));
  return {keys,lead,stops};
 });
 marches.set(id,{step,halves});
}
const infantry=id=>marches.has(id);
function poseOrder(id){
 return infantry(id)?[0,...gaitFrames,4,5,6,7,8,9,10,11]:data.frames[id].map((_,i)=>i);
}
function footMarch(o,id){
 const frames=data.frames[id];
 const {step,halves}=marches.get(id);
 const phase=((o.march||0)%(2*step)+2*step)%(2*step);
 const {keys,lead,stops}=halves[Number(phase>=step)],distance=phase%step;
 let index=0;
 while(index<3 && distance>=(stops[index]+stops[index+1])/2)index++;
 const key=keys[index],frame=frames[key];
 // Track the painted support boot against the world, including during a
 // held drawing. Lane-only travel keeps the body centered on its lane.
 const dx=(lead-distance-frame.plant)*(o.marchHorizontal??1);
 const dy=(stops[index]-distance)*(o.marchLane||0);
 return part(id,key,dx,dy);
}
function name(id,i){
 if(infantry(id)&&gaitFrames.includes(i))return gaitNames[gaitFrames.indexOf(i)];
 if(id==='ritualist')return ['持杖','迈步','过步','换步','聚雷','引雷','收式','引雷','腾空','受击','倒地','整阵'][i];
 if(id==='ritualist-seat')return ['驻马','行进','聚雷','引雷','收式','勒马'][i];
 return (id==='horse'?horseNames:seated(id)?riderNames:id.endsWith('-sig')?['起手','发力','出击','随势','收势','归位']:id==='guan-detail'?extras:labels)[i]}
function part(id,i,x=0,y=0){let m=data.frames[id][i],r=m.crop;
 return {id,i,x:x-m.origin[0],y:y-m.origin[1],w:r[2]/(m.density||data.density),h:r[3]/(m.density||data.density)};}
const officerSeats=new Set(['boss','warden','admiral','li','ren','dao','jie','yan','liao','pin','yuan'].map(seat));
const sheet=id=>id.endsWith('-ready')?id.slice(0,-6):id==='command-cuts'||officerSeats.has(id)?'command-seats':id;
const officerLook=id=>({levy:'li',retainer:'ren',elite:'jie'})[id]||id;
function mounted(h,f=null,dx=0,dy=0,id="rider"){
 let m=data.frames.horse[h],parts=[part('horse',h)];
 if(f!==null)parts.push(part(id,f,m.seat[0]+dx,m.seat[1]+dy));
 return parts;
}
const aiming=o=>!!o.attack&&(o.id==='archer'&&o.attack.bow||o.id==='huang'&&o.attack.missile)&&o.attack.t>=o.attack.startup-5&&o.attack.t<=o.attack.startup+6&&!o.stun&&o.hp;
// Each painted grip includes its own wrist, cuff and forearm.
const spearRows=new Map([[1,0],[2,1],[4,2],[7,3],[9,4]]);
const hasOfficerForm=portrait=>spearRows.has(portrait);
const motions={
 quake: [[4,7,6],[2,3,4]], brace:[[0,5,0],[0,3,0]],
 press: [[6,5,1],[4,3,1]],twincut:[[4,5,6],[2,3,4]],
 leap:[[6,8,4],[4,5,2]],flank:[[1,7,3],[1,3,4]]
};
function officerPose(o,a,stage,riding,level=a.aim?.level){
 if(o.portrait===11&&['press','brace','lunge','flank'].includes(a.mode)){
  return ['command-cuts',(riding?14:12)+(stage===1?1:0)];
 }
 if(riding&&[0,10].includes(o.portrait)&&a.mode&&a.mode!=='call'){
  const start=o.portrait===0?0:6;
  const recovery=a.t-a.startup-a.active;
  const pose=stage===0?(a.t<a.startup*.25?0:1):stage===1?(level?5:2):!level&&recovery<a.recovery*.33?3:4;
  return ['command-cuts',start+pose];
 }
 const row=spearRows.get(o.portrait);
 if(row!==undefined&&a.mode!=='call'){
  const phase=stage===1?1:0;
  return ['officer-forms',4*row+(riding?2:0)+phase];
 }
 if(!Number.isInteger(o.portrait)||o.portrait===12||!motions[a.mode])return null;
 let i=motions[a.mode][riding?1:0][stage];
 if(stage===1&&a.mode==='twincut'&&a.t>=a.startup+10)i=riding?2:7;
 if(stage===1&&a.mode==='leap'&&a.t>=a.startup+a.active-5)i=riding?3:5;
 return [riding?seat(o.look||o.id):(o.look||o.id),i];
}
// The pelvis, cloak, both hands and visible boot are one drawing. The same
// transform around the saddle is used by the compositor and weapon contacts.
const rearClips=new Map();
for(const [i,m] of data.frames['hero-cuts'].entries()){
 if(!rearClips.has(m.owner))rearClips.set(m.owner,[]);
 rearClips.get(m.owner).push(i);
}
// Each index selects one complete drawing, including the seated pelvis and near boot.
const strokeClips=new Map();
for(const [i,m] of data.frames.strokes.entries()){
 if(!strokeClips.has(m.owner))strokeClips.set(m.owner,[]);
 strokeClips.get(m.owner)[m.step]=i;
}
function strokePose(id,a,stage,level,contact=false){
 const clip=strokeClips.get(id);
 if(!clip)return null;
 const hero=clip.length===6;
 const forward=hero&&['ma','zhang','zhao'].includes(id)?[0,2,1]:[0,1,2];
 let key=0;
 if(a){
  const hit=hero?3:2;
  if(contact||stage===1)key=level?(hero?2:1):hit;
  else if(stage===0){
   const progress=a.t/Math.max(1,a.startup);
   key=hero?forward[progress<.2?0:progress<.66?1:2]:progress<.55?0:level?3:1;
  }else{
   const progress=(a.t-a.startup-a.active)/Math.max(1,a.recovery);
   key=progress<.16?(level?(hero?2:1):hit):hero?(progress<.7?4:5):3;
  }
 }
 if(a?.mode==='twincut'&&stage===1&&a.t>=a.startup+10)key=level?2:1;
 return ['strokes',clip[key]];
}
function saddlePose(o,a,stage,level,back,contact=false){
 const id=o.look||o.id;
 if(o.title==='程远志'&&o.portrait===0){
  // Cinematic signal. Lift on 听令, point on 一举, then lower the arm.
  // Each exposure includes the whole rider on the same saddle anchor.
  if(a?.mode==='signal')return ['command-cuts',
    a.t<24?0:a.t<44?1:a.t<86?4:a.t<140?5:a.t<153?4:a.t<165?1:0];
  const key=!a||a.mode==='call'?0:stage===0?1:stage===1?(level?4:2):3;
  return ['command-cuts',key];
 }
 if(!back&&(!a||!['call','thunder'].includes(a.mode))){
  const pose=strokePose(id,a,stage,level,contact);
  if(pose)return pose;
 }
 if(a?.mode==='call'&&strokeClips.has(id))return strokePose(id,null,0,false);

 if(back&&rearClips.has(id)){
  const clip=rearClips.get(id);
  return ['hero-cuts',clip[clip.length===2?Number(level):stage===0?0:level?2:1]];
 }
 if(a?.mode){const pose=officerPose(o,a,stage,true,level);if(pose)return pose;}
 if([0,10,11].includes(o.portrait)){
  return ['command-cuts',({0:0,10:6,11:14})[o.portrait]];
 }
 const row=spearRows.get(o.portrait);
 if(row!=null)return ['officer-forms',row*4+2+(a&&stage===1?1:0)];
 return [seat(id),a?(stage===0?2:stage===1?3:4):o.walk?1:0];
}
function rotated(x,y,pitch=0){
 const c=Math.cos(pitch),s=Math.sin(pitch);
 return [x*c-y*s,x*s+y*c];
}
function mountedAim(o,a,target,back=false){
 const level=!!target?.mount,[id,i]=saddlePose(o,a,1,level,back,true),m=data.frames[id][i];
 const hand=m.grip||[m.belt[0]+10,m.belt[1]-15];
 const tip=m.contact||m.spearEnds?.reduce((best,p)=>p[0]>best[0]?p:best)||[m.front,m.nock?.[1]??hand[1]];
 const reverse=back?-1:1,seatY=data.frames.horse[0].seat[1];
 const angle=Math.atan2(tip[1]-hand[1],Math.max(1,(tip[0]-hand[0])*reverse));
 // Ground strikes use the painted downward contact. Level the weapon when
 // meeting cavalry, with only a modest rotation of the entire seated figure.
 let pitch=0;
 if(!back&&level&&id!=='strokes')pitch=-Math.min(.38,Math.max(-.16,m.nock?Math.atan(m.slope||0):angle));
 if(!level&&id!=='strokes'&&id!=='hero-cuts'&&id!=='command-cuts')
  pitch=Math.min(.30,Math.max(0,.46-angle));
 const line=[hand,tip].map(p=>rotated(...p,pitch)).map(([x,y])=>[x*reverse,seatY+y]);
 return {back,dir:o.face*reverse,reach:Math.max(...line.map(p=>p[0])),level,line,pitch};
}
function nock(o){
 const top=plan(o).at(-1),m=data.frames[top.id][top.i],pitch=top.pitch||0;
 const [x,y]=rotated(...m.nock,pitch),dir=o.attack?.aim?.dir||o.face;
 const slope=Math.tan(Math.atan(m.slope??(o.id==='archer'?.045:o.mount?0:.14))+pitch*dir*o.face);
 return {x:o.x+o.face*(top.x+m.origin[0]+x),y:o.y-o.z+top.y+m.origin[1]+y,
         length:o.id==='archer'?113:o.mount?91:82,slope,dir};
}
function plan(o,win=false){
 if(o.standing)return [part(o.look||o.id,0)];
 let a=o.attack,wind=a&&a.t<=a.startup,active=a&&!wind&&a.t<=a.startup+a.active;
 let step=Math.floor((o.stride||0)/23);
 const stage=a&&(a.t<a.startup?0:a.t<a.startup+a.active?1:2);
 if(o.thunder&&o.phase===3){
  const pose=o.storm?(o.arc&&o.storm.diving?3:2):a?.mode==='palm'?1:a?2:0;
  return [part('ascended',pose)];
 }
 if(o.mount&&o.hp){
  let rear=a?.type==='rear',h=rear?(wind?6:active?7:a.t<=a.startup+a.active+7?6:0):o.walk?[1,2,4,3,2,5][step%6]:0;
  const attack=o.stun?null:a,phase=stage||0;
  const pose=saddlePose(o,attack,phase,!!attack?.aim?.level,!!attack?.aim?.back);
  const [sx,sy]=data.frames.horse[h].seat,board=(o.board||0)/10;
  const rider=part(...pose,sx+(o.boardX||0)*(o.face||1)*board,sy+board*30);
  if(attack?.aim?.pitch){
   const blend=phase===1?1:phase===0?attack.t/attack.startup:1-(attack.t-attack.startup-attack.active)/Math.max(1,attack.recovery);
   rider.pitch=attack.aim.pitch*Math.max(0,Math.min(1,blend));
  }
  const list=[part('horse',h),rider];
  return list;
 }
 if(!a&&o.hp&&!win&&!o.stun&&!o.z&&!o.walk&&Number.isInteger(o.portrait)){
  if(spearRows.has(o.portrait))return [part('officer-forms',4*spearRows.get(o.portrait))];
  if(o.portrait===11)return [part('command-cuts',12)];
 }
 if(a?.mode&&o.hp&&!win&&!o.stun){
  const pose=officerPose(o,a,stage,false);if(pose)return [part(...pose)];
 }
 if(a?.type==='signature'&&o.equipment&&o.armed&&['guan','zhang','zhao'].includes(o.id)&&!o.stun&&o.hp&&!win){
  const lift=active?a.lift*Math.sin(Math.PI*(a.t-a.startup)/(a.active+1)):0;
  const strike=o.id==='guan'||a.t<=a.startup+a.active*.5?5:7;
  return [part(o.id,wind?4:active?strike:6,0,-lift)];
 }
 if(a?.type==='signature'&&(!o.equipment||o.armed)&&!o.stun&&o.hp&&!win){
  let z=active?a.lift*Math.sin(Math.PI*(a.t-a.startup)/(a.active+1)):0;
  return [part(o.id+'-sig',wind?(a.t<=a.startup*.64?0:1):active?(a.t<=a.startup+a.active*.63?2:3):(a.t<=a.startup+a.active+a.recovery*.53?4:5),0,-z)];
 }
 let id=o.equipment&&!o.armed?bare(o.id):foot(o.look||o.id,o.classic),i=o.walk?[1,2,3,2][step%4]:0;
 if(infantry(id)&&o.walk&&o.hp&&!o.z&&!a&&!o.stun&&!win)return [footMarch(o,id)];
 if(o.z)i=8;
 if(a)i=wind?4:active?(a.chain===1||a.charge||(id==="wei"&&a.type==="rush")?7:5):6;
 if(aiming(o))i=5;
 if(o.stun)i=o.down&&o.stun>8?10:9;
 if(!o.hp)i=10;if(win)i=11;
 if(o.equipment&&o.armed&&i===0&&data.frames[id+'-ready'])return [part(id+'-ready',0)];
 if(id==='guan'&&!o.equipment&&o.hp&&!win&&!o.stun){
  let detail=a?.type==='throw'?(wind?4:5):!a&&o.land?3:null;
  if(detail!=null)return [part('guan-detail',detail)];
 }
 return [part(id,i)];
}
// A whole actor keeps its unit colours when crossing animation sheets.
const regiment={'颜良':'saturate(0.56) contrast(1.12)','严颜':'sepia(.35) saturate(1.33)','张郃':'hue-rotate(-26deg) saturate(.82)','蔡阳':'sepia(.48) saturate(1.68)','孔秀':'sepia(.28)','韩福':'sepia(.66) brightness(.9)','孟坦':'saturate(1.42)','王植':'saturate(.51)','秦琪':'sepia(.55)'};
function paint(c,art,list,x,y,face=1,portrait=-1,title){
 c.save();c.translate(x,y);c.scale(face,1);
 const rider=list[1],frame=rider&&data.frames[rider.id][rider.i],leg=frame?.farLeg;
 if(leg&&list[0].id==='horse'){
  const [dx,dy]=leg.offset,r=leg.crop;
  c.drawImage(art[rider.id],...r,rider.x+frame.origin[0]+dx,rider.y+frame.origin[1]+dy,r[2]/data.density,r[3]/data.density);
 }
 for(const p of list){
  const m=data.frames[p.id][p.i],im=art[p.id]||art[sheet(p.id)];
  const draw=(ctx=c)=>{
   ctx.drawImage(im,...m.crop,p.x,p.y,p.w,p.h);
   if(m.owner||p.id==='ascended'||p.id.startsWith('ritualist')||p.id==='officer-forms'||p.id==='command-cuts'||p.id==='xun'||p.id==='xun-seat'||portrait<0||!Number.isInteger(portrait)||!m.face||!art['officer-faces'])return;
   // The painted face sits within the original coif or helmet. Its local axes
   // follow the pose, including a fallen body.
   const h=m.head,lean=Math.atan2(m.face[0]-m.belt[0],m.belt[1]-m.face[1]);
   const tilt=p.i===10&&p.id!=='officer-forms'?lean:lean*.38;
   ctx.save();ctx.translate(p.x+m.origin[0]+m.face[0],p.y+m.origin[1]+m.face[1]);
   ctx.rotate(tilt);
   ctx.drawImage(art['officer-faces'],portrait%4*128,Math.floor(portrait/4)*192+128,64,64,-h*.25,-h*.46,h*.69,h*.87);
   ctx.restore();
  };
  if(p.id==='huang'||p.id.startsWith('huang-'))c.filter='contrast(1.4) brightness(1.1)';
  if(p.id!=='horse'&&regiment[title])c.filter=regiment[title];
  if(!p.pitch){draw();continue;}
  const x=p.x+m.origin[0],y=p.y+m.origin[1];
  c.save();c.translate(x,y);c.rotate(p.pitch);c.translate(-x,-y);draw();c.restore();
 }
 c.restore();
}
function reach(id,thrust=false){let i=id.endsWith('-sig')?2:seated(id)?3:thrust?7:5;return Math.round(data.frames[id][i].front);}
const rate={far:.15,mid:.49,ground:1,near:1.32};
function project(x,cam,plane='ground'){return x-cam*rate[plane]}
const props={cache:[0,51,23],crate:[0,51,23],bun:[1,22,13],coin:[2,19,9],drum:[4,68,22],tally:[5,23,16]};
return {infantry,poseOrder,hasOfficerForm,body:id=>data.frames[id]?.[0],sheet,officerLook,mountedAim,nock,aiming,bare,foot,seat,seated,cast,name,part,plan,mounted,paint,reach,rate,project,props};
})();
if(typeof module!=='undefined')module.exports=StageArt;

// Encounter sketches based on published stage guides. Coordinates, counts and timings are independent.
const Route=(()=>{
const names={li:'李典',dun:'夏侯惇',warden:'许褚',ren:'曹仁',dao:'淳于导',jie:'夏侯杰',yan:'晏明',liao:'张辽',huangxu:'徐晃',boss:'吕布',admiral:'曹操'};
const table=[
 ['博望坡 · 上','BOWANG I',0,'松径 草甸 伏火坡','g gg li+g','坡路渐窄。末阵退至火炬，待追兵入谷。'],
 ['博望坡 · 下','BOWANG II',0,'营栅 箭垒 辎重道 骑阵','ag egg ga dun+g','弓手守营，夏侯惇纵马压阵。'],
 ['新野城','XINYE',0,'市楼 空巷 府门','gg age warden+a','沿空城街巷入府，借伏火截住虎卫。'],
 ['白河','WHITE RIVER',1,'苇洲 浅滩 渡头','ggg ga ren+g','循水至渡头，曹仁持盾据守。'],
 ['长坂坡','CHANGBAN',0,'田埂 车辙 坡腰 断道','ggg gggg egg dao+gg','追兵漫过坡腰，前锋淳于导封住去路。'],
 ['长坂桥','CHANGBAN BRIDGE',1,'河湾 桥引 桥心','ag ge jie+yan','桥上退路狭窄，夏侯杰与晏明同时迎战。'],
 ['赤壁 · 上','RED CLIFFS I',2,'乌林 船阵 江营','ga eeg liao+g','穿过船阵，张辽守住江营。'],
 ['赤壁 · 下','RED CLIFFS II',2,'石门 隘口 火营 码头','egg ag ee huangxu+g','石门落石，码头尚有徐晃的骑阵。'],
 ['华容道','HUARONG',0,'泥径 狭谷 拦马栅 归路','gag ee boss+g admiral','穿过狭谷，越过吕布的拦截，追上曹操。']
];
function parse(w){return w.split('+').flatMap(x=>names[x]?[x]:Array.from(x,c=>({g:'guard',a:'archer',e:'elite'})[c]))}
const backups=[['g','ag'],['g','','ea'],['a','gg'],['ag','e'],['gg','gg','ggg'],['e','ag'],['eg','ee'],['','ge','eg'],['eg','ea']];
const stages=table.map(([name,en,biome,z,w,story],k)=>{
 const waves=w.split(' ').map(parse),chiefs=waves.flat().filter(id=>names[id]);
 return {number:k+1,name,en,biome,story,zones:z.split(' '),waves,chiefs,boss:chiefs[0],chief:chiefs.map(id=>names[id]).join(' / '),backup:backups[k].map(parse)};
});
function props(g){
 const k=g.stage-2;let supply={1:[450,1230],2:[617,1570],3:[690,1040,1450],4:[765,820,1390],5:[800,1750],6:[620,1190],7:[660,1320],8:[970,1850],9:[630,1300]}[k];
 const out=supply.map((x,i)=>({id:'crate',x,y:i%2?344:406}));
 if([1,3].includes(k))out.push({id:'torch',x:1350,y:400});
 if([6,7,9].includes(k))out.push({id:'cache',hidden:k!==6,x:k===6?970:515,y:373});
 return out;
}
return {stages,names,props};
})();
if(typeof module!=='undefined')module.exports=Route;

// Each column is a distinct encounter. Slash separates a reinforcement from the initial group.
const March=(()=>{
const rows=[
 ['外营 校场 驿道 西麓 烽台 虎牢关门','lg/g sa lla/s eg/gg es boss+g'],
 ['河滩 洲渚 栈道 渡营 桥引 长坂桥头','ag/lg ls ga/e sga/ge ae warden+g'],
 ['乌林 江口 侧舷 连舟 火线 水营','ga/e ss lg/a eag/sl ee/g admiral+a'],
 ['松径 林缘 运草道 坡口 草甸 伏火坡','ll/g ga sl/ll gala/s laa/g li+l'],
 ['营栅 哨亭 前垒 箭垒 辎重道 牧栏 骑阵','ag/l ls agl/ga ea ss/ga eg/l dun+g'],
 ['市楼 东坊 空巷 仓庭 水井 府墙 府门','lg/ll aa sg/ga es slg/g al/e warden+a'],
 ['苇洲 沙嘴 江汊 浅滩 船埠 堤岸 渡头','lg/lg sla gg/l ag/ea ss/a eal ren+s'],
 ['田埂 麦垄 车辙 坡腰 虎豹前队 流民道 断道','lll/gl sla gggg/ee ga chun+ll eg/gs dao+gg'],
 ['河湾 追骑 遗剑道 桥引 横槊台 桥西 桥心','ag/le es en+gl laa/g ss/e eg/gl jie+yan'],
 ['乌林 沿堤 巡江营 船阵 缆道 帆影 江营','laa/g sg/ls pin+a eeg/s aa/l sg/ee liao+g'],
 ['石门 隘口 黎明滩 火营 焦栈 撤营道 船坞 码头','es/g ag/ea sl aa/g eeg/s llg/aa es huangxu+s'],
 ['泥径 狭谷 古林 风口 乱石坡 殿后营 拦马栅 残营 归路','gag/le es/la lls ggaa/e laa/s ee/sg boss+l sg/a admiral+es']
];
const soldiers={g:'guard',e:'elite',a:'archer',l:'levy',s:'retainer'};
const named={chun:'曹纯',en:'夏侯恩',pin:'文聘'};
function set(stages,names){
 Object.assign(names,named);
 for(let [i,s] of stages.entries()){
  let [z,w]=rows[i];s.zones=z.split(' ');
  let parse=x=>(x||'').split('+').flatMap(k=>names[k]?[k]:Array.from(k,v=>soldiers[v]));
  s.waves=w.split(' ').map(x=>parse(x.split('/')[0]));s.backup=w.split(' ').map(x=>parse(x.split('/')[1]));
  s.origins=[0];for(let n=1;n<s.zones.length;n++)s.origins.push(s.origins[n-1]+[630,780,570,710,680][(i+n)%5]);
  s.extras=s.waves.flat().filter(id=>named[id]);
 }
}
function props(g,s){
 const out=[];s.origins.forEach((x,j)=>{
   if(j===0||j%2===1||j===g.last)out.push({id:'crate',x:x+(j===g.last?275:540),y:j%2?387:355});
 });
 if([3,5].includes(g.stage))out.push({id:'torch',x:g.endX+130,y:400});
 if([9,11].includes(g.stage))out.push({id:'cache',hidden:true,x:s.origins[2]+370,y:373});
 if(g.stage<3)out.push({id:'drum',x:s.origins[2]+390,y:425});
 return out;
}
return {set,props};
})();
if(typeof module!=='undefined')module.exports=March;
