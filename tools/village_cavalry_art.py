"""Bake Zhang Fei's complete spear around actual hand landmarks, and pack the village.
Artist coordinates use 750px-wide full-sheet previews. Nothing scales per action at runtime.
"""
import json
import math
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter
from image_util import parts
from pack_roles import F, pack, repack_horse
from spear_scale import manifest

D = 1.5
LENGTH = 260
# Face, lower waist, rear grip, forward grip, head height. Facing right.
FOOT = [
 (106,36,96,95,87,96,139,92,21),(297,37,282,96,284,94,327,92,21),
 (482,37,466,96,474,94,507,93,21),(681,39,668,97,675,96,704,96,21),
 (104,222,111,278,74,252,136,245,21),(290,226,273,280,287,260,330,250,20),
 (476,232,446,283,488,252,522,249,21),(684,240,640,281,691,259,732,260,21),
 (111,405,97,462,109,444,143,445,21),(246,399,270,454,264,461,307,454,21),
 (381,464,440,479,418,496,463,497,21),(660,395,674,456,654,461,708,460,21)]
SEAT = [
 (139,41,130,106,128,120,181,115,21),(395,39,383,102,373,108,437,105,21),
 (638,43,632,104,605,69,688,71,21),(152,294,115,346,210,320,228,316,22),
 (394,292,385,353,374,344,430,343,21),(600,279,634,337,632,353,678,350,23)]
# The pelvis sits between the thighs, behind the near knee.
SADDLE = [(125,149),(378,146),(626,148),(115,388),(375,390),(627,399)]
# Fractions measured along the full shaft at the back hand, including the butt.
HAND_AT = [.40,.40,.40,.40,.34,.29,.36,.24,.37,.47,.47,.42]
SEAT_AT = [.40,.40,.45,.30,.37,.47]

def write_manifest(path, name, obj):
    Path(path).write_text('const '+name+'='+json.dumps(obj,separators=(',',':'))+';\nif(typeof module!=="undefined")module.exports='+name+';\n')

def opaque_box(im):
    return im.getchannel('A').point(lambda a:255 if a>90 else 0).getbbox()

def isolate(im, index, mounted, face):
    # Connected silhouettes can overhang a regular cell. Select the component containing
    # this face on the whole sheet, preserving its absolute registration and soft edges.
    w=750; h=round(im.height*w/im.width); alpha=im.getchannel('A')
    mask=alpha.resize((w,h)).point(lambda a:255 if a>72 else 0)
    ImageDraw.floodfill(mask,face,128)
    mask=mask.point(lambda a:255 if a==128 else 0).filter(ImageFilter.MaxFilter(5)).resize(im.size)
    masked=im.copy();masked.putalpha(ImageChops.multiply(alpha,mask))
    box=opaque_box(masked)
    if not box or box[2]-box[0]<90:raise ValueError(('body seed',mounted,index))
    return masked.crop(box),box

def make_weapon():
    im=Image.open('art/serpent-spear.webp').convert('RGBA')
    im=im.crop(opaque_box(im))
    # Discard faint generation noise well away from the painted weapon.
    im.putalpha(im.getchannel('A').point(lambda a:0 if a<15 else a))
    return im

def hand_layer(body, grips, scale):
    hand=Image.new('L',body.size);d=ImageDraw.Draw(hand)
    for x,y in grips:
        rx,ry=6.3*scale,4.9*scale
        d.ellipse((x-rx,y-ry,x+rx,y+ry),fill=255)
    hand=hand.filter(ImageFilter.GaussianBlur(.65))
    out=body.copy();out.putalpha(ImageChops.multiply(body.getchannel('A'),hand));return out

