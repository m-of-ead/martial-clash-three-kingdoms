"""Register whole mounted paintings. World size comes from one calibration per study."""
from pathlib import Path
import math
import numpy as np
from PIL import Image,ImageDraw,ImageFilter,ImageChops
from stroke_marks import HERO, COMMANDS, WRISTS
from hero_saddle_art import face_to_boot, face_y, armory, with_weapon
from spear_scale import manifest
from village_cavalry_art import write_manifest

HERO_DENSITY=2.0
COMMAND_DENSITY=1.5
M=Path('src/chronicle-poses.js')

def figure(source, width, face):
    # Seed the actual opaque figure rather than slicing at the boundary of a cell.
    mask=source.getchannel('A').point(lambda a:255 if a>40 else 0)
    work=mask.filter(ImageFilter.MaxFilter(3))
    if not work.getpixel(face):raise ValueError(('face outside actor',face))
    ImageDraw.floodfill(work,face,128)
    mask=work.point(lambda a:255 if a==128 else 0).filter(ImageFilter.MaxFilter(5))
    layer=source.copy()
    layer.putalpha(ImageChops.multiply(source.getchannel('A'),mask))
    box=layer.getchannel('A').getbbox()
    if box[2]-box[0]>width*.49:raise ValueError(('mixed silhouettes',face,box))
    return layer.crop(box),box

def separate_blade(image, meta, rear, front):
    # Disconnect only the free shaft in open air. Flood from the face to keep every
    # connected costume pixel, including the underarm, waist and bent near leg.
    density=meta["density"]
    origin=np.array(meta['origin'])
    wrist=(origin+front)*density
    direction=np.array(front)-rear
    direction/=np.linalg.norm(direction)
    normal=np.array([-direction[1],direction[0]])
    alpha=image.getchannel('A')
    face=tuple(round(t) for t in (origin+meta['face'])*density)
    for distance in (12,19,27,36):
        mask=alpha.point(lambda a:255 if a>=20 else 0)
        center=wrist+direction*distance
        ImageDraw.Draw(mask).line([tuple(center-normal*21),tuple(center+normal*21)],fill=0,width=5)
        ImageDraw.floodfill(mask,face,128)
        connected=mask.point(lambda a:255 if a==128 else 0).filter(ImageFilter.MaxFilter(3))
        yy,xx=np.mgrid[:image.height,:image.width]
        ahead=(xx-wrist[0])*direction[0]+(yy-wrist[1])*direction[1]
        removed=(np.asarray(connected)==0)&(np.asarray(alpha)>80)&(ahead>distance+6)
        if removed.sum()<28:continue
        preserve=np.where(ahead<distance-3,255,np.asarray(connected)).astype(np.uint8)
        out=image.copy();out.putalpha(ImageChops.multiply(alpha,Image.fromarray(preserve)))
        return out
    return image

def ready_frames():
    import json
    return json.loads(Path('art/field-ready.json').read_text())

def build():
    data=manifest(M);poses=manifest(Path('src/poses.js'))['frames']|data
    atlas=[];gear=manifest(Path('src/unarmed-poses.js'))['armaments']
    arms=Image.open('assets/armaments.webp').convert('RGBA')
    for file,(width,groups) in {**{key:(w,{key:values}) for key,(w,values) in HERO.items()},**COMMANDS}.items():
        master=Image.open('art/'+file+'-downstroke.webp').convert('RGBA')
        native=master.width/width
        for actor,points in groups.items():
            density=HERO_DENSITY if actor in HERO else COMMAND_DENSITY
            first=points[0];ref=poses[actor][0]
            if actor in HERO:
                height=face_to_boot[actor];boot=face_y[actor]+height
            else:
                base=poses[actor+'-seat'][0]
                height=np.clip(-ref['face'][1],130,151)
                trunk_scale=ref['trunk']/math.hypot(first[0]-first[2],first[1]-first[3])
                scale=math.sqrt(trunk_scale*height/(first[5]-first[1]))
                height=scale*(first[5]-first[1])
                boot=-24+scale*(first[5]-first[3])
            scale=height/(first[5]-first[1])
            for step,pt in enumerate(points):
                fx,fy,bx,by,heel,sole,*grips=pt
                palm=grips[-4:-2];tip=grips[-2:]
                # Register the hip to the same near stirrup throughout the clip.
                toe_offset=(first[4]-first[2])*scale+5
                root=(heel-toe_offset/scale,sole-boot/scale)
                def local(p):return [round((v-a)*scale,2) for v,a in zip(p,root)]
                part,box=figure(master,master.width,(round(fx*native),round(fy*native)))
                im=part.resize(tuple(max(1,round(t*scale*density/native)) for t in part.size),Image.Resampling.LANCZOS)
                origin=[round((a-b/native)*scale,2) for a,b in zip(root,box[:2])]
                m=dict(owner=actor,step=step,study=actor+'-stroke',studyScale=round(scale,6),density=density,
                       origin=origin,face=local((fx,fy)),belt=local((bx,by)),bootY=round(boot,2),head=ref['head'],
                       grip=local(palm),contact=local(tip),gear=ref['gear'],trunk=round(math.hypot(fx-bx,fy-by)*scale,2))
                if actor in armory:
                    index,length=armory[actor];x,y,w,h=gear[index]['crop']
                    im=separate_blade(im,m,np.array(local(grips[:2])),np.array(local(palm)))
                    im=with_weapon(im,m,local,grips[:2],palm,tip,arms.crop((x,y,x+w,y+h)),length,density)
                    m.update(weaponMaster='armaments/'+str(index))
                if actor in WRISTS:
                    m['otherWrist']=local(WRISTS[actor][step])
                    # Keep the original painted blade and front grip; the butt extends behind the armour.
                    from spear_scale import extend
                    base=poses['officer-forms'][{'dao':0,'li':4,'chun':8,'jie':12,'xun':16}[actor]]
                    length=base['propLength']
                    x,y=m['origin'];hx,hy=m['grip'];tx,ty=m['contact']
                    im,dx,dy,ends=extend(im,((x+hx)*1.5,(y+hy)*1.5,(x+tx)*1.5,(y+ty)*1.5),length,hidden=True)
                    m['origin']=[x+dx/1.5,y+dy/1.5]
                    m['spearEnds']=[[ends[j]/1.5-x,ends[j+1]/1.5-y] for j in [0,2]]
                    m['propLength']=m['gear']=length
                if actor=='huang':
                    m.update(nock=local(grips[:2]),slope=(tip[1]-grips[1])/max(1,tip[0]-grips[0]))
                m['front']=round(im.width/density-m['origin'][0],2)
                atlas.append((im,m))
    x=y=line=0;positions=[]
    for im,m in atlas:
        if x+im.width+2>3072:x=0;y+=line+3;line=0
        positions.append((x,y));m['crop']=[x,y,*im.size]
        x+=im.width+3;line=max(line,im.height)
    sheet=Image.new('RGBA',(3072,y+line))
    for (im,_),pos in zip(atlas,positions):sheet.paste(im,pos)
    sheet.save('assets/strokes.webp',method=6,quality=80,alpha_quality=45)
    data['strokes']=[m for _,m in atlas]
    for actor,m in ready_frames().items():data[actor+'-ready']=[dict(m,owner=actor)]
    write_manifest(M,'ChroniclePoses',data)

if __name__=='__main__': build()
