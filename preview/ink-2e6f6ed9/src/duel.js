// Actions commit to a direction and lane at wind-up. Landing and recovery have no protection.
const Duel=(()=>{
// windup / active / recovery / reach / depth / movement / damage
const actions={
 shoot:[31,7,32,490,19,0,15],
 counter:[36,8,29,136,19,4,19],gate:[42,10,34,124,33,0,21],twincut:[25,19,29,108,29,3,13],
 thunder:[43,12,32,430,34,0,26],
 dash:[28,17,32,90,24,11,22],ride:[32,21,39,100,26,13,26],flank:[24,16,29,100,22,9,19],
 press:[24,12,29,115,29,4,18],sweep:[33,13,35,128,39,2,24],quake:[41,9,42,106,50,1,29],
 brace:[37,15,35,88,25,7,23],lunge:[22,14,27,131,17,6,21],volley:[29,20,33,460,19,0,15],
 leap:[34,22,37,85,34,7,27],call:[41,6,35,94,26,2,16]
};
const book={
 li:[350,'dash:掠阵 lunge:探锋','flank:侧袭 sweep:回军'],
 dun:[410,'ride:独目奔袭 sweep:横扫','leap:跃扑 dash:追阵'],
 warden:[445,'leap:虎跃 quake:撼地','press:虎步 quake:震庭'],
 ren:[405,'brace:据盾 press:压阵','dash:破围 brace:反推'],
 dao:[390,'dash:追骑 lunge:单突','flank:绕阵 lunge:疾刺'],
 jie:[295,'lunge:先登 flank:斜突','dash:掠桥 lunge:追刺'],
 yan:[320,'leap:扑桥 quake:压桥','sweep:截路 quake:震桥'],
 liao:[410,'volley:飞刃 flank:袭营','dash:疾进 volley:连刃'],
 huangxu:[450,'ride:驰阵 sweep:大开','brace:固垒 leap:破围'],
 boss:[495,'flank:飞将 dash:突阵','leap:跃击 sweep:辕门扫'],
 admiral:[370,'call:号令 flank:移阵','call:护驾 lunge:倚天'],
 chun:[170,'ride:虎豹驰袭 dash:掠阵','flank:迂回 lunge:追锋'],
 pin:[175,'brace:守津 press:拦江','flank:回防 brace:锁渡']
};
function next(e){
 let choices=(e.script?e.script[e.phase-1]:book[e.id][e.phase]).split(' '),[mode,label]=choices[e.turn%choices.length].split(':');
 if(mode==='ride'&&!e.mount)mode='dash';
 if(mode==='call'&&e.called===e.phase){mode='lunge';label=e.script?'回锋':'倚天'}
 let [startup,active,recovery,reach,lane,step,damage]=actions[mode];
 if(mode==='shoot'&&e.phase===2)recovery=6;
 if(e.trait==='drums')recovery-=Math.min(12,Math.floor(e.beat/180)*4);
 if(e.trait==='capture'&&mode==='brace'){step=0;recovery=50;}
 return {mode,label,t:0,startup:startup-(e.phase===2?3:0),active,recovery,reach,lane,step,damage,all:['quake','sweep'].includes(mode),charge:['dash','ride','flank','lunge'].includes(mode)};
}
const exposed=e=>e.attack&&e.attack.t>=e.attack.startup+e.attack.active;
function resist(e,p,a){
 if(!e.command||a.type==='fire')return 1;
 if(exposed(e))return 1.28;
 if(e.attack?.mode==='gate'&&e.attack.t<e.attack.startup&&(p.x-e.x)*e.face>0)return .38;
 if(e.attack?.mode==='counter'&&e.attack.t<e.attack.startup&&(p.x-e.x)*e.face>0)return .46;
 if(e.attack?.mode==='brace'&&(p.x-e.x)*e.face>0)return .32;
 return e.attack?.t>=0?.76:1;
}
return {book,next,exposed,resist};
})();
if(typeof module!=='undefined')module.exports=Duel;
