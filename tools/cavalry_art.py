"""Register armoured infantry and saddle variants in game pixels."""
import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageChops
from pack_roles import pack
from spear_scale import manifest, extend
from village_cavalry_art import write_manifest

D = 1.5
F = Image.Resampling.LANCZOS
# Pose cells, face / belt / sole and butt / tip on the full 800px-high master.
LI = [
 (0,0,195,198,51,55,47,102,194,74,192,74,4),(211,0,427,198,286,56,286,103,194,313,192,313,4),(454,0,708,198,538,60,532,106,194,559,192,559,4),
 (0,199,202,394,65,260,60,307,392,84,389,84,202),(214,199,444,381,299,237,286,282,348,223,308,390,206),(456,199,707,381,553,230,538,273,340,474,258,697,227),
 (0,395,201,563,71,422,63,467,535,7,486,174,404),(214,384,445,562,316,421,301,460,529,276,435,438,510),(451,382,708,563,570,415,552,458,546,475,446,666,413),
 (0,575,194,787,92,607,117,650,734,140,725,6,597),(212,582,466,658,372,612,315,608,635,348,628,463,622),(464,582,707,799,533,653,530,700,793,557,790,556,592)]
JIE = [
 (0,0,190,199,49,59,44,104,197,70,195,70,4),(226,0,428,199,298,59,290,105,196,316,195,316,4),(456,0,727,199,522,60,515,107,198,537,195,536,3),
 (0,201,196,395,47,259,42,305,391,61,386,61,203),(219,200,444,385,322,228,300,271,352,239,291,423,225),(459,198,727,386,578,229,556,273,342,525,250,722,239),
 (0,397,208,582,50,421,48,470,554,4,494,182,422),(222,395,445,582,301,452,308,502,581,245,489,417,399),(470,390,727,582,560,421,547,467,563,482,471,671,415),
 (0,589,202,790,42,610,65,655,750,16,663,180,726),(225,589,445,681,394,621,338,624,646,0,0,0,0),(459,589,727,800,533,653,534,703,796,502,793,501,594)]

def crop_region(im,box,k):
    box=tuple(round(v*k) for v in box)
    p=im.crop(box)
    bounds=p.getchannel('A').point(lambda a:255 if a>90 else 0).getbbox()
    return p.crop(bounds), (box[0]+bounds[0])/k,(box[1]+bounds[1])/k

def armour(id,rows,length,height):
    im=Image.open('art/'+id+'-armoured.webp').convert('RGBA');k=im.height/800
    im.putalpha(im.getchannel('A').point(lambda a:0 if a<32 else a))
    parts=[];frames=[]
    for i,(*box,fx,fy,bx,by,floor,x1,y1,x2,y2) in enumerate(rows):
        p,left,top=crop_region(im,box,k)
        trunk=math.hypot(fx-bx,fy-by)
        if i==0:reference=height/(floor-fy)*trunk
        s=height/(floor-fy) if i<4 else reference/trunk
        p=p.resize(tuple(max(1,round(n/k*s*D)) for n in p.size),F)
        # Ground at the actual sole. A raised pole or fluttering cloth may extend below it.
        ox=(bx-left)*s;oy=(floor-top)*s
        m=dict(face=[(fx-bx)*s,(fy-floor)*s],belt=[0,(by-floor)*s],trunk=trunk*s,head=reference*.365,gear=length,source=list(p.size),preview=list(p.size))
        if x1!=x2 or y1!=y2:
            ends=((x1-left)*s*D,(y1-top)*s*D,(x2-left)*s*D,(y2-top)*s*D)
            p,px,py,new=extend(p,ends,length)
            m['spearEnds']=[[(new[j]/D)-ox,(new[j+1]/D)-oy] for j in [0,2]]
            m.update(propLength=length,spearMetres=round(length/86.5,3))
            ox+=px/D;oy+=py/D
        if i not in (8,10):
            # Keep stray antialiased pixels below the boot from moving the ground plane.
            p=p.crop((0,0,p.width,min(p.height,max(1,round(oy*D)+1))))
        m.update(origin=[ox,oy],front=p.width/D-ox)
        parts.append(p);frames.append(m)
    return pack(id,parts,frames,D,3)

def frame(id,poses,i):
    m=poses[id][i];x,y,w,h=m['crop']
    with Image.open('assets/'+id+'.webp') as atlas:
        return atlas.crop((x,y,x+w,y+h)).convert('RGBA'),m

# Inner seam points in face-to-belt units relative to the belt.
MA_SEAMS = [
    [(-0.32454, 0.36784), (0.0, 0.50983), (0.08114, 0.69238), (0.06085, 0.85466), (-0.06085, 1.19948), (-0.10142, 1.70658)],
    [(-0.42596, 0.29917), (-0.10142, 0.42087), (0.02028, 0.62371), (-0.02028, 0.84684), (-0.14199, 1.25252), (-0.20284, 1.69876)],
    [(-0.32454, 0.33462), (-0.02028, 0.47661), (0.18256, 0.6186), (0.1217, 0.88229), (0.0, 1.22712), (-0.02028, 1.73422)],
    [(-0.34483, 0.16878), (-0.04057, 0.29049), (0.14199, 0.53389), (0.02028, 0.79759), (-0.08114, 1.18298), (-0.10142, 1.62923)],
    [(-0.40568, 0.24424), (-0.06085, 0.40651), (0.1217, 0.60935), (0.08114, 0.83247), (-0.06085, 1.15702), (-0.04057, 1.64383)],
    [(-0.34483, 0.34234), (0.0, 0.42348), (0.30426, 0.6466), (0.26369, 0.95086), (0.18256, 1.29569), (0.26369, 1.86364)],
]

