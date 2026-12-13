"""Pack intact side-view saddle paintings, registering the pelvis and both weapon grips."""
from pathlib import Path
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
from officer_forms import tile,pack
from spear_scale import manifest
from village_cavalry_art import write_manifest

# Face, belt, saddle centre X, rear and leading hand, visible tip on the 1080px study.
marks = {
 'ma':[
 ((166,57),(154,163),145,(113,192),(233,113),(357,30)),
 ((550,67),(529,164),500,(474,158),(601,199),(730,249)),
 ((898,59),(889,161),866,(839,181),(948,130),(1073,72)),
 ((177,417),(168,516),148,(115,536),(249,529),(388,524)),
 ((534,415),(561,517),542,(590,489),(484,562),(359,656)),
 ((912,415),(948,516),929,(1018,519),(843,518),(680,516))],
 'guan':[
 ((147,34),(145,106),128,(105,133),(198,83),(318,6)),
 ((520,41),(514,105),491,(478,120),(576,146),(711,172)),
 ((872,34),(866,105),846,(826,129),(928,96),(1050,26)),
 ((149,300),(145,379),126,(100,399),(202,378),(332,318)),
 ((529,298),(536,378),518,(532,383),(458,408),(304,440)),
 ((885,300),(912,374),892,(933,379),(828,373),(694,347))],
 'zhang':[
 ((171,49),(174,169),147,(125,174),(230,95),(342,7)),
 ((533,57),(530,168),499,(511,166),(604,200),(718,251)),
 ((894,52),(889,168),856,(850,178),(962,134),(1071,79)),
 ((148,409),(179,524),148,(117,548),(229,493),(337,435)),
 ((486,409),(539,524),511,(564,495),(448,553),(307,619)),
 ((880,409),(932,525),899,(968,504),(850,504),(672,505))],
 'huang':[
 ((171,49),(169,156),141,(204,128),(254,135),(301,85)),
 ((512,69),(500,159),473,(493,92),(623,158),(681,180)),
 ((866,52),(861,157),834,(835,104),(973,165),(1009,31))]
}
marks['zhao']=[
 ((157,59),(143,149),119,(110,165),(212,139),(342,99)),
 ((516,65),(498,148),466,(462,147),(593,184),(718,239)),
 ((874,63),(863,146),831,(818,167),(915,182),(1062,216))]
marks['wei']=[
 ((158,414),(144,509),121,(133,531),(143,527),(333,466)),
 ((513,416),(494,521),453,(434,527),(579,524),(719,600)),
 ((871,418),(859,523),826,(838,535),(855,540),(1024,569))]
marks['rear-zhao']=[
 ((231,75),(288,186),267,(350,137),(160,219),(9,297)),
 ((669,72),(721,188),706,(771,151),(563,146),(408,150))]
marks['rear-wei']=[
 ((236,481),(284,604),276,(162,640),(151,648),(9,737)),
 ((688,481),(735,604),721,(578,555),(565,560),(406,545))]
marks['rear-huang']=[
 ((245,929),(292,1065),260,(284,962),(96,1042),(12,1090)),
 ((673,929),(732,1067),712,(738,961),(484,986),(418,963))]
# Face-to-near-boot calibration at rest. Every frame on one study uses the
# same magnification, even when a chin drops toward the breastplate.
face_to_boot={'guan':154,'zhang':149,'ma':146,'huang':140,'wei':142,'zhao':143}
face_y={'guan':-83,'zhang':-75,'ma':-76,'huang':-73,'wei':-72,'zhao':-73}
sole_y={'guan':[250,249,250,520,520,521], 'zhang':[344,344,344,705,706,705],
        'ma':[343,344,344,706,707,706], 'huang':[346]*3,'zhao':[315]*3,'wei':[684]*3,
        'rear-zhao':[393,394],'rear-wei':[808,808],'rear-huang':[1291,1294]}
armory={'ma':(5,204),'guan':(0,244),'zhang':(2,260),'zhao':(1,204)}
def isolated(master,face):
    binary=master.getchannel('A').point(lambda a:255 if a>32 else 0)
    work=binary.filter(ImageFilter.MaxFilter(3))
    ImageDraw.floodfill(work,face,128)
    mask=work.point(lambda p:255 if p==128 else 0).filter(ImageFilter.MaxFilter(5))
    cut=master.copy()
    cut.putalpha(ImageChops.multiply(master.getchannel('A'),mask))
    return cut

