// Run after changes to Annals or Duel. Keep timings, event associations and cards synchronized.
const fs=require('fs'),A=require('../src/annals'),D=require('../src/duel');
const data=require('../references/historical-reference/world/atlas-data.json');
const records=require('../references/historical-reference/characters/index.json').records;
const library='../references/historical-reference/';
const stages=[...A.chapters,A.prelude];
const event=s=>data.events.find(x=>x.id===s.eventId);
const outcomes={'华雄':'败于汜水。演义归关羽，史传归孙坚军。','杨龄':'为关羽所败，黄忠继出。','张角':'雷法消散，退走。正史东线病逝，亲临涿郡是原创。','曹操':'半血仍在，撤出水营，文聘接阵。','孔秀':'东岭关败，后车起行。','韩福':'与孟坦共守洛阳，双将皆败才放行。','孟坦':'与韩福共守洛阳，双将皆败才放行。','卞喜':'汜水伏击被破。','王植':'荥阳火计被破。','秦琪':'渡口败，放车登舟。'};
const features={
 '吕布':'冲锋落空会触发刘备鸣鼓，额外破势并延长收势 25 帧。刘备以军令参与。','颜良':'麾下两名卫兵仍有一人生还时，主将承伤为原值 44%。先打卫队。','孔秀':'正面蓄势封关，第二阶段突进，绕侧接应后车。','韩福':'后排发箭配合孟坦的近身追击，离手点与弓上箭共用标点。','孟坦':'换道逼近，诱玩家进入韩福所在纵深。','卞喜':'每阶段可唤伏兵一次，后改远击，须留意两侧。','王植':'每次起手标记玩家所在路面，54 帧后起火。','秦琪':'先骑突，步战反击正面抢攻。','蔡阳':'三次鼓点每隔 180 帧缩短收势，争取早破阵。五关护行的后车遇敌停步，每关独立计时与受阻时长。','严颜':'据守不前，正面承伤降低，格挡后露出 50 帧空隙。决胜站立解缚。','马超':'第一轮长驰结束回骑再冲，回身有 22 帧预警。双方挑灯罢斗，使用同一套角色素材。','张郃':'血量降至六成以下，狭道落石、后军来援。换道后截断前后军。','黄忠':'杨龄之后亲临，黄忠从弓上出箭，第二阶段收势缩至 6 帧。与己方共享弓手原画。','曹纯':'中段接应阿斗得 180 分，后段守桥 180 帧，援军到后方能继续。曹纯从斜路追上。','曹操':'血量降至一半时中断攻击撤退。后继文聘须重新破阵。','文聘':'曹操退后接阵，以盾守桥，转为绕侧追锋。','程远志':'首章全队无死亡击败他，才触发张角。','张角':'普通落雷转为连雷。生命低于三成且有存活玩家高于六成，满血升三阶段。近雷麻痹一秒，三雷齐发，残血升空五秒后俯冲。','李典':'察伏起手，正面抢攻会缩短反击前摇。可引至伏火。','张任':'沿栈道跃击，落地前横移。前段可选援粮以招魏延。','刘循':'定点封门，正面受击折减，退步待其出手。','曹仁':'据盾向前逼近，受击按方向减伤。','车胄':'先抢渡口，再横移截击。','张辽':'前后两次打击分开判定，第一次闪过后保留纵深。','夏侯渊':'高脊换路冲下，后段招援，火把可破阵。','华雄':'重击覆盖身侧，第二阶段前压。','杨龄':'先直进后横扫，击败后继续往长沙。','许褚':'以跃击护渡，后据岸固守。战罢护曹操离去。'};
