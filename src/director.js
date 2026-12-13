// Fixed-step cues share one clock with the game. A cue owns presentation,
// never player health, checkpoints or the simulation's battle clock.
const Director = (() => {
  const seconds = 60;
  const opening = [
    ['P01', 4.25, '汉末 · 光和七年', '我爹说，打了雷，就有雨了。', 'wind'],
    ['P02', 4.5, '太平道起事', '可那天我听见的，是战鼓。', 'drum'],
    ['P03', 2.25, '幽州 · 涿郡', '', 'muster'],
    ['P04', 7.75, '涿郡义兵', '爹背着我往外跑。只有他们三个，迎了上去。', 'hooves'],
    ['C01', 3, '太平道营中 · 张角', '苍天已死！黄天当立！', 'ritual'],
    ['C02', 3, '幽州 · 涿郡　程远志', '众将听令！一举击溃汉军！', 'clash'],
    ['C03', 3, '乡道 · 避兵', '往西跑！拉住娃，别走散了！', 'flight'],
    ['C04', 3, '涿郡义兵 · 刘备', '', 'hooves'],
    ['C05', 2, '义兵出阵', '', 'charge']
  ];
  // Let the bystander finish each thought. No one reads the edict aloud.
  const titleCaptions = [
    [.25,'我爹说，'], [1.94,'打了雷，就有雨了。'], [4.12,''],
    [4.97,'可那天，我听见的，'],[7.48,'是战鼓。'], [8.61,''],
    [10.88,'爹背着我往外跑。'], [12.64,''],
    [12.87,'只有他们三个，'], [14.79,'迎了上去。'], [15.91,'']
  ];
  const portraitBeats=[12.72,13.17,13.62],titleHit=16.5;
  const titleLength=opening.slice(0,4).reduce((t,s)=>t+s[1],0);
  const openingLength=opening.reduce((t,s)=>t+s[1],0);
  const challenge = [['B05', 3.5, '黄巾主将 · 程远志', '涿郡义兵，可敢与我一战！', 'challenge']];
  const ending = [
    ['E01', 3, '涿郡 · 战后', '乡亲们，快救人！把伤员抬到村口！', 'homeward'],
    ['E02', 4, '刘备', '今日虽胜，天下之乱，才刚开始。', 'homeward']
  ];
  const sequences = {opening,challenge,ending};
  function start(kind='opening') {
    return {kind,t:0,index:0,local:0,entry:0,people:[]};
  }
  // Seconds in the continuous AAC reel. The orders name the actual party.
  const orders={
    guan: [27.75,'云长破阵，我护乡亲！','关羽','大哥放心！'],
    zhang:[43.25,'翼德开路，我护乡亲！','张飞','且看俺的！'],
    duo:  [48.25,'云长、翼德，速去解围！','关羽 · 张飞','驾！'],
    free: [53.25,'诸位将军，速去解围！','义兵出阵','护住乡亲，跟我上！']
  };
  function company(party) {
    if(party.length===2&&party.some(p=>p.id==='guan')&&party.some(p=>p.id==='zhang'))return orders.duo;
    if(party.length===1){
      if(party[0].id==='guan')return orders.guan;
      if(party[0].id==='zhang')return orders.zhang;
    }
    return orders.free;
  }
  function audioPlan(kind,party){
    if(kind==='ending')return [[openingLength,7]];
    if(kind==='challenge')return [[openingLength+7,3.5]];
    const at=company(party)[0],split=openingLength-5;
    return at===split?[[0,openingLength]]:[[0,split],[at,5]];
  }
  function cue(scene,party) {
    const [id,length,who,written,sound]=sequences[scene.kind][scene.index];
    let line=written,speaker=who;
    if(id==='C04')line=company(party)[1];
    if(id==='C05')[,,speaker,line]=company(party);
    return {id,length:Math.round(length*seconds),speaker,line,sound};
  }
  function advance(scene,party) {
    scene.t++;scene.local++;
    if(scene.local<cue(scene,party).length)return false;
    if(scene.index===sequences[scene.kind].length-1)return true;
    scene.index++;scene.local=0;
    return false;
  }
  function ease(n) {n=Math.max(0,Math.min(1,n));return n*n*(3-2*n);}
  function camera(id,local) {
    if(id==='C02')return 1170;
    if(id==='C03')return 1170-1000*ease(local/180);
    if(id==='C04')return 170-750*ease(local/112);
    if(id==='C05')return -580*(1-ease(local/119));
    return 0;
  }
  return {start,cue,advance,camera,ease,sequences,portraitBeats,titleHit,audioPlan,titleCaptions,titleLength,openingLength};
})();
if(typeof module!=='undefined')module.exports=Director;
