// Evidence records are referenced by stable IDs from the field notes and research guide.
const Culture = (() => {
  const sources = {
    annals: ['三国志 · 先主传', 'https://zh.wikisource.org/wiki/三國志/卷32'],
    generals: ['三国志 · 蜀书六', 'https://zh.wikisource.org/wiki/三國志/卷36'],
    weiyan: ['三国志 · 魏延传', 'https://zh.wikisource.org/wiki/三國志/卷40'],
    han: ['后汉书 · 皇甫嵩朱儁列传','https://zh.wikisource.org/wiki/後漢書/卷71'],
    novel: ['三国演义 · 第一回','https://zh.wikisource.org/wiki/三國演義/第001回'],
    granary: ['The Met · Granary Tower · 13.100.11','https://www.metmuseum.org/art/collection/search/52010'],
    tower: ['The Met · Courtyard with Watchtower','https://www.metmuseum.org/art/collection/search/49520']
  };
  const records = [
    {id:'zhuo-volunteers',layer:'history',source:'annals',topics:['刘备','义军','黄巾'],use:'opening',note:'州郡募义兵，刘备随邹靖讨黄巾。传中未详述涿郡的逐场交锋。'},
    {id:'cheng-duel',layer:'novel',source:'novel',topics:['程远志','关羽','张飞'],use:'chapter-1-boss',note:'涿郡迎战程远志取自小说第一回。'},
    {id:'zhang-jiao',layer:'history',source:'han',topics:['张角','黄巾'],use:'secret-duel',note:'张角领导起事，史书记其病死。'},
    {id:'storm',layer:'original',topics:['张角','雷法','招式'],use:'secret-duel',note:'无阵亡迎隐藏战、三阶段引雷与回满体力均为游戏创作。'},
    {id:'granary-model',layer:'history',source:'granary',topics:['东汉','仓廪','建筑'],use:'grain-store',note:'陶仓明器提供汉代储粮生活的背景。场景中的木构仓舍及门洞采用游戏比例，涿郡地方形制待考。'},
    {id:'village-escort',layer:'original',topics:['粮车','乡民','村落'],use:'chapter-1-prologue',note:'乡民携家人和乡粮沿渠撤离，义军接着据守村口。'},
    {id:'five-generals',layer:'history',source:'generals',topics:['关羽','张飞','赵云','黄忠','马超'],use:'recruitment',note:'蜀书将五人的传记合卷。游戏以“五虎”为后世的文化称谓。'},
    {id:'wei-yan',layer:'history',source:'weiyan',topics:['魏延','部曲','入蜀'],use:'convoy',note:'魏延以部曲随先主入蜀。解锁用的援粮挑战为本作另拟。'},
    {id:'named-arms',layer:'novel',source:'novel',topics:['青龙偃月刀','丈八蛇矛'],use:'gear',note:'兵器名称及辨识轮廓承接文学传统。刀长、重量感、打击范围按游戏尺度设计。'},
    {id:'saddle-stroke',layer:'original',topics:['骑战','动作','兵器','甲胄'],use:'animation',note:'整身绘制，髋部随鞍，重心前移时衣甲随躯干叠压。没有足够证据重建个人招法。'},
    {id:'courtyard',layer:'history',source:'tower',topics:['汉代','院落','望楼'],use:'environment',note:'陶制建筑模型提供院落体量参照；战斗空间、城门间距及横向展开为游戏设计。'},
    {id:'drum-cadence',layer:'original',topics:['音乐','声音','军令'],use:'audio',note:'入战、告捷与补给由本作合成节奏提示，不主张复原汉代军乐。'}
  ];
  function find(term) {return records.filter(r=>[r.id,r.layer,r.use,...r.topics,r.note].some(v=>v.includes(term)));}
  return {sources,records,find};
})();
if(typeof module!=='undefined')module.exports=Culture;
