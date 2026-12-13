"""Normalize artwork once at authoring time. Runtime has a single 1.5x density."""
from image_util import *
from inspect_pose import poses,source_id
from landmarks import marks,targets,horses
import math,route_marks as new
import cast_marks as rev
import weapon_pose
new.marks.update(rev.marks);new.targets.update(rev.targets)
marks.update(new.marks);targets.update(new.targets)
DENSITY=1.5
def length(m):return math.hypot(m[0]-m[2],m[1]-m[3])
def preview(p,id):
 im=p.copy();im.thumbnail((95,70) if id in new.marks else (180,110),F);return im.size
def rounded(x):
 if isinstance(x,list):return [rounded(k) for k in x]
 if isinstance(x,float):return round(x,2)
 return x
def fit_head(image, centre, height, factor):
    """Resample the skull around its centre; taper into the collar and hair."""
    if abs(factor-1)<.001:return image
    cx,cy=centre
    radius=height*1.28
    box=(max(0,math.floor(cx-radius)),max(0,math.floor(cy-radius)),
         min(image.width,math.ceil(cx+radius)),min(image.height,math.ceil(cy+radius)))
    patch=image.crop(box);cx-=box[0];cy-=box[1]
    def source(x,y):
        r=math.hypot(x-cx,y-cy)/height
        t=min(1,max(0,(1.25-r)/.6))
        gain=1+(1/factor-1)*t*t*(3-2*t)
        return cx+(x-cx)*gain,cy+(y-cy)*gain
    mesh=[]
    for y in range(0,patch.height,4):
        for x in range(0,patch.width,4):
            right=min(x+4,patch.width);bottom=min(y+4,patch.height)
            mesh.append(((x,y,right,bottom),(*source(x,y),*source(x,bottom),*source(right,bottom),*source(right,y))))
    image.paste(patch.transform(patch.size,Image.Transform.MESH,mesh,Image.Resampling.BICUBIC),box[:2])
    return image

def pack(id,parts,meta,density,cols=3):
 gap=3;w=max(p.width for p in parts)+gap;h=max(p.height for p in parts)+gap
 im=Image.new('RGBA',(w*cols,h*math.ceil(len(parts)/cols)))
 for i,p in enumerate(parts):
  x=i%cols*w;y=i//cols*h
  im.paste(p,(x,y));meta[i]['crop']=[x,y,p.width,p.height]
 im.save(D/(id+'.webp'),quality=86)
 return meta
# Registered croup-to-withers landmarks, shared by occupied and empty horses.
HORSE_BARREL=106
def horse_geometry(i):
 m=horses[i];s=HORSE_BARREL/length(m);sx,sy,floor=m[4:]
 if i in (2,4,5):floor=sy+{2:105,4:102,5:107}[i]*HORSE_BARREL/82/s
 meta={'croup':[(m[0]-sx)*s,(m[1]-floor)*s],'withers':[(m[2]-sx)*s,(m[3]-floor)*s],'seat':[0,(sy-floor)*s],'barrel':HORSE_BARREL}
 return s,sx,floor,meta
def repack_horse():
 items=[];frames=[]
 for i,p in enumerate(poses('horse')):
  w,h=preview(p,'horse');s,root,floor,m=horse_geometry(i)
  items.append(p.resize((round(w*s*DENSITY),round(p.height/p.width*w*s*DENSITY)),F))
  m.update(origin=[root*s,floor*s],preview=[w,h],source=list(p.size))
  frames.append({k:rounded(v) for k,v in m.items()})
 return pack('horse',items,frames,DENSITY,2)
