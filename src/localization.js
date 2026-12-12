// Each entry covers the opening chapter's playable objective and field notes.
const Locale = (() => {
  const packs = {
    'zh-Hans': ['简体中文','开始征战','继续存档','战役大厅','武将图鉴','操作指南','战地手记','黄巾将至，乡民携粮西避。','义军断后，守住乡亭。','跳过','乡民已向西撤离，后队也过了土桥。六年后，诸侯讨董，刘关张再度并骑，直赴虎牢关。','中平元年，黄巾起兵。刘备率乡勇随军讨贼，关羽、张飞在涿郡迎敌。','史书记载','文学演绎','游戏原创','雷声渐歇，张角退入山中。','观看序幕','第一回点将','返回大厅','继续观看'],
    'zh-Hant': ['繁體中文','開始征戰','繼續存檔','戰役大廳','武將圖鑑','操作指南','戰地手記','黃巾將至，鄉民攜糧西避。','義軍斷後，守住鄉亭。','跳過','鄉民已向西撤離，後隊也過了土橋。六年後，諸侯討董，劉關張再度並騎，直赴虎牢關。','中平元年，黃巾起兵。劉備率鄉勇隨軍討賊，關羽、張飛在涿郡迎敵。','史書記載','文學演繹','遊戲原創','雷聲漸歇，張角退入山中。','觀看序幕','第一回點將','返回大廳','繼續觀看'],
    en: ['English','Begin campaign','Continue','Campaign','Warriors','Controls','Field notes','The rebels approach. Families flee west.','The volunteers hold the village road.','Skip','The villagers fled west. The rear guard crossed the bridge. Six years later, the three rode to Hulao Pass against Dong Zhuo.','184 CE. As the Yellow Turbans rise, Liu Bei joins the local volunteers. Guan Yu and Zhang Fei face the rebels in Zhuo Commandery.','Historical record','Literary tradition','Game fiction','Thunder faded. Zhang Jiao withdrew into the hills. ','Watch prologue','Chapter I','Back','Continue watching'],
    ja: ['日本語','出陣','つづきから','戦役','武将図鑑','操作案内','戦地手記','黄巾迫る。村人は穀物を携え西へ。','義勇兵がしんがりを務める。','スキップ','村人は西へ逃れ、後陣も土橋を渡った。六年後、董卓討伐の兵が挙がり、三人は再び馬を並べ、虎牢関へ向かう。','中平元年、黄巾が蜂起。劉備は郷里の義勇兵と討伐に加わる。関羽と張飛は涿郡で敵を迎える。','史書の記録','文学の伝承','本作の創作','雷鳴がやみ、張角は山へ退いた。','序幕を観る','第一回','戻る','再生を続ける']
  };
  const keys = 'name start resume lobby roster guide notes flight stand skip after intro history novel original retreat watch first backHome watchMore'.split(' ');
  const languages = Object.keys(packs);
  function text(key, lang='zh-Hans') {return (packs[lang] || packs['zh-Hans'])[keys.indexOf(key)] ?? key;}
  let language = 'zh-Hans';
  try {const saved=typeof window!=='undefined'&&window.localStorage.getItem('jiling.locale'); if(languages.includes(saved)) language=saved;} catch {}
  function set(lang){if(!languages.includes(lang))return;language=lang;try{localStorage.setItem('jiling.locale',lang);}catch{}}
  return {languages, text, set, get language(){return language;}, t:key=>text(key,language)};
})();
if (typeof module !== 'undefined') module.exports=Locale;
