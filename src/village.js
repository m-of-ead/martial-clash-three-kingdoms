// The opening runs on a separate fixed-step clock. Each whole-body cycle and
// the wheel are driven by that villager's distance along the road.
const Village = (() => {
  const poses=(typeof module!=='undefined'?require('./poses'):Poses).frames['village-props'];
  const clips={};
  for(const m of poses)if(m.owner)(clips[m.owner]??=[]).push(m);
  // name, initial centre, road depth, local speed, initial step, distance per two steps
  const procession=[
    ['runner',122,418,5.65,1,172],['basket',200,316,5.50,4,162],
    ['mat',349,367,4.90,2,176],['potter',455,323,4.92,3,158],
    ['porter',668,418,4.15,0,160],['elder',711,313,4.58,5,154],
    ['mother',836,375,4.72,2,164],['farmer',976,319,5.25,4,177],
    ['carrier',1138,410,4.60,1,165]
  ];
  const scaleAt=y=>Math.min(1,.71+(y-310)*.003);
  function cartPose(m,distance){
    const {handle,axle}=clips.cart[0],radius=clips.wheel[0].radius;
    const dx=axle[0]-handle[0],dy=axle[1]-handle[1],length=Math.hypot(dx,dy);
    const rise=-m.hand[1]-radius;
    return {offset:Math.sqrt(length*length-rise*rise),angle:Math.asin(rise/length)-Math.atan2(dy,dx),spin:distance/radius,radius};
  }
  function frame(t){
    const people=[];
    for(const [id,start,y,speed,offset,cycle] of procession){
      const scale=scaleAt(y),distance=speed*t;
      const phase=Math.floor(distance*6/cycle+offset)%6;
      const m=clips[id][phase],x=start-distance*scale;
      const cart=id==='porter'?cartPose(m,distance):null;
      // The axle advances steadily, with the handle pitching slightly in the hand.
      const origin=cart?m.hand[0]+cart.offset-172:m.face[0]-19;
      if(x+origin*scale>0)people.push({id,x,y,scale,m,origin,cart});
    }
    return people;
  }
  function start(){return {t:0,people:frame(0),entry:0};}
  const entryTime=38;
  return {clips,frame,start,entryTime,cartPose,store:{x:1250,y:305,scale:.63}};
})();
if (typeof module !== 'undefined') module.exports = Village;