def build():
 frames={};ref={}
 def cut(k):
  im=master(k);return im.crop(im.getchannel('A').point(lambda a:255 if a>64 else 0).getbbox())
 jian=master('han-jian')
 # Preserve both edge planes and the center ridge from the continuous jian painting.
 sword=jian.crop((54,293,2121,428)).resize((96,12),F)
 lance_idle=poses('zhao')[0]
 _,height=preview(lance_idle,'zhao')
 face_y=marks['zhao'][0][1]
 head=marks['zhao'][0][4]*targets['zhao']/(height-face_y)
 # Standing sole-to-crown is sole-to-face-center plus half a head.
 lance_length=round(targets['zhao']+3*head)
 props=weapon_pose.weapon_layers(lance_idle,poses('elite')[5],lance_length,DENSITY)
 cut('arrow-art').resize((210,28),F).save(D/'flight-arrow.webp',quality=91)
 pic=master('portraits-five');pic.thumbnail((1560,740),F);pic.save(D/'portraits-five.webp',quality=90)
 master('waymarks');ws=poses('waymarks')
 for item in ws:item.thumbnail((420,200),F)
 frames['waymarks']=pack('waymarks',ws,[{} for item in ws],1)

 for id in dict.fromkeys(['guan','zhao','zhang','boss','guard','elite','warden','admiral','archer','guan-detail','rider','horse']+list(new.targets)+[k for k in new.marks if k not in new.targets]):
  master(source_id(id));ps=poses(id);items=[];data=[]
  if id=='huang':
   master('huang-flinch');ps[8:10]=poses('huang-flinch')
  coords=marks.get(id,[])
  if id.endswith('-sig') and id not in rev.sources:
   key=id.split('-')[0];master(key+'-between')
   ps=[img for pair in zip(ps,poses(key+'-between')) for img in pair]
   coords=[row for pair in zip(coords,new.between[key]) for row in pair]
  assert len(ps)==(len(horses) if id=='horse' else len(coords))
  for i,p in enumerate(ps):
   w,h=preview(p,id)
   if id=='horse':
    s,root,floor,meta=horse_geometry(i)
   else:
    m=coords[i];hx,hy,bx,by,head,gear=m[:6];floor=m[6] if len(m)>6 else h;root=bx
    parent='guan' if id in ('rider','guan-detail') else id.split('-')[0] if id.endswith(('-sig','-seat')) else id
    if i==0 and parent==id:
     s=targets[id]/(floor-hy);ref[id]=(length(m)*s,head*s)
    trunk0,head0=ref[parent+"-foot"] if id.endswith(("-sig","-seat")) and parent+"-foot" in ref else ref[parent]
    s=math.sqrt(trunk0/length(m)*head0/head)
    if parent==id and i<4:s=(targets[id]-[0,2,0,2][i])/(floor-hy)
    if id=='zhao-seat':
     s=min(s*1.105,head0*1.095/head,trunk0*1.095/length(m));root+=14/s;floor+=3/s
    if parent==id and i==10:root=(bx+hx)/2-7
    meta={'face':[(hx-root)*s,(hy-floor)*s],'belt':[(bx-root)*s,(by-floor)*s],'trunk':length(m)*s,'head':head*s,'gear':gear*s,'front':(w-root)*s}
   attack_body=id!='horse' and parent==id and 4<=i<=7
   if attack_body:
    # Register the torso first; loose sleeves, the spear and the stance may extend freely.
    s=min(trunk0*1.025/length(m),max(trunk0*.95/length(m),s))
    measured=head*s
    fitted=max(head0*.965,min(measured,head0*1.025))
    meta.update(face=[(hx-root)*s,(hy-floor)*s],belt=[(bx-root)*s,(by-floor)*s],trunk=length(m)*s,head=fitted,gear=gear*s)
   if id=='zhang-sig':
    # The classic fist animation uses the same shoulder width as Zhang on foot.
    root*=.90
    for key in ('face','belt'):meta[key][0]*=.90
    meta['trunk']=math.dist(meta['face'],meta['belt'])
   src=p.size
   size=(round(w*s*DENSITY*(.90 if id=='zhang-sig' else 1)),round((h if id in rev.marks else p.height/p.width*w)*s*DENSITY))
   q=p.resize(size,F);adjustY=0
   if attack_body:q=fit_head(q,(hx*s*DENSITY,hy*s*DENSITY),measured*DENSITY,fitted/measured)
   if id in weapon_pose.SWORD:
    grip=weapon_pose.SWORD[id][i]
    q,left_pad,pad=weapon_pose.seat_blade(q,sword,grip,s*DENSITY,meta,DENSITY)
    meta['grip']=[(grip[2]-root)*s,(grip[3]-floor)*s]
    meta['handAxis']=[(grip[0]-root)*s,(grip[1]-floor)*s]
   else:
    q,left_pad,pad=weapon_pose.equipment(q,id,i,s*DENSITY,s,meta,props)
   adjustY=pad/DENSITY
   if id!='horse':meta['front']=(q.width-left_pad)/DENSITY-root*s
   if id in rev.nocks and i==(3 if id.endswith('-seat') else 5):
    nx,ny=rev.nocks[id];meta.update(nock=[(nx-root)*s,(ny-floor)*s])
   items.append(q)
   meta.update(origin=[root*s+left_pad/DENSITY,floor*s+adjustY],preview=[w,h],source=list(src))
   data.append({k:rounded(v) for k,v in meta.items()})
   if i==0 and id in ('guan','zhao','zhang','huang','wei','guan-foot','zhao-foot','zhang-foot'):
    # Same portrait artboard and sole baseline in both codex and pick screen.
    card=Image.new('RGBA',(462,275))
    card.paste(q,(round(116*DENSITY-root*s*DENSITY-left_pad),round(174*DENSITY-floor*s*DENSITY)))
    card.save(D/(id+'-stand.webp'),quality=89)
  frames[id]=pack(id,items,data,DENSITY,2 if id in ['rider','horse','guan-detail'] else 3)
 for id in ['scenery-mid','scenery-near']:
  master(id);ps=poses(id)
  for p in ps:p.thumbnail((440,240),F)
  frames[id]=pack(id,ps,[{} for p in ps],1,2)
 for j in range(3):
  id='ground'+str(j);im=master(id);im.resize((1770,268),F).save(D/(id+'.webp'),quality=76,method=6)
 for j in range(3):
  im=master('panorama'+str(j))
  for k in range(3):
   panel=im.crop((0,round(im.height*k/3)+3,im.width,round(im.height*(k+1)/3)-3))
   # use central landscape window on the very wide sheet
   w=min(panel.width,round(panel.height*2.55));x=(panel.width-w)//2
   panel=panel.crop((x,0,x+w,panel.height))
   panel.save(D/('scene'+str(3+j*3+k)+'.webp'),quality=87)
 v=dict(density=DENSITY,frames=frames)
 Path('src/poses.js').write_text('const Poses='+json.dumps(v,separators=(',',':'))+';\nif(typeof module!=="undefined")module.exports=Poses;\n')
if __name__=='__main__':build()
