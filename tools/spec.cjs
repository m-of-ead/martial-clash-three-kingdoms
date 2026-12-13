const K=require('../src/engine'),fs=require('fs');
let moves=[];
for(const [index,h] of K.heroes.entries())for(const classic of [false,true])for(const mounted of [false,true])for(const type of (mounted?['normal','rush','special','rear','wave']:['normal','air','rush','special','throw','signature']))for(let n=0;n<(type==='normal'?3:1);n++){
 const a=K.move(index,type,n,mounted,classic);moves.push({hero:h.id,classic,mounted,...a,duration:a.startup+a.active+a.recovery,hitstop:a.heavy?7:4,invulnerability:type==='throw'?25:type==='special'?40:0});
}
fs.writeFileSync('docs/frame-data.json',JSON.stringify({basis:'independent tuning; ticks at 60 Hz excluding contact freeze',heroes:K.heroes,stages:K.stages,moves},null,2)+'\n');
