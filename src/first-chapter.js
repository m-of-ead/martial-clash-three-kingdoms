// First chapter artwork is loaded only on the Zhuo battlefield.
const FirstChapter = (() => {
  function glow(c,x,y,r,color,alpha){
    c.save();c.globalAlpha=alpha;
    const lamp=c.createRadialGradient(x,y,1,x,y,r);
    lamp.addColorStop(0,color);lamp.addColorStop(1,color+'00');
    c.fillStyle=lamp;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
  }
  // A flock lifts off the fields to the west of the advance. At this
  // distance a bird occupies only two tapered brush marks against the sky.
  function birds(c,x,y,t){
    c.save();c.fillStyle='#30211bc7';
    for(const [i,dx] of [0,22,37,51,64].entries()){
      const beat=Math.sin(t*12-i*3.8),lift=beat*4;
      c.save();c.translate(x+dx,y+[0,-8,7,-5,2][i]+3*Math.sin(i+t*3));
      c.scale(1-i*.08,1-i*.08);c.beginPath();
      c.moveTo(-7,lift);c.quadraticCurveTo(-3,-2,0,0);c.quadraticCurveTo(3,-1,6,lift);
      c.quadraticCurveTo(3,.5,0,2);c.quadraticCurveTo(-3,0,-7,lift);c.fill();c.restore();
    }
    c.restore();
  }
  // One composition space for the hand-inked plates, the game and the film
  // master. Only the camera has a zoom. People are drawn as complete cels.
  const smooth=Director.ease, turn=Math.PI*2;
  function plate(c,atlas,id,x=0,y=0,w=960,h=480,dx=x,dy=y){
    const f=atlas.width/2880;
    c.drawImage(atlas,(id%3*960+x)*f,(Math.floor(id/3)*480+y)*f,w*f,h*f,dx,dy,w,h);
  }
  function camera(c,x,y,k){
    c.translate(x,y);c.scale(k,k);c.translate(-x,-y);
  }
  // A torn, tapering edge for the opening aperture and the wave from the drum.
  // The edge holds spatially as the aperture grows. No random noise per frame.
  function aperture(c,x,y,r){
    c.beginPath();
    for(let i=0;i<196;i++){
      const a=i*turn/196,d=r*(1+.019*Math.sin(a*7)+.015*Math.cos(a*13)+.01*Math.sin(i*31));
      c.lineTo(x+d*Math.cos(a),y+d*Math.sin(a));
    }
    c.closePath();
  }
  function wing(c,x,y,s,phase){
    // Shoulder, wrist and primaries lead in turn. Both wing roots stay
    // inside the same rib cage, including at the top of the upstroke.
    c.save();c.translate(x,y);c.rotate(-.09);c.scale(s,s);
    const stroke=Math.sin(phase),fold=Math.cos(phase);
    for(const side of [-1,1]){
      const X=side<0?14:-3,tip=X+side*8-21+6*fold;
      const Y=23*stroke+side*3,T=Y+18*Math.sin(phase-.80)+1;
      const sign=stroke>0?1:-1;
      c.fillStyle=side<0?'#321b12':'#190e09';
      c.beginPath();c.moveTo(9,1);c.quadraticCurveTo(X+12,Y*.67,X+10,Y);
      c.quadraticCurveTo(X+7,Y+(T-Y)*.56,tip+6,T+3*sign);
      for(let i=0;i<5;i++){
        c.lineTo(tip+9-3*i,T-(T-Y)*(.22+.118*i));
        c.lineTo(tip+2-3*i,T-(T-Y)*(.03+.124*i));
      }
      c.quadraticCurveTo(X-14,Y-sign*2,-11,1);c.closePath();c.fill();
      if(side<0){
        c.fillStyle='#160d0b';
        c.beginPath();c.moveTo(24,-3);c.lineTo(16,-3);
        c.quadraticCurveTo(13,-8,6,-5);c.quadraticCurveTo(-4,-7,-13,-1);
        c.lineTo(-28,-2);c.lineTo(-27,3);c.lineTo(-25,5);c.lineTo(-26,7);
        c.lineTo(-12,3);c.quadraticCurveTo(3,8,16,0);c.closePath();c.fill();
      }
    }
    c.restore();
  }
  function dryField(c,a,t){
    const open=smooth(t/.72);
    c.fillStyle='#100c0a';c.fillRect(0,0,960,480);
    c.save();
    const k=1.19+.30*(1-open)-.17*smooth(t/2.19);
    camera(c,432,108,k);
    if(open<1){aperture(c,432,108,62+625*open);c.clip();}
    plate(c,a,0);
    glow(c,427,201,197,'#ffd065',.16+.25*(1-open));
    birds(c,367+86*t,227-48*t,t);
    c.restore();
    if(t<.51)return;
    // Near pennants of withered millet turn against a receding field.
    for(let i=0;i<9;i++){
      const u=smooth((t-.55)/1.65),side=i%2?1:-1;
      c.save();c.translate(480+side*(550-i*17-35*u),516);
      c.rotate(side*(-.14-i*.023)+.04*Math.sin(t*3+i));
      c.fillStyle=i%3?'#26140f':'#1a0f0b';
      const h=96+9*i;
      c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-9,-h,30,-h-18);
      c.quadraticCurveTo(2,-h,-6,0);c.fill();
      c.beginPath();c.moveTo(0,-h*.32);c.quadraticCurveTo(28,-h*.82,67,-h*.47);
      c.quadraticCurveTo(32,-h*.63,0,-h*.28);c.fill();c.restore();
    }
    if(t>.94)wing(c,35+(t-.94)*390,222-(t-.94)*158,.41+.38*(t-.94),t*12);
    if(t>1.57){
      const u=(t-1.57)/.62;
      wing(c,-115+1110*u,336-249*u,1.09+u*u*3.34,11*u+1.15);
    }
  }
  function lastGrain(c,a,t){
    c.save();
    const u=smooth((t-2.1)/2.2);
    camera(c,443,362,1.008+.136*u+.21*smooth((t-3.92)/.37));
    plate(c,a,1);
    const light=.5-.5*Math.cos(Math.PI*u);
    c.save();c.globalCompositeOperation='screen';
    c.beginPath();c.moveTo(641,80);c.lineTo(684,88);c.lineTo(479,374);
    c.lineTo(344,371);c.closePath();c.clip();
    glow(c,477,325,240,'#ffc069',.06+.12*light);
    for(let i=0;i<22;i++){
      const y=108+(i*37+15*t+i%5*t)%253;
      c.fillStyle='rgba(255,231,155,'+(.3+.32*Math.sin(7*i+t))+')';
      c.fillRect(742-.77*y+47*Math.sin(i*3.65+t),y,2,1.2);
    }
    c.restore();
    // The last kernel follows a ballistic arc. Keep its cast shadow on the wood.
    const d=t-3.125,dt=Math.max(0,d);
    const lift=d<0?390-1560*(d+.5)**2:d<.174?17*(1-(d/.087-1)**2):d<.26?4*(1-((d-.217)/.043)**2):0;
    if(d>-.5){
      const x=479-75*Math.max(0,-d)-23*Math.min(1,dt*3),y=371-lift;
      c.fillStyle='rgba(56,25,5,'+(.68*(1-smooth(lift/35)))+')';
      c.beginPath();c.ellipse(x-4,374,7,2,0,0,turn);c.fill();
      c.save();c.translate(x,y);c.rotate(-.34+Math.min(.31,d)*19);
      c.fillStyle='#e6a23a';c.strokeStyle='#71300c';c.lineWidth=1.2;
      c.beginPath();c.ellipse(0,0,6.5,3.5,0,0,turn);c.fill();c.stroke();
      c.fillStyle='#ffdf8d';c.beginPath();c.ellipse(-.4,-1,4,1,0,0,turn);c.fill();c.restore();
    }
    // The passing ox and collector cut across the doorway. The sliver of
    // light closes on the grain. Fold the last sound of the bowl into the drum.
    const closing=smooth((t-3.35)/.94);
    if(closing){
      const x=1010-closing*458;
      const shade=c.createLinearGradient(x-150,216,x+19,304);
      shade.addColorStop(0,'#160c0500');shade.addColorStop(1,'#160c05cc');
      c.fillStyle=shade;c.fillRect(0,0,960,480);
    }
    glow(c,455,366,85,'#ffd35c',.20+.26*smooth((t-3.16)/.51));
    c.restore();
  }
  function wakeDrum(c,a,t){
    const d=t-4.5,hit=smooth((d+.23)/.23),rebound=smooth(d/.37);
    c.save();
    const shock=Math.sin(d*83)*Math.exp(-14*Math.max(0,d))*(d>0?1:0);
    camera(c,474,233,1.04+.24*(1-hit)+.044*shock+.14*rebound);
    plate(c,a,2);
    if(d>=0){
      glow(c,476,229,235,'#fff08c',.56*Math.exp(-7*d));
      for(let i=0;i<2;i++){
        const f=Math.max(0,d-.068*i);
        c.strokeStyle='rgba(113,39,10,'+(.73*(1-smooth(f/.31)))+')';c.lineWidth=2+5*Math.exp(-20*f);
        aperture(c,473,228,23+540*f);c.stroke();
      }
    }
    const x=475+(1-hit)*383+rebound*536,y=234-295*(1-hit)-148*rebound+6*shock;
    glow(c,x-6,y+12,85,'#40120d',.77*hit*(1-rebound));
    c.translate(x,y);c.rotate(.44-.73*(1-hit)-.4*rebound);
    plate(c,a,8,265,13,683,122,-62,-62);c.restore();
  }
  function prophet(c,a,t){
    const u=smooth((t-4.82)/1.98);
    c.save();
    if(t<5.31){aperture(c,474,227,10+616*smooth((t-4.82)/.49));c.clip();}
    camera(c,582,116,1.027+.16*(1-u));
    plate(c,a,3);
    // A shaft of dawn runs along the gap in the clouds to the leader's eye.
    c.globalCompositeOperation='screen';
    const beam=smooth((t-5.05)/1.12),x=510*beam;
    c.beginPath();c.moveTo(0,2);c.bezierCurveTo(179,124,347,235,535,115);
    c.lineTo(525,203);c.bezierCurveTo(306,233,112,151,0,102);c.closePath();c.clip();
    glow(c,x,145-90*(1-beam)**2,147,'#ff9f1d',.5);
    c.restore();
    glow(c,519,152,103,'#f19a32',.32*Math.exp(-18*(t-6.15)**2));
  }
  // A broad saffron standard crosses the lens between the field and the town.
  // A rigid painted fold rides a moving staff. The two loose pennants trail it.
  function standard(c,a,x,y,k,angle,t){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);
    c.fillStyle='#342019';c.fillRect(-6,-15,12,950);
    c.fillStyle='#976036';c.fillRect(-2,0,3,906);
    c.save();c.rotate(.034*Math.sin(9*t));
    plate(c,a,8,258,136,700,332,-8,-4);
    c.restore();
    for(let i=0;i<2;i++){
      const f=Math.sin(10*t-i*1.2);
      c.fillStyle=i?'#e99b19':'#b9660b';c.beginPath();
      c.moveTo(0,306+i*5);c.bezierCurveTo(60,301,99,340+38*f,236,329+28*f);
      c.bezierCurveTo(128,356+16*f,60,322,0,321+i*3);c.fill();
    }
    c.restore();
  }
  function rising(c,a,t){
    const u=smooth((t-6.69)/2.06);
    c.save();
    camera(c,827,116,1.032+.225*(1-u));
    plate(c,a,4);
    const stack=7*t;
    for(let i=0;i<7;i++){
      const age=(i/7+t*.43)%1;
      glow(c,741+age*86+4*Math.sin(stack+i),123-112*age,13+44*age,'#201920',.39*(1-age));
    }
    glow(c,737,126,26+5*Math.sin(stack*4),'#ff7114',.45+.14*Math.cos(stack*6));
    birds(c,695-60*(t-6.75),99-77*u,t);
    c.restore();
    // Dust rises from the feet, never over the horizon.
    for(let j=0;j<4;j++)glow(c,377+131*j-94*u,363-31*j-24*u,90+21*j,'#ffa851',.10*Math.sin(u*Math.PI));
    standard(c,a,139-210*u,114-93*u,.69+.12*u,.38-.135*u,t);
  }
  function muster(c,a,t){
    const u=smooth((t-8.82)/2.55),drop=smooth((t-8.95)/.59);
    c.save();
    camera(c,539,151,1.019+.134*u);
    plate(c,a,5);
    // Gravity pays paper off the roll. Revealed ink stays registered on
    // the left jamb. Draw both spindles at the same diameter at every tick.
    c.save();c.translate(163,30);
    c.rotate(.014*(1-u)*Math.sin(7*t));
    c.scale(.86,.86);
    const bounce=t<9.54?0:12*Math.sin((t-9.54)*34)*Math.exp(-(t-9.54)*14);
    const show=Math.round(394*drop-bounce);
    c.fillStyle='rgba(11,7,3,.45)';c.fillRect(-79,29,179,24+show);
    plate(c,a,8,20,8,231,36+show,-116,0);
    plate(c,a,8,20,438,231,35,-116,36+show);
    c.restore();
    c.save();
    c.globalCompositeOperation='screen';
    glow(c,204+399*u,152-25*u,109,'#ffcd73',.18*Math.sin(Math.PI*u));
    c.restore();c.restore();
  }
  function throughGate(c,a,t){
    // The two shots coexist on either side of a real post. There is never
    // a full brown frame. The apparent speed is highest as the camera passes it.
    const f=(t-8.47)/.56,x=-186+1340*(.36*f+.64*smooth(f));
    rising(c,a,t);
    c.save();c.beginPath();c.moveTo(0,0);c.lineTo(x+108,0);
    c.lineTo(x+78,480);c.lineTo(0,480);c.closePath();c.clip();
    muster(c,a,t);c.restore();
    c.save();c.translate(x+18,-14);c.rotate(.06);c.scale(1.12,1.12);
    c.shadowColor='#150e0b';c.shadowBlur=15;
    plate(c,a,5,145,0,160,457,0,0);
    c.fillStyle='#dfa75776';c.fillRect(157,0,2,457);
    c.restore();
  }
  function brush(c,x,y,w,h,progress,reverse){
    if(progress>=1)return;
    c.beginPath();c.moveTo(x-2,reverse?y+h+1:y-1);
    for(let d=-2;d<=w+2;d+=2){
      const rough=5*Math.sin(d*.12)+21*Math.sin(27*d)+9*Math.sin(d*5);
      const edge=(h+186)*progress-84+(d/w-.5)*102+rough;
      c.lineTo(x+d,y+(reverse?h-edge:edge));
    }
    c.lineTo(x+w+1,reverse?y+h+1:y-1);c.closePath();c.clip();
  }
  function flight(c,a,t){
    // Follow beside the family. On each footfall the view settles. Cut on
    // the boy looking back along the road, opposite his father's eye line.
    const dt=t-11,step=dt*16.1;
    c.save();
    const drift=49*dt+4*Math.sin(step*.5);
    c.translate(-8-drift,-10+4*Math.sin(step)-1.3*Math.sin(2*step));
    c.scale(1.1,1.1);
    plate(c,a,11);
    c.restore();
    // Dry stalks turn in the slipstream near the lens, against the dark tunic.
    for(let i=0;i<5;i++){
      const u=dt-i*.263,x=143+u*(661+50*i),y=499-114*u-20*i;
      if(x<-130||x>1050)continue;
      c.save();c.translate(x,y);c.rotate(-.45-.76*Math.sin(u*6+i));
      c.fillStyle=i%2?'#e29038af':'#48200dae';c.beginPath();c.moveTo(1,-3);
      c.quadraticCurveTo(22,-9,64,0);c.quadraticCurveTo(23,-4,-26,7);c.fill();c.restore();
    }
    const sun=smooth((dt-1.13)/.49);
    glow(c,798-117*sun,104,214,'#ffd77a',.04+.28*sun);
  }
  function oath(c,a,t){
    // Take the old shot off screen BEFORE any likeness of Liu Bei enters.
    // All three faces share the same eye-line; a new colour is printed on each orchestral beat.
    c.fillStyle='#100b08';c.fillRect(0,0,960,480);
    for(let i=0;i<3;i++){
      const d=t-Director.portraitBeats[i],x=i*320;
      c.save();
      c.beginPath();c.rect(x,0,320,480);c.clip();
      const k=1.009+.096*(1-smooth((d+.13)/.4))+.031*smooth((d-.46)/1.21);
      camera(c,x+212,139,k);
      if(d<.24){
        c.globalAlpha=.225;
        plate(c,a,6,x,0,320,480,x,0);
        c.globalAlpha=1;
      }
      if(d>=-.155){
        brush(c,x-41,-12,402,504,smooth((d+.155)/.35),i===1);
        plate(c,a,6,x,0,320,480,x,0);
        c.globalCompositeOperation='screen';
        glow(c,x+194+131*d,143,121,'#ffda83',.43*Math.exp(-24*(d-.11)**2));
      }
      c.restore();
      if(i){
        c.fillStyle='#100804';
        c.beginPath();c.moveTo(x-3,0);c.lineTo(x+2,0);c.lineTo(x,214);
        c.lineTo(x+4,480);c.lineTo(x-3,480);c.fill();
      }
    }
  }
  // Two complete, independently moving silhouettes. Never split a rider to
  // colour the horse. The same registered seat and footstep keys run in play.
  let theatre;
  function inkPlane(c,art,draw,color){
    if(!theatre){
      theatre=document.createElement('canvas');theatre.width=960;theatre.height=480;
    }
    const pen=theatre.getContext('2d');
    pen.clearRect(0,0,960,480);pen.save();
    draw(pen);
    pen.globalCompositeOperation='source-atop';pen.fillStyle=color;pen.globalAlpha=.89;pen.fillRect(0,0,960,480);
    pen.restore();
    c.save();c.shadowBlur=1.4;c.shadowColor='#ffd768bd';c.shadowOffsetY=-1.3;
    c.drawImage(theatre,0,0);c.restore();
  }
  function crest(x,drift,row){
    const u=x+drift;
    return row===0 ? 289+6*Math.sin(u*.0091)+3*Math.cos(u*.022)+1.2*Math.cos(u*.05) :
      420+8*Math.sin(u*.008)+3.8*Math.cos(u*.037);
  }
  function verge(c,drift,row,colour){
    c.fillStyle=colour;c.beginPath();
    for(let x=-2;x<965;x+=2){
      const u=x+drift,y=crest(x,drift,row);
      c.lineTo(x,y+1.2*Math.cos(u*1.3));
    }
    c.lineTo(963,480);c.lineTo(-3,480);c.closePath();c.fill();
    c.fillStyle=row?'#160f11':'#461c15';
    for(let i=Math.floor(drift/27);i*27<=drift+1010;i++){
      const x=i*27-drift+14*Math.sin(i*77),y=crest(x,drift,row);
      for(let j=0;j<5;j++){
        const dx=8*Math.sin(i*71+j*19),h=(row?7:3)+(row?22:12)*Math.sin(i*121+j*102);
        c.beginPath();c.moveTo(x+dx,y+3);c.lineTo(x+dx-4+j*2,y-h);
        c.lineTo(x+dx+2.2,y+2);c.fill();
      }
    }
  }
  function crossing(c,a,art,t){
    const d=1.02+(t-14.4)*1.026;
    const back=86*d,front=144*d;
    c.save();
    camera(c,474,190,1.02+.068*smooth(d/3.02));
    plate(c,a,7);birds(c,275+103*d,128-27*d,t);
    c.restore();
    const far='#361816',near='#160f11';
    c.save();
    c.beginPath();
    for(let x=0;x<=960;x+=2)c.lineTo(x,crest(x,back,0)+1.1*Math.cos((x+back)*1.3));
    c.lineTo(960,480);c.lineTo(0,480);c.closePath();c.clip();
    // The valley below the road carries its own painted terrain. Fly the
    // camera along the cliff, at a different speed to both streams of people.
    c.translate(-23-33*d,0);c.scale(1.121,1.121);c.translate(0,-75);
    plate(c,a,7);
    c.restore();
    const mist=c.createLinearGradient(0,289,0,427);
    mist.addColorStop(0,'#4a1e17e8');mist.addColorStop(.17,'#a74b2a8e');
    mist.addColorStop(.49,'#fb812440');mist.addColorStop(.96,'#6a231982');
    verge(c,back,0,mist);
    // Clip in screen space so distant hooves cannot drop below the ridge.
    inkPlane(c,art,p=>{
      for(const [i,id] of ['guan','liu','zhang'].entries()){
        const x=178+297*d-i*242;
        if(x<-130||x>1110)continue;
        const k=[.662,.643,.654][i];
        const step=Math.floor(18+d*(297+86)*6/(292*k)+i*2.3);
        const pose=StageArt.plan({id:id==='liu'?'guan':id,mount:650,hp:100,walk:1,
          armed:true,equipment:true,face:1,z:0,stride:step*23});
        const horse=pose[0],floor=horse.y+horse.h;
        p.save();p.translate(x,crest(x,back,0)+2);p.scale(k,k);
        if(id==='liu'){
          const [sx,sy]=Poses.frames.horse[horse.i].seat;
          StageArt.paint(p,art,[horse],0,-floor,1);
          cast(p,art,'liu-rest',sx,sy-floor);
        }else StageArt.paint(p,art,pose,0,-floor);
        p.restore();
      }
    },far);
    for(let j=0;j<3;j++){
      const x=84+297*d-j*242;
      if(x<-80||x>1250)continue;
      glow(c,x-25,crest(x,back,0)-6,46,'#ff9c39',.32);
    }
    verge(c,front,1,near);
    inkPlane(c,art,p=>{
      for(const [i,name] of ['runner','basket','mother','mat','farmer','elder','potter'].entries()){
        const x=273+i*189-340*d;
        if(x<-105||x>1050)continue;
        const k=[.85,.81,.86,.76,.91,.84,.82][i];
        const step=Math.floor(12+d*(340-144)*6/(154*k)+i*2.7)%6;
        const m=Village.clips[name][step],w=m.crop[2]/m.density,h=m.crop[3]/m.density;
        p.save();p.translate(x,crest(x,front,1)+2);p.scale(-k,k);
        p.drawImage(art['village-props'],...m.crop,-w/2,-h,w,h);p.restore();
      }
    },near);
  }
  // Stroke order is local to the approved hand-painted lettering. Each
  // path only exposes real gold under the brush, no typeface substitution.
  const strokes=[
    [0, .08, 58, 95,146,159,176],[.042,.12,48,70,229,150,215],
    [.09,.21,61,18,315,273,220],[.153,.29,58,192,98,165,435],
    [.104,.201,57,292,192,382,162],[.175,.292,56,263,259,451,177],
    [.213,.322,50,329,260,299,347],[.245,.354,49,371,235,363,303],
    [.283,.369,41,346,269,400,248],[.314,.412,55,267,350,390,282],
    [.226,.29,53,406,134,477,162],[.268,.463,80,368,98,491,371],
    [.401,.486,48,473,362,474,212],
    [.333,.425,62,518,202,663,162],[.387,.485,51,531,254,661,230],
    [.446,.554,62,500,318,701,274],
    [.443,.544,53,747,143,721,332],[.476,.573,62,745,182,897,127],
    [.512,.64,67,892,111,909,348],[.554,.596,45,758,199,859,179],
    [.57,.621,51,797,189,799,296],[.59,.634,54,755,248,864,226],
    [.618,.667,54,756,291,871,253],[.634,.698,58,736,329,874,305],
    [.652,.71,71,919,317,788,378]
  ];
  function imprint(c,a,t){
    const finish=Director.titleHit,elapsed=t-finish;
    // The advancing armies converge in the darkness around the same sun.
    // Black sweeps diagonally from the right. Its bristles lead the gold.
    if(elapsed<-.688){
      const u=smooth((elapsed+.978)/.29);
      c.save();c.beginPath();c.moveTo(963,-2);
      for(let y=-2;y<=485;y+=2){
        const dx=19*Math.sin(y*417)+11*Math.sin(y*.31)+17*Math.sin(y*.082);
        c.lineTo(1050+.6*(480-y)-1440*u+dx,y);
      }
      c.lineTo(963,486);c.closePath();c.clip();
      camera(c,481,210,1.116);plate(c,a,10);c.restore();return;
    }
    c.save();
    camera(c,481,210,1+.116*(1-smooth((elapsed+.688)/.796)));
    plate(c,a,10);
    c.restore();
    glow(c,480,444,166,'#f6ad39',.38*Math.exp(-8*(elapsed-.27)**2));
    c.save();
    const k=.882+.043*(1-smooth((elapsed+.19)/.26))+.013*smooth((elapsed-.06)/1.61);
    c.translate(480,222);c.scale(k,k);c.translate(-480,-240);
    const p=elapsed+.735;
    if(p<.72){
      c.beginPath();
      for(const [start,stop,width,x,y,u,v] of strokes){
        if(p<=start)continue;
        const dx=u-x,dy=v-y,r=width*.5/Math.hypot(dx,dy),s=smooth((p-start)/(stop-start));
        const hx=x+s*dx,hy=y+s*dy;
        c.moveTo(x-dy*r,y+dx*r);
        c.lineTo(hx-dy*r,hy+dx*r);c.lineTo(hx+dy*r,hy-dx*r);
        c.lineTo(x+dy*r,y-dx*r);c.closePath();
      }
      c.clip();
    }
    c.shadowColor='#100804';c.shadowOffsetY=6;c.shadowBlur=9;
    plate(c,a,9);c.restore();
    if(elapsed>=0){
      c.save();
      c.globalCompositeOperation='overlay';
      c.fillStyle='rgba(255,214,156,'+.71*Math.exp(-7*elapsed)+')';c.fillRect(0,0,960,480);
      const x=(elapsed-.055)*1070;
      const g=c.createLinearGradient(x-202,0,x+120,91);
      g.addColorStop(0,'#ffbd3300');g.addColorStop(.48,'#fff6cbba');g.addColorStop(1,'#f3ae3a00');
      c.fillStyle=g;c.fillRect(0,0,960,480);
      c.restore();
    }
    c.save();
    c.globalAlpha=.82*smooth((t-18.36)/.39);
    c.fillStyle='#080e1d';c.fillRect(0,0,960,480);c.restore();
  }
  function drawComic(c,art,scene){
    const a=art.overture,t=scene.t/60;
    c.save();
    if(t<2.1)dryField(c,a,t);
    else if(t<4.25)lastGrain(c,a,t);
    else if(t<6.75){
      if(t<5.31)wakeDrum(c,a,t);
      if(t>=4.82)prophet(c,a,t);
    }else if(t<8.47)rising(c,a,t);
    else if(t<9.03)throughGate(c,a,t);
    else if(t<11)muster(c,a,t);
    else if(t<12.6)flight(c,a,t);
    else if(t<14.4)oath(c,a,t);
    if(t>6.46&&t<7.05){
      const u=(t-6.46)/.59;
      standard(c,a,1010-2825*u,-346+178*u,2.41,.12,t);
    }
    if(t>=14.4&&t<Director.titleHit-.688)crossing(c,a,art,t);
    if(t>=Director.titleHit-.978)imprint(c,a,t);
    c.restore();
  }
  function legend(c,x,y,label,opacity,large=false){
    if(opacity<=0)return;
    c.save();c.translate(x,y);c.globalAlpha=opacity;
    const h=large?42:27,w=large?50:37,bottom=label.length*h+17;
    c.fillStyle='#20100beb';
    c.beginPath();c.moveTo(1,1);c.lineTo(w+1,-2);c.lineTo(w,bottom-2);
    c.lineTo(0,bottom);c.closePath();c.fill();
    c.fillStyle='#bf3d1b';c.fillRect(-3,1,4,bottom);
    c.fillStyle='#fce3ab';c.textAlign='center';c.textBaseline='middle';
    c.font='bold '+(large?37:23)+'px "Kaiti SC","STKaiti","KaiTi","Songti SC",serif';
    [...label].forEach((letter,i)=>c.fillText(letter,w/2+1,10+(i+.5)*h));
    c.restore();
  }
  function comicCaption(c,drawText,scene){
    const t=scene.t/60;
    let line='';
    for(const [at,text] of Director.titleCaptions)if(t>=at)line=text;
    if(t<2.1)legend(c,47,40,'光和七年',smooth((t-.28)/.25)*(1-smooth((t-1.89)/.2)));
    if(t>=5.25&&t<6.71)legend(c,72,213,'巨鹿张角',smooth((t-5.25)/.15)*(1-smooth((t-6.49)/.19)));
    if(t>=6.89&&t<8.55)legend(c,72,213,'黄巾起事',smooth((t-6.89)/.19)*(1-smooth((t-8.36)/.18)));
    if(t>=9&&t<10.98)legend(c,868,278,'涿郡告急',smooth((t-9)/.26)*(1-smooth((t-10.86)/.12)));
    if(t>=12.6&&t<14.4)Director.portraitBeats.forEach((at,i)=>
      legend(c,i*320+35,296,['刘备','关羽','张飞'][i],smooth((t-at)/.14),true));
    if(!line)return;
    c.save();
    const shade=c.createLinearGradient(0,390,0,480);
    shade.addColorStop(0,'#140e0a00');shade.addColorStop(.81,'#0d0908b5');shade.addColorStop(1,'#0c0806de');
    c.fillStyle=shade;c.fillRect(0,390,960,90);
    c.shadowOffsetY=2;drawText(line,480,454,25,'#fff1d4','center');
    c.restore();
  }
  function caption(c,drawText,shot) {
    const shade=c.createLinearGradient(0,370,0,480);
    shade.addColorStop(0,'#170f0900');shade.addColorStop(.48,'#170e0bbe');shade.addColorStop(1,'#120c0af5');
    c.fillStyle=shade;c.fillRect(0,370,960,110);
    c.fillStyle='#bf482f';c.fillRect(37,404,4,18);
    drawText(shot.speaker,51,419,17,'#efbd70');
    drawText(shot.line,36,455,25,'#fff2d5');
  }
  function cast(c,art,key,x,y,scale=1,face=1) {
    const m=ChapterCast[key];
    if(!m)return;
    c.save();c.translate(x,y);c.scale(face*scale,scale);
    c.drawImage(art['chapter-cast'],...m.crop,-m.anchor[0],-m.anchor[1],m.width,m.height);c.restore();
  }
  function uniform(c,art,part,x,y,face) {
    const coat='coat-'+part.id+'-'+part.i;
    if(!ChapterCast[coat])return;
    const m=Poses.frames[part.id][part.i],ox=x+face*(part.x+m.origin[0]),oy=y+part.y+m.origin[1];
    cast(c,art,coat,ox,oy,1,face);
    c.save();c.translate(ox,oy);c.scale(face,1);c.translate(...m.face);
    c.rotate(Math.atan2(m.belt[1]-m.face[1],m.belt[0]-m.face[0])-Math.PI/2);
    cast(c,art,'yellow-wrap',0,0,Math.max(.77,Math.min(1.14,(m.skull||21)/22)));
    c.restore();
  }
  function backdrop(c,art,row) {
    const image=art['camp-ground'],h=image.height/2;
    c.drawImage(image,0,row*h,image.width,h,0,0,960,480);
  }
  function camp(c,art,t) {
    const s=1.005+.025*Director.ease(t/180);
    c.save();c.translate(480,268);c.scale(s,s);c.translate(-480,-268);
    backdrop(c,art,0);
    glow(c,642,74,94,'#fce6bc',.18);
    for(const x of [343,384,561,611,674]){
      const flame=.5+.26*Math.sin(t*.27+x)+.17*Math.cos(t*.69+x);
      glow(c,x,169,17+14*flame,'#ff9030',.48*flame);
      glow(c,x,168-flame*3,7,'#fff49e',flame);
    }
    cast(c,art,t<92?'master-rest':'master-awake',480,348,1.06);
    glow(c,325,339,62,'#ffa449',.21+.06*Math.sin(t*.19));
    c.lineWidth=2;
    for(let i=0;i<3;i++){
      c.strokeStyle='rgba(226,213,176,'+(.18-i*.039)+')';c.beginPath();
      for(let k=0;k<=32;k++){const y=344-k*3,x=339+i*4+Math.sin(k*.11+t*.014+i)*k*.25;c.lineTo(x,y);}
      c.stroke();
    }
    c.restore();
    if(t<23){c.fillStyle='rgba(8,14,29,'+(.82*(1-Director.ease(t/23)))+')';c.fillRect(0,0,960,480);}
  }
  return {drawComic,comicCaption,caption,cast,camp,backdrop,uniform,glow,birds};
})();
