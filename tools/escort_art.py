"""Register whole-body walking cycles, cart components and storehouse on the village atlas."""
from pathlib import Path
from PIL import Image, ImageFilter, ImageDraw, ImageChops
from spear_scale import manifest
from village_cavalry_art import write_manifest
from image_util import parts

# Face centres in half-size studies. One scale per adult across the entire cycle.
# Calibrate face to ground in the full stride, allowing differences in posture.
MARKS=[
 ('mother',138,[(112,25),(260,25),(402,25),(551,27),(700,24),(831,25)]),
 ('mat',140,[(126,180),(266,179),(410,180),(563,182),(708,178),(846,178)]),
 ('basket',133,[(103,331),(248,331),(386,330),(535,331),(690,330),(828,331)]),
 ('elder',135,[(113,25),(259,24),(405,23),(559,23),(706,23),(845,23)]),
 ('runner',136,[(107,172),(248,173),(397,172),(551,173),(692,172),(841,171)]),
 ('farmer',139,[(105,322),(251,322),(397,323),(549,322),(700,323),(843,322)]),
 ('porter',141,[(115,24),(264,25),(409,23),(567,25),(718,24),(847,24)]),
 ('potter',133,[(98,169),(248,170),(393,170),(555,170),(694,171),(838,170)]),
 ('carrier',141,[(110,324),(255,324),(396,322),(553,324),(700,326),(850,324)])
]
GRIP=[(123,81),(258,80),(415,74),(564,82),(710,79),(853,74)]
DENSITY=1.6

def extract(source, point):
    xy=tuple(round(c*2) for c in point)
    alpha=source.getchannel('A')
    mask=alpha.point(lambda v:255 if v>40 else 0)
    assert mask.getpixel(xy),point
    ImageDraw.floodfill(mask,xy,128)
    sel=mask.point(lambda a:255 if a==128 else 0)
    # Soft edge belongs to this silhouette only.
    box=sel.getbbox()
    im=source.crop(box)
    im.putalpha(ImageChops.multiply(alpha.crop(box),sel.crop(box).filter(ImageFilter.MaxFilter(5))))
    return im,box

def build():
    path=Path('src/poses.js');data=manifest(path)
    drawings=[]
    # Keep the foreground bank. The small detached buildings and cart have
    # been retired from the middle layer.
    for im in parts(Image.open('art/zhuo-layers.webp'),3,2)[3:]:
        im=im.crop(im.getbbox())
        im.thumbnail((320,200),Image.Resampling.LANCZOS)
        drawings.append((im,{}))
    for row,(owner,height,faces) in enumerate(MARKS):
        source=Image.open('art/departure-%d.webp'%(row//3)).convert('RGBA')
        scale=None
        for step,(x,y) in enumerate(faces):
            im,box=extract(source,(x,y))
            assert 190<im.height<320 and im.width<300,(owner,step,im.size)
            if scale is None:scale=height/(box[3]-2*y)
            def local(x,y):return [round((2*x-box[0])*scale,2),round((2*y-box[3])*scale,2)]
            m=dict(owner=owner,step=step,density=DENSITY,scale=round(scale,5),face=local(x,y))
            if owner=='porter':m['hand']=local(*GRIP[step])
            im=im.resize((round(im.width*scale*DENSITY),round(im.height*scale*DENSITY)),Image.Resampling.LANCZOS)
            drawings.append((im,m))
    master=Image.open('art/departure-3.webp').convert('RGBA')
    for owner,point,width in [('store',(252,113),None),('cart',(743,125),208),('wheel',(714,311),80)]:
        im,box=extract(master,point)
        scale=width/im.width if width else 178/(2*(403-248))
        def local(x,y):return [round((2*x-box[0])*scale,2),round((2*y-box[1])*scale,2)]
        m=dict(owner=owner,density=DENSITY)
        if owner=='store':m.update(lintel=local(277,248),sill=local(277,403))
        if owner=='cart':m.update(handle=local(507,118),axle=local(756,173))
        if owner=='wheel':m['radius']=40
        # This midground building is drawn at 63% of the nominal depth.
        if owner=='store':m['density']=1.05
        f=scale*m['density']
        im=im.resize((round(im.width*f),round((im.width if owner=='wheel' else im.height)*f)),Image.Resampling.LANCZOS)
        drawings.append((im,m))
    x=y=h=0
    # Tall first to keep shelf heights compact. Metadata in stable order.
    for im,m in sorted(drawings,key=lambda item:-item[0].height):
        if x+im.width>2046:x=0;y+=h;h=0
        m['crop']=[x+1,y+1,im.width,im.height]
        x+=im.width+3;h=max(h,im.height+3)
    atlas=Image.new('RGBA',(2048,y+h))
    for im,m in drawings:atlas.paste(im,tuple(m['crop'][:2]))
    atlas.save('assets/village-props.webp',quality=79,alpha_quality=55,method=6)
    data['frames']['village-props']=[m for _,m in drawings]
    write_manifest(path,'Poses',data)

if __name__=='__main__':build()