def with_spear(body,grips,weapon,fraction):
    (x,y),(gx,gy)=grips
    angle=math.atan2(gy-y,gx-x); co,si=math.cos(angle),math.sin(angle)
    length=LENGTH*D; w=weapon.width; scale=length/(w-1)
    mid=weapon.height*.47
    # Inverse map through the grip to the original painting. A single transform
    # places socket, blade and shaft, so changing direction cannot split the tip.
    pad=math.ceil(length); size=(body.width+2*pad,body.height+2*pad)
    X=x+pad;Y=y+pad
    affine=(co/scale,si/scale,fraction*(w-1)-(X*co+Y*si)/scale,
           -si/scale,co/scale,mid+(X*si-Y*co)/scale)
    layer=weapon.transform(size,Image.Transform.AFFINE,affine,Image.Resampling.BICUBIC)
    out=Image.new('RGBA',size);out.paste(body,(pad,pad));out.alpha_composite(layer)
    out.alpha_composite(hand_layer(body,grips,D),(pad,pad))
    box=opaque_box(out)
    return out.crop(box),pad-box[0],pad-box[1],(co,si)

# Border of the near thigh and greave where it overlaps the far leg.
# Points follow the painted seam in full-sheet coordinates, top to bottom.
FAR_LEG_SEAMS=[
 [(171,125),(157,136),(164,145),(166,155),(164,164),(157,174),(149,191),(149,204)],
 [(418,122),(404,134),(409,143),(410,154),(406,163),(400,176),(393,190),(392,203)],
 [(668,124),(653,136),(654,147),(655,156),(651,166),(644,178),(638,195),(639,205)],
 [(162,365),(146,379),(151,389),(152,399),(149,408),(142,420),(136,431),(133,445)],
 [(420,368),(410,380),(414,391),(415,400),(411,410),(403,425),(399,437),(398,448)],
 [(685,366),(668,379),(671,388),(670,402),(666,410),(657,425),(653,436),(653,448)]]

def split_far_leg(body,i,left,top,pixel,width_scale):
    seam=FAR_LEG_SEAMS[i]
    boundary=[((x-left)*pixel*width_scale,(y-top)*pixel) for x,y in seam]
    polygon=[*boundary,(body.width,boundary[-1][1]),(body.width,boundary[0][1])]
    mask=Image.new('L',body.size)
    ImageDraw.Draw(mask).polygon(polygon,fill=255)
    mask=mask.filter(ImageFilter.GaussianBlur(.5))
    alpha=body.getchannel('A')
    far=body.copy();far.putalpha(ImageChops.multiply(alpha,mask))
    body.putalpha(ImageChops.multiply(alpha,ImageChops.invert(mask)))
    box=opaque_box(far)
    return far.crop(box),box[:2]

def actors(model,source,marks,weapon,reference=None):
    mounted=model.endswith('-seat');im=Image.open('art/'+source+'.webp').convert('RGBA')
    k=im.width/750;frames=[];items=[];bare=[];unarmed=[];far_parts=[];far_frames=[]
    for i,(fx,fy,bx,by,rx,ry,gx,gy,head) in enumerate(marks):
        patch,box=isolate(im,i,mounted,(fx,fy));left,top=box[0]/k,box[1]/k
        floor=box[3]/k;trunk=math.hypot(fx-bx,fy-by)
        scale=136/(floor-fy) if not mounted and i<4 else math.sqrt(56.8/trunk*19.6/head)
        if not mounted and 4<=i<=7:
            scale=min(scale,19.3816*1.025/head,55.0829*1.025/trunk)
        root,base=SADDLE[i] if mounted else (bx,floor)
        # Narrow Zhang's broad cape, shoulder silhouette and greaves together,
        # before mounting the rigid spear at the newly registered grip positions.
        width_scale=.86 if mounted else .90
        if mounted:
            scale*=.93
            base=fy-(reference[i]['face'][1]+8)/scale
        pixel=scale*D
        body=patch.resize((round(patch.width/k*pixel*width_scale),round(patch.height/k*pixel)),F)
        grips=[((a-left)*pixel*width_scale,(b-top)*pixel) for a,b in [(rx,ry),(gx,gy)]]
        ox,oy=(root-left)*scale*width_scale,(base-top)*scale
        data=dict(origin=[ox,oy],face=[(fx-root)*scale*width_scale,(fy-base)*scale],belt=[(bx-root)*scale*width_scale,(by-base)*scale],
                  trunk=math.hypot((fx-bx)*width_scale,fy-by)*scale,head=head*scale,gear=0,front=body.width/D-ox,source=list(patch.size),preview=list(body.size))
        bare.append(body);unarmed.append({**data})
        fraction=(SEAT_AT if mounted else HAND_AT)[i]
        if mounted:
            leg,(ax,ay)=split_far_leg(body,i,left,top,pixel,width_scale)
            far_parts.append(leg);far_frames.append({'offset':[ax/D-ox,ay/D-oy]})
        painted,dx,dy,(co,si)=with_spear(body,grips,weapon,fraction)
        hand=[(rx-root)*scale*width_scale,(ry-base)*scale]
        ends=[[hand[0]+t*LENGTH*co,hand[1]+t*LENGTH*si] for t in [-fraction,1-fraction]]
        data.update(origin=[ox+dx/D,oy+dy/D],grip=hand,spearEnds=ends,gear=LENGTH,propLength=LENGTH,
                    spearMetres=round(LENGTH/86.5,3),front=painted.width/D-ox-dx/D)
        items.append(painted);frames.append(data)
    def save(name,poses,records):
        if not mounted:
            card=Image.new('RGBA',(462,275));ox,oy=records[0]['origin'];card.paste(poses[0],(round((116-ox)*D),round((174-oy)*D)));card.save('assets/'+name+'-stand.webp',quality=90)
        return pack(name,poses,records,D,3)
    if mounted:
        # The two layers share the same saddle axes. Store tightly trimmed far legs
        # on the rider atlas so boarding or changing chapter needs no extra file.
        pack(model,items+far_parts,frames+far_frames,D,3)
        for frame,far in zip(frames,far_frames):frame['farLeg']=far
        return {model:frames}
    result={model:save(model,items,frames)}
    if not mounted:result['zhang-foot']=save('zhang-foot',bare,unarmed)
    return result