const gear={yan:'刀',yuan:'刀',boss:'画戟',li:'长矛',ren:'盾与刀',dao:'矛',jie:'枪',chun:'矛',xun:'枪',ma:'西凉骑枪',huang:'弓',warden:'重锤',admiral:'剑',pin:'盾与刀',dun:'长兵',liao:'双刃',ritualist:'法杖'};
const gateData={'孔秀':'东岭守关，阻关羽出境','韩福':'洛阳太守，设伏阻行','孟坦':'韩福部将，诱敌追击','卞喜':'汜水守将，安排馆驿伏击','王植':'荥阳太守，欲纵火','秦琪':'滑州渡口守将，拒舟','蔡阳':'曹将，古城追及关羽，张飞擂鼓验其心意'};
let cards=['# 阵前将领档案','每节对应一次实际出阵。每秒六十帧，招式数字依次为起手、有效与收势的帧数，落马、破势和特殊阶段可改变时序。红色地面标记预告攻击纵深，收势标“隙”。体貌依据和设计提案分别列出。骑战使用栗色马，共用鞍位与近侧腿基准。常规将领血量低于 58% 落马，55% 变阵，无通用失械阶段。青龙偃月刀、蛇矛与画戟为文学美术。'];
let matrix=['# 先主传 · 十七回与潼关前传','脊令 JILING 游艺新生。涿郡至汉中以刘备集团为中心。保留旧十一章的存档编号，按纪年重新排序。点将、行军图、战区与结算共用同一份资料。史传标签用于战役背景，具体操控、招式、奖励、家眷车辆及雷电皆为游戏创作。','[逐将设计卡](boss-cards.md) · [史料与地名](../references/historical-reference/world/README.md) · [原十一回档案](chronicle.md) · [实测](qa/README.md)','## 战役与地图','|回目|年代与地望|叙事主角|敌将|目标与战区|依据|','|---|---|---|---|---|---|'];
for(const s of stages){
 let rivals=Object.entries(s.captains||{}).flatMap(([z,rs])=>rs.map(r=>({...r,z})));
 if(s.opener)rivals.push({title:s.opener,look:'admiral',pattern:s.plan});
 rivals.push({title:s.chief,look:s.officer,pattern:s.opener?'press:扼桥 brace:护主|flank:回军 lunge:破浪':s.plan,trait:s.trait});
 if(s.stage===12)rivals.push({title:'张角',look:'ritualist',pattern:'thunder:天公引雷 sweep:振杖|thunder:连环落雷 call:黄巾列阵'});
 matrix.push('|'+[s.name,s.date+' · '+s.place,s.focus,rivals.map(r=>r.title).join('、'),s.goal+'。'+s.zones.join(' → '),s.grade+' · '+s.note].join('|')+'|');
 for(const r of rivals){
  const rec=records.find(x=>x.name===r.title);
  const refs=rec?'['+rec.name+'研究卡]('+library+'characters/'+rec.id.slice(4)+'.md)':'[演义第'+(r.title==='蔡阳'?'二十八':'二十七')+'回](https://zh.wikisource.org/wiki/三國演義/第0'+(r.title==='蔡阳'?28:27)+'回)';
  const combos=r.pattern.split('|').map((p,j)=>p.split(' ').map((x,k)=>{const a=D.next({id:r.look,script:r.pattern.split('|'),phase:j+1,turn:k,mount:j?0:650,trait:r.trait,beat:0});return a.label+' '+[a.startup,a.active,a.recovery].join('/');}).join('、')).join(' → ');
  cards.push('## '+r.title+' · '+s.name,s.date+' · '+s.place+' · '+(s.zones[r.z]||s.zones.at(-1))+'。'+(rec?.biography||gateData[r.title]+'，演义中的曹营对手。')+' '+refs+'。',s.grade+' · '+s.note+'。'+(rec?.appearance_evidence||'具体年龄、身高、面貌无据。')+' '+(rec?.design_requirements||'按守将设计衣甲，依据通行的汉末甲衣轮廓。')+' 实战沿用 '+r.look+' 整身图组，持'+gear[r.look]+'，外观和动作属于创作。',combos+'。'+features[r.title],outcomes[r.title]||s.after);
 }
}
const triage=['首回','第二回','虎牢之后纪事','虎牢之后纪事','虎牢之后纪事','虎牢之后纪事，避免重复吕布战','第三回','第四回','第五回','第五回收束及邺城纪事','第六回','博望之后纪事','第七回','第八回分救援与守桥','第九回','第十回','第十一回','葭萌点将页可选潼关前传','第十二回','本版未做，宜作救援','第十三回','第十二、十五回','第十四回','第十五回结语','宕渠纪事','第十六回','第十七回','定军纪事','终章结语'];
matrix.push('','## 招募与旧档','关张起始可用。五关后叙邺城重会，赵云加入。长沙之后黄忠加入。第十二回「进兵西川」点将时可接西川援粮，未招募时默认接应。粮关击退截粮先锋，再到涪水击败张任，战报记魏延入队。从下一回起可在故事里点将，也可在自由挑战重访旧关。漏招可从武将图鉴定位，重打本回，不重复领取首通奖励。马超先在潼关前传出战，葭萌以敌将身份登场，成都受降后加入。关羽在入蜀阶段留镇荆州。故事模式以当时已加入且未驻守的角色点将。单人关羽事迹可由已入队同伴在双人模式协演。任一回通关即可在自由模式带已招募者回访已过关卡。','旧纪事读取 chronicle.v1 的通关数，逐项映射已过章节。新增回目从第一处缺口开放，既有章节可重访。写入独立 chronicle.v2，保留旧记录、章节起点及旧九关存档。潼关在葭萌点将页选择，单人马超，单独记录是否完成，不增加主线进度。','## 三十五个候选的去向','|研究编号|节点|处理|','|---|---|---|');
data.proposed_chapters.forEach((c,i)=>matrix.push('|'+c.id+'|'+c.title+'|'+(triage[i]||'汉中王收束之后，留作后篇')+'|'));
matrix.push('','## 美术与玩法界限','为新增主将及长沙绘制八幅原创画面。五关六将有独立头像，可在地图和战斗血条辨认。实战保留完整身体序列。部分守将复用已校准的动作与衣甲，通过军色、武器、出招和战场配对辨认。单独全套图、汉末甲胄逐件复核及马具时代校勘尚待完善。地图使用地点库近似坐标，朱线表现叙事顺序。古城与东岭不定位。长坂救援可在清阵后经过触发，守桥限时有增援。五关后车遇敌停步，护行速度与受阻时间决定每关得分。未设置伤害家眷或强制失败。');
fs.writeFileSync('docs/boss-cards.md',cards.join('\n\n')+'\n');
fs.writeFileSync('docs/annals.md',matrix.join('\n')+'\n');