def split_ma(poses):
    key='ma-seat';records=poses[key]
    if 'farLeg' in records[0]:return
    near=[];far=[];meta=[]
    for i,m in enumerate(records):
        im,_=frame(key,poses,i);ox,oy=m['origin']
        def xy(x,y):return ((x*m['trunk']+ox)*D,(y*m['trunk']+m['belt'][1]+oy)*D)
        seam=MA_SEAMS[i];mask=Image.new('L',im.size)
        # Include all the far boot, leave spear, reins and mantle above its thigh.
        polygon=[xy(-100,seam[0][1]),*[xy(x,y) for x,y in seam],xy(-100,seam[-1][1])]
        ImageDraw.Draw(mask).polygon(polygon,fill=255)
        alpha=im.getchannel('A');leg=im.copy();leg.putalpha(ImageChops.multiply(alpha,mask))
        box=leg.getchannel('A').getbbox();im.putalpha(ImageChops.multiply(alpha,ImageChops.invert(mask)))
        near.append(im);far.append(leg.crop(box));meta.append({'offset':[box[0]/D-ox,box[1]/D-oy]})
    pack(key,near+far,records+meta,D,3)
    for m,leg in zip(records,meta):m['farLeg']=leg

# Landmarks on the 900-high master. Both poses of an officer share one
# camera scale and the same stirrup height. Each image includes the whole rider.
COMMAND_STUDIES=[
 ('ren', 0,181, [(138,30,136,94,124,180,124,81,206,28),(436,46,402,99,393,181,463,119,544,168)]),
 ('liao',181,355,[(134,205,130,264,119,352,147,237,225,194),(433,214,399,271,389,353,471,284,550,337)]),
 ('admiral',355,529,[(132,375,129,441,117,528,127,438,233,379),(434,397,400,450,386,526,463,456,563,517)]),
 ('boss',529,702,[(133,554,129,609,114,701,162,589,269,542),(422,579,391,619,380,701,453,628,588,670)]),
 ('warden',702,900,[(115,721,122,796,111,891,162,759,218,736),(418,743,386,799,376,891,463,816,563,864)])]
def officers(poses):
    from saddle_art import paintings,region
    drawn=paintings(poses)
    groups={'command-cuts':[m for _,m in drawn]}
    for key,offset,order in [('yan',0,[0,0,1,5,4,1]),('yuan',6,[0,0,1,5,4,1]),('pin',12,[2,2,2,3,2,2])]:
        groups[key+'-seat']=[drawn[offset+i][1] for i in order]
    # These officers already have uninterrupted saddle studies. Copy their exact
    # plates into the shared atlas for classic encounters without a chapter portrait.
    for key,start in [('dao',2),('li',6),('jie',14)]:
        poseset=[frame('officer-forms',poses,start+i) for i in range(2)]
        poseset=[(im,dict(m,owner=key)) for im,m in poseset]
        drawn.extend(poseset)
        groups[key+'-seat']=[poseset[i][1] for i in [0,0,0,1,0,0]]
    master=Image.open('art/armoured-riders.webp').convert('RGBA')
    w=round(master.width*900/master.height)
    for key,top,bottom,marks in COMMAND_STUDIES:
        ref=poses[key][0]
        scale=ref['trunk']/(marks[0][3]-marks[0][1])
        records=[]
        for i,(fx,fy,bx,by,sx,sole,hx,hy,tx,ty) in enumerate(marks):
            origin=(sx,sole-(marks[0][5]-marks[0][3])+24/scale)
            box=(0 if i==0 else 280,top,280 if i==0 else w,bottom)
            im,m=region(master,w,box,(fx,fy),(bx,by),origin,scale,ref,(hx,hy),(tx,ty))
            m.update(owner=key,studyScale=round(scale,6))
            drawn.append((im,m));records.append(m)
        groups[key+'-seat']=[records[n] for n in [0,0,0,1,0,0]]
    images=[im for im,_ in drawn];metadata=[m for _,m in drawn]
    # Rows have very different shaft and plume widths. Use a shelf atlas.
    x=y=rowh=0;positions=[]
    for p,v in zip(images,metadata):
        if x+p.width>2048:x=0;y+=rowh+3;rowh=0
        positions.append((x,y));v['crop']=[x,y,p.width,p.height]
        x+=p.width+3;rowh=max(rowh,p.height)
    sheet=Image.new('RGBA',(2048,y+rowh))
    for p,xy in zip(images,positions):sheet.paste(p,xy)
    sheet.save('assets/command-seats.webp',quality=65,alpha_quality=80,method=6)
    return groups

def build():
    path=Path('src/poses.js');data=manifest(path);p=data['frames']
    p['li']=armour('li',LI,190,136);p['jie']=armour('jie',JIE,192,139)
    chron=Path('src/chronicle-poses.js');extra=manifest(chron);split_ma(extra)
    write_manifest(chron,'ChroniclePoses',extra)
    # Officer studies calibrate against the new foot armour; the saddle atlas
    # then reuses the finished studies. Build them in that order.
    write_manifest(path,'Poses',data)
    from officer_forms import build as pack_forms
    pack_forms()
    extra=manifest(chron)
    p.update(officers({**p,**extra}))
    write_manifest(path,'Poses',data)

if __name__=='__main__':build()