def pack_expressions():
    # Two expressions per character from paired portraits, indexed in engine order.
    width,height=252,336
    sheet=Image.new('RGB',(6*width,2*height))
    # Mugshots keep the crest and beard within an individually registered vertical crop.
    centers=[.52,.48,.52,.53,.50,.50]
    for group,columns in enumerate([[0,2,1],[3,5,4]]):
        src=Image.open('art/select-bust-'+str(group)+'.webp')
        for row in range(2):
            for col,hero in enumerate(columns):
                cw,ch=src.width/3,src.height/2
                top=round((row+.026)*ch);bottom=round((row+.969)*ch)
                w=round((bottom-top)*width/height);cx=(col+centers[hero])*cw
                box=(round(cx-w/2),top,round(cx-w/2)+w,bottom)
                sheet.paste(src.crop(box).resize((width,height),F),(hero*width,row*height))
    sheet.save('assets/select-expressions.webp',quality=84,method=6)

def build():
    pack_expressions()
    pp='src/poses.js';poses=manifest(Path(pp))
    weapon=make_weapon()
    poses['frames'].update(actors('zhang','zhang-standing-body',FOOT,weapon))
    poses['frames'].update(actors('zhang-seat','zhang-seated-body',SEAT,weapon,poses['frames']['rider']))
    poses['frames']['horse']=repack_horse()
    village=Image.open('art/zhuo-village.webp').convert('RGB')
    from zhuo_art import build as pack_scroll
    pack_scroll()
    props=parts(Image.open('art/zhuo-layers.webp'),3,2)
    for i,p in enumerate(props):
        p=p.crop(opaque_box(p));p.thumbnail((380,230),F);props[i]=p
    poses['frames']['village-props']=pack('village-props',props,[{} for _ in props],1,3)
    plates=Image.open('art/chronicle-painted.webp')
    for i in range(12):
        col=i%3;row=i//3
        p=plates.crop((round(col*plates.width/3)+2,round(row*plates.height/4)+2,round((col+1)*plates.width/3)-2,round((row+1)*plates.height/4)-2))
        if i==0:p=village.crop((0,round(village.height*.14),village.width,round(village.height*.68)));p.thumbnail((800,430),F)
        p.save('assets/chronicle-'+str(i+1)+'.webp',quality=89,method=5)
    write_manifest(pp,'Poses',poses)

if __name__=='__main__':build()