def with_weapon(im,m,local,rear,front,tip,prop,length,density=1.5):
    # Replace only exposed portions, preserve the painted hands and sleeve intersections.
    hands=[np.array(local(p)) for p in (rear,front)]
    u=hands[1]-hands[0];u/=np.linalg.norm(u)
    v=np.array([-u[1],u[0]])
    # The advance grip sits a little forward of the balance point.
    tail=22 if m.get("study")=="guan-stroke" else min(54,length*.23)
    butt=hands[0]-u*tail
    end=butt+u*length
    pad=math.ceil(length*density)
    canvas=Image.new('RGBA',(im.width+2*pad,im.height+2*pad))
    canvas.paste(im,(pad,pad))
    origin=np.array(m['origin'])*density+pad
    rear_px=hands[0]*density+origin
    front_px=hands[1]*density+origin
    tip_px=np.array(local(tip))*density+origin
    yy,xx=np.ogrid[:canvas.height,:canvas.width]
    old_axis=tip_px-front_px;old_axis/=np.linalg.norm(old_axis)
    along=(xx-front_px[0])*old_axis[0]+(yy-front_px[1])*old_axis[1]
    across=-(xx-front_px[0])*old_axis[1]+(yy-front_px[1])*old_axis[0]
    raw=np.asarray(canvas).copy()
    # Protect the connected costume and limbs. An unbounded eraser along
    # the old shaft used to cut straight through the waist or cape.
    alpha=im.getchannel('A').point(lambda a:255 if a>30 else 0)
    thick=alpha.filter(ImageFilter.MinFilter(9))
    costume=Image.new('L',canvas.size)
    for landmark in (m['face'],m['belt']):
        xy=tuple(round((a+b)*density) for a,b in zip(m['origin'],landmark))
        if thick.getpixel(xy)==255:ImageDraw.floodfill(thick,xy,128)
    body=thick.point(lambda a:255 if a==128 else 0).filter(ImageFilter.MaxFilter(13))
    costume.paste(body,(pad,pad))
    exposed=np.asarray(costume)==0
    raw[exposed&(along>8)&(along<np.linalg.norm(tip_px-front_px)+5)&(np.abs(across)<(23 if length==244 else 14)),3]=0
    back=(xx-rear_px[0])*u[0]+(yy-rear_px[1])*u[1]
    cross=(xx-rear_px[0])*v[0]+(yy-rear_px[1])*v[1]
    # The ferrule is the only painted item behind the rear grip on this narrow band.
    raw[exposed&(back<-8)&(np.abs(cross)<5),3]=0
    output=Image.fromarray(raw)
    width=1.34 if m.get("study")=="guan-stroke" else 1
    w=round(length*density);weapon=prop.resize((w,max(3,round(w*width*prop.height/prop.width))),Image.Resampling.LANCZOS)
    if m.get('study')=='guan-stroke':
        # Give the crescent room to read against banners at phone scale.
        cut=round(.79*w)
        join=round(.71*w)
        h=weapon.height
        shaft=weapon.crop((0,0,cut,h)).resize((join,h),Image.Resampling.LANCZOS)
        crown=weapon.crop((cut,0,w,h)).resize((w-join,h),Image.Resampling.LANCZOS)
        weapon.paste(shaft,(0,0));weapon.paste(crown,(join,0))
    # The shaft axis is taken near its straight rear quarter, independent of curved blade form.
    alpha=np.asarray(weapon)[:,:,3];axis=float(np.average(np.arange(weapon.height),weights=alpha[:,w//4]))
    b=butt*density+origin
    mat=(u[0],u[1],-b@u,v[0],v[1],axis-b@v)
    layer=weapon.transform(canvas.size,Image.Transform.AFFINE,mat,Image.Resampling.BICUBIC)
    output.alpha_composite(layer)
    fingers=Image.new('L',output.size);d=ImageDraw.Draw(fingers)
    for x,y in [rear_px,front_px]:d.ellipse((x-8,y-7,x+8,y+7),fill=255)
    output.paste(canvas,mask=fingers.filter(ImageFilter.GaussianBlur(.65)))
    box=output.getchannel('A').getbbox()
    m['origin']=list(np.round((origin-np.array(box[:2]))/density,2))
    m['spearEnds']=[list(np.round(butt,2)),list(np.round(end,2))]
    m['contact']=m['spearEnds'][1];m['propLength']=length
    return output.crop(box)

def build():
    path=Path('src/chronicle-poses.js');data=manifest(path)
    base=manifest(Path('src/poses.js'))['frames']|data
    gear=manifest(Path('src/unarmed-poses.js'))['armaments']
    props=Image.open('assets/armaments.webp').convert('RGBA')
    drawings=[]
    for key,row in marks.items():
        name=key.removeprefix('rear-')
        source='zhao-wei' if name in ('zhao','wei') else name
        master=Image.open('art/hero-rear-strikes.webp' if key.startswith('rear-') else 'art/'+source+'-saddle-strikes.webp').convert('RGBA')
        width=867 if key.startswith('rear-') else 1080
        master=master.resize((width,round(master.height*width/master.width)),Image.Resampling.LANCZOS)
        ref=base[name][0]
        scale=face_to_boot[name]/(sole_y[key][0]-row[0][0][1])
        # The forward clip now has its own complete sequence. Only turns live here.
        frames=list(zip(sole_y[key],row))
        for sole,(face,belt,seat_x,rear,hand,tip) in (frames if key.startswith('rear-') else frames[3:]):
            root=(seat_x,sole-(face_y[name]+face_to_boot[name])/scale)
            single=isolated(master,face)
            im,m,local=tile(single,width,(0,0,*single.size),face,belt,root,scale,ref['head'])
            m.update(owner=name, study=key, studyScale=round(scale,6), bootY=local((seat_x,sole))[1], grip=local(hand),contact=local(tip),gear=ref['gear'])
            if name in armory:
                j,length=armory[name];x,y,w,h=gear[j]['crop']
                im=with_weapon(im,m,local,rear,hand,tip,props.crop((x,y,x+w,y+h)),length)
                m['weaponMaster']='armaments/'+str(j)
            elif name=='huang':
                m['nock']=local(rear)
                m['slope']=(tip[1]-rear[1])/abs(tip[0]-rear[0])
            m['front']=round(im.width/1.5-m['origin'][0],2)
            drawings.append((im,m))
    data['hero-cuts']=pack('hero-cuts',drawings,quality=72)
    write_manifest(path,'ChroniclePoses',data)

if __name__=='__main__':
    build()
