"""Audit only the rider alpha, before horse, cape effects, and ground are composited."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
import json
from spear_scale import manifest
from stroke_marks import HERO,COMMANDS

def inspect():
    data=manifest(Path('src/chronicle-poses.js'))['strokes']
    atlas=Image.open('assets/strokes.webp').convert('RGBA')
    scopes={**{k:v[1] for k,v in HERO.items()},**{k:pts for _,groups in COMMANDS.values() for k,pts in groups.items()}}
    records=[]
    for m in data:
        x,y,w,h=m['crop'];alpha=atlas.crop((x,y,x+w,y+h)).getchannel('A')
        # A narrow shaft spanning a cut must not make the torso pass.
        mask=alpha.point(lambda a:255 if a>=110 else 0).filter(ImageFilter.MinFilter(5))
        d=m['density'];ox,oy=m['origin']
        def point(v):return round((ox+v[0])*d),round((oy+v[1])*d)
        def nearest(pt,r):
            u,v=pt
            candidates=[(px,py) for py in range(max(0,v-r),min(h,v+r+1)) for px in range(max(0,u-r),min(w,u+r+1)) if mask.getpixel((px,py))]
            assert candidates,(m['owner'],m['step'],pt,'missing silhouette')
            return min(candidates,key=lambda p:(p[0]-u)**2+(p[1]-v)**2)
        first=scopes[m['owner']][0]
        ankle_x=(first[4]-first[2])*m['studyScale']+5
        face,belt,ankle=[nearest(point(p),10) for p in [m['face'],m['belt'],(ankle_x-2,m['bootY']-12)]]
        ImageDraw.floodfill(mask,face,128)
        assert all(mask.getpixel(p)==128 for p in (belt,ankle)),(m['owner'],m['step'],'neck-to-boot bridge')
        left=right=belt[0]
        while left>0 and mask.getpixel((left-1,belt[1]))==128:left-=1
        while right<w-1 and mask.getpixel((right+1,belt[1]))==128:right+=1
        width=round((right-left+1)/d,1)
        assert width>=10,(m['owner'],m['step'],width)
        records.append(dict(actor=m['owner'],key=m['step'],solidWaistPx=width))
    return records

if __name__=='__main__':
    result=inspect()
    print(json.dumps({'poses':len(result),'actors':len(set(r['actor'] for r in result)),'minimum':min(r['solidWaistPx'] for r in result)},ensure_ascii=False))
