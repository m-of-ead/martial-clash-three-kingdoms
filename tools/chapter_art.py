"""Pack the painted prologue and registered, whole-body actors."""
import json
import subprocess
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageOps
from image_util import parts
from prologue_art import build as build_prologue

ART=Path('art')
OUT=Path('assets')
DENSITY=1.75

def source(name):
    return Image.open(ART/('ch01-'+name+'.webp'))

def build():
    build_prologue()
    grounds=Image.new('RGB',(960,960))
    for row,name in enumerate(('camp','after-field')):
        grounds.paste(ImageOps.fit(source(name),(960,480),Image.Resampling.LANCZOS),(0,row*480))
    grounds.save(OUT/'camp-ground.webp',quality=73,method=6)
    pack=Image.new('RGBA',(1536,4096));rows={};x=y=height=0
    def add(name,img,scale,anchor):
        nonlocal x,y,height
        img=img.crop(img.getchannel('A').getbbox())
        width=img.width*scale; h=img.height*scale
        resized=img.resize((round(width*DENSITY),round(h*DENSITY)),Image.Resampling.LANCZOS)
        if x+resized.width+2>pack.width: x=0;y+=height+4;height=0
        assert y+resized.height<=pack.height
        pack.paste(resized,(x,y))
        rows[name]=dict(crop=[x,y,*resized.size],width=round(width,2),height=round(h,2),anchor=[round(width*anchor[0],2),round(h*anchor[1],2)])
        x+=resized.width+4;height=max(height,resized.height)
    camp=parts(source('campsprites'),2,2)
    for name,im in zip(['master-rest','master-awake'],camp[:2]):
        add(name,im,.39,(.5,1))
    riders=parts(source('liu-command'),2,1)
    rider_scale=154/riders[0].getchannel('A').getbbox()[3]
    for name,im,anchor in zip(['liu-rest','liu-point'],riders,[(.52,.64),(.40,.64)]):
        add(name,im,rider_scale,anchor)
    feet=parts(source('liu-foot'),2,1)
    for name,im in zip(['liu-stand','liu-address'],feet):
        add(name,im,162/feet[0].height,(.52 if name=='liu-stand' else .36,1))
    rebels=parts(source('yellow-line'),3,2)
    for i,(name,im) in enumerate(zip(['spear-ready','spear-wind','spear-strike','shield-ready','shield-wind','shield-strike'],rebels)):
        add('yellow-'+name,im,152/rebels[3 if i>=3 else 0].height,([.38,.36,.29,.45,.40,.30][i],1))
    # An original painted wrap, registered to each combat pose below.
    wrap=rebels[0].crop((0,0,230,142))
    mask=Image.new('L',wrap.size)
    ImageDraw.Draw(mask).polygon([(19,82),(52,62),(85,47),(113,49),(142,54),(150,45),
        (156,31),(174,21),(194,18),(209,23),(216,36),(195,41),(174,51),(161,65),
        (149,64),(135,74),(116,80),(88,88),(72,102),(53,121),(20,135),(28,119),
        (50,93),(72,80),(100,73),(123,67),(139,60),(115,62),(88,58),(61,69),(43,83),(18,89)],fill=255)
    wrap.putalpha(Image.fromarray(np.minimum(np.asarray(wrap.getchannel('A')),np.asarray(mask))))
    add('yellow-wrap',wrap,.32,(.923,.313))
    aid,standard=parts(source('relief'),2,1)
    add('villagers-aid',aid,141/aid.height,(.50,1))
    add('fallen-colours',standard,128/standard.width,(.45,1))
    mounted=parts(source('deng-rider'),2,1)
    for i,im in enumerate(mounted):
        add(['deng-ride','deng-ride-hit'][i],im,.210,[(.37,.65),(.24,.66)][i])
    base=parts(source('heroesprites'),3,2)[3:]
    for name,im in zip(['guard','raise','strike'],base):add('deng-'+name,im,.37,(.46,1))
    steps=source('axeman').convert('RGBA')
    # The original wash behind this particular sheet has partial opacity.
    # Remove the neutral paper wash before finding individual actor silhouettes.
    rgb=np.asarray(steps.convert('RGB'),dtype=np.int16);brightness=rgb.min(axis=2);chroma=rgb.max(axis=2)-brightness
    coverage=np.clip(np.maximum((217-brightness)/22,(chroma-11)/13),0,1)
    alpha=np.minimum(np.asarray(steps.getchannel('A')),np.uint8(coverage*255))
    steps.putalpha(Image.fromarray(alpha))
    for name,im in zip(['step0','step1','step2','hurt','fallen','recover'],parts(steps,3,2)):
        add('deng-'+name,im,.365,(.47,1))
    commander = parts(source('cheng-foot'),3,2)
    reference_height = commander[0].getchannel('A').getbbox()
    standing_scale = 159 / (reference_height[3] - reference_height[1])
    for name,im in zip(['guard','step0','step1','wind','cut','fallen'],commander):
        add('cheng-'+name,im,standing_scale,(.43,1))
    # Pigment overlays retain each infantryman's existing foot planting, hands,
    # weapon, and facial painting. The same registered poses drive both kits.
    poses=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./src/poses')))"]))
    for role in ['levy','guard','archer','retainer']:
        sheet=Image.open(OUT/(role+'.webp')).convert('RGBA')
        for index,m in enumerate(poses['frames'][role]):
            x0,y0,w,h=m['crop']; native=m.get('density',poses['density'])
            xx,yy=np.meshgrid(np.arange(w)/native-m['origin'][0],np.arange(h)/native-m['origin'][1])
            head=np.array(m['face']); belt=np.array(m['belt']);axis=belt-head
            length=np.linalg.norm(axis); dx,dy=axis/length
            depth=(xx-head[0])*dx+(yy-head[1])*dy
            cross=(xx-head[0])*dy-(yy-head[1])*dx
            data=np.array(sheet.crop((x0,y0,x0+w,y0+h)))
            rgb=data[:,:,:3].astype(float);r,g,b=rgb.transpose(2,0,1)
            upper=(depth>12)&(depth<length+11)&(np.abs(cross)<23)
            cloth=(r>g*1.08)&(g>b*1.07)&(r-g<83)
            sash=(np.abs(cross+(depth-28)*.35)<7)&(depth<length-1)
            alpha=np.where(upper & (cloth|sash),data[:,:,3],0).astype('uint8')
            if not alpha.any():continue
            light=rgb@np.array([.31,.57,.12])
            data[:,:,:3]=np.clip(light[:,:,None]*[1.39,1.07,.48],0,255)
            data[:,:,3]=alpha
            im=Image.fromarray(data);box=im.getchannel('A').getbbox();im=im.crop(box)
            anchor=((m['origin'][0]*native-box[0])/im.width,(m['origin'][1]*native-box[1])/im.height)
            add('coat-'+role+'-'+str(index),im,1/native,anchor)
    pack.crop((0,0,pack.width,y+height)).save(OUT/'chapter-cast.webp',quality=77,alpha_quality=64,method=6)
    Path('src/chapter-cast.js').write_text('const ChapterCast='+json.dumps(rows,separators=(',',':'))+';\n')
if __name__=='__main__':build()
