"""Register the six foot soldiers against their neutral bodies and painted soles."""
import math
from pathlib import Path
from statistics import median
from PIL import Image
from pack_roles import fit_head
from spear_scale import manifest, extend
from village_cavalry_art import write_manifest

DENSITY = 1.5
FILTER = Image.Resampling.LANCZOS
WALK = (1, 2, 3, 12, 13, 14, 15, 16)
# Face center, belt center, and contact point on the support boot (heel to toe).
# Coordinates on a 200-unit view of each source cell, read left to right, top to bottom.
STRIDES = {
    'guard': [
        (102,31,85,88,116,183),(101,34,84,91,99,183),(100,27,90,87,91,183),(99,25,84,86,81,183),
        (102,29,85,87,116,183),(101,32,84,90,100,183),(100,26,90,85,91,183),(99,24,84,85,81,183)],
    'archer': [
        (102,29,94,93,131,178),(103,32,94,94,110,178),(103,27,95,91,99,178),(105,26,96,89,85,178),
        (103,28,94,91,133,178),(104,31,95,94,111,178),(104,26,94,89,101,178),(106,26,97,88,85,178)],
    'elite': [
        (119,25,102,91,143,187),(120,25,100,91,113,187),(116,24,100,92,99,187),(121,25,106,92,87,185),
        (118,26,100,92,143,187),(117,26,99,92,111,187),(116,25,97,90,97,187),(124,25,108,91,85,185)],
    'levy': [
        (109,51,102,111,131,186),(108,52,99,112,123,186),(108,46,102,107,110,186),(106,44,94,106,92,186),
        (109,50,101,111,133,186),(109,51,99,111,123,186),(109,45,101,106,110,186),(106,43,94,105,91,186)],
    'retainer': [
        (110,29,96,93,139,185),(111,31,96,96,106,185),(110,27,98,93,97,185),(110,24,98,89,93,185),
        (110,28,95,92,140,185),(111,30,96,94,108,185),(111,26,98,91,98,185),(110,24,98,89,92,185)],
    'en': [
        (113,30,99,91,138,187),(113,33,96,95,123,187),(114,27,101,91,105,187),(114,25,102,90,90,187),
        (114,29,100,90,145,187),(113,32,97,94,123,187),(115,27,101,90,103,187),(114,24,100,88,83,187)],
}
# Crown and chin of the visible skull, excluding hair knots, read from the
# registered combat drawing. Local inspection window centered at the old face
# with its top left 55 atlas pixels left and 76 pixels above that landmark.
COMBAT = (0,4,5,6,7,8,9,10,11)
SKULL = {
 'guard': [(50,58,58,94),(46,54,59,98),(54,55,63,93),(50,55,59,92),(46,59,57,93),(37,53,47,92),(34,55,67,80),(45,46,32,83),(37,30,53,73)],
 'archer': [(47,59,55,90),(41,68,49,101),(42,68,50,101),(48,68,59,100),(45,61,55,96),(37,54,48,88),(39,66,66,87),(89,82,68,105),(45,44,62,76)],
 'elite': [(50,58,58,93),(49,55,58,92),(41,55,51,92),(42,52,50,91),(49,51,54,85),(36,51,44,90),(34,56,66,84),(47,56,38,92),(40,46,50,83)],
 'levy': [(52,57,60,85),(53,54,65,90),(53,49,68,92),(53,50,62,85),(41,51,57,90),(50,49,64,86),(34,57,60,78),(65,56,54,88),(44,56,56,87)],
 'retainer': [(53,58,65,89),(54,55,68,90),(58,55,70,89),(51,54,63,89),(48,47,60,84),(43,48,60,91),(45,58,68,84),(77,73,57,98),(48,56,62,86)],
 'en': [(48,53,58,80),(49,54,61,86),(46,57,58,88),(52,48,63,84),(42,48,53,86),(49,47,62,89),(44,56,63,81),(66,53,54,83),(61,43,72,71)],
}

def align_spear(image, frame):
    ox,oy = frame['origin']
    ends = [(v+origin)*DENSITY for point in frame['spearEnds'] for v,origin in zip(point,(ox,oy))]
    image,px,py,new = extend(image,ends,180)
    frame['spearEnds'] = [[round(new[i]/DENSITY-ox,2),round(new[i+1]/DENSITY-oy,2)] for i in (0,2)]
    frame['origin'] = [ox+px/DENSITY,oy+py/DENSITY]
    frame.update(gear=180, propLength=180, spearMetres=round(180/86.5,3))
    return image

def combat(role, frame, image, index, reference):
    x1,y1,x2,y2 = SKULL[role][COMBAT.index(index)]
    size = math.hypot(x2-x1,y2-y1)
    # Distribute the correction between the body and the skull. Preserve
    # foreshortened torsos and knees, and never size a drawing by its weapon.
    ratio = reference/size
    scale = min(1.055,max(.89,math.sqrt(ratio)))
    if index == 11 and role == 'guard': scale = .86
    ox,oy = frame['origin']
    fx,fy = frame['face']
    center = ((ox+fx)*DENSITY+(x1+x2)/2-55,(oy+fy)*DENSITY+(y1+y2)/2-76)
    image = fit_head(image,center,size,ratio/scale)
    if scale != 1:
        image = image.resize(tuple(round(v*scale) for v in image.size),FILTER)
        for key in ('origin','face','belt','nock','grip','handAxis'):
            if key in frame: frame[key] = [round(v*scale,2) for v in frame[key]]
        for key in ('trunk','gear','front'):
            if key in frame: frame[key] = round(frame[key]*scale,2)
        if 'spearEnds' in frame:
            frame['spearEnds'] = [[v*scale for v in pt] for pt in frame['spearEnds']]
            image = align_spear(image,frame)
    frame['skull'] = round(reference/DENSITY,2)
    return image

def march(role, neutral):
    source = Image.open('art/'+role+'-march.webp').convert('RGBA')
    marks = STRIDES[role]
    # Fit to the paint, not the nominal bottom of a cell. Keep the small
    # vertical rise of passing poses within a single fixed scale.
    heights=[]
    for i,(_,fy,_,_,plant,sole) in enumerate(marks):
        sx,sy=source.width/800,source.height/400
        x=round((i%4*200+plant)*sx);y=round((i//4*200+sole)*sy)
        reach=round(9*sy)
        patch=source.getchannel('A').crop((x-6,y-reach,x+7,y+reach))
        end=patch.point(lambda a:255 if a>90 else 0).getbbox()[3]
        heights.append((sole-fy)*sy/sx+(end-reach)/sx)
    units = -neutral['face'][1] / median(heights)
    drawings = []
    for i,(fx,fy,bx,by,plant,sole) in enumerate(marks):
        col,row = i%4,i//4
        tile = source.crop((round(col*source.width/4),round(row*source.height/2),
                            round((col+1)*source.width/4),round((row+1)*source.height/2)))
        # A single uniform magnification for the eight drawings. Inspect on a
        # square grid; source pixels keep their original aspect.
        uy = units*tile.height/tile.width
        image = tile.resize((round(200*units*DENSITY),round(200*uy*DENSITY)),FILTER)
        alpha = image.getchannel('A').point(lambda a: 0 if a<14 else a)
        image.putalpha(alpha)
        sx = round(plant*units*DENSITY)
        expected = round(sole*uy*DENSITY)
        footprint = alpha.crop((sx-5,expected-10,sx+6,expected+10)).point(lambda a:255 if a>90 else 0).getbbox()
        if not footprint: raise ValueError((role,i,'missing sole'))
        floor = (expected-10+footprint[3])/DENSITY
        box = alpha.getbbox()
        image = image.crop(box)
        ox,oy = bx*units-box[0]/DENSITY,floor-box[1]/DENSITY
        face = [(fx-bx)*units,fy*uy-floor]
        belt = [0,by*uy-floor]
        frame = dict(origin=[ox,oy],face=face,belt=belt,trunk=math.dist(face,belt),
                     head=neutral['head'],gear=neutral['gear'],plant=(plant-bx)*units)
        if role=='levy':
            pole = [(129,8,128,183),(128,7,128,184),(127,4,126,184),(127,4,129,181),
                    (129,7,128,183),(128,7,128,184),(127,4,126,184),(127,4,129,181)][i]
            tx,ty,ex,ey=pole
            frame['spearEnds']=[[(ex-bx)*units,ey*uy-floor],[(tx-bx)*units,ty*uy-floor]]
            image=align_spear(image,frame)
        drawings.append((image,frame))
    return drawings

def build():
    path=Path('src/poses.js')
    data=manifest(path)
    for role in STRIDES:
        frames=data['frames'][role]
        if len(frames)==17: continue
        path_atlas=Path('assets')/(role+'.webp')
        with Image.open(path_atlas) as im: original=im.convert('RGBA')
        frames.extend([None]*5)
        images=[None]*len(frames)
        neutral=frames[0]
        x,y,a,b=SKULL[role][0]
        for i in COMBAT:
            f=frames[i];x0,y0,w,h=f['crop']
            images[i]=combat(role,f,original.crop((x0,y0,x0+w,y0+h)),i,math.hypot(a-x,b-y))
        for index,(image,frame) in zip(WALK,march(role,neutral)):
            frames[index]=frame;images[index]=image
        # The step spans heel strike to the next heel strike, in world pixels.
        travel = median(frames[WALK[s]]['plant']-frames[WALK[s+3]]['plant'] for s in (0,4))
        neutral['stepLength']=round(max(48,min(65,travel*4/3)))
        # Tight strip rows keep alpha borders cheap and leave adjacent poses separated.
        rows=[range(start,min(start+4,len(images))) for start in range(0,len(images),4)]
        width=max(sum(images[i].width+4 for i in row) for row in rows)
        height=sum(max(images[i].height for i in row)+4 for row in rows)
        sheet=Image.new('RGBA',(width,height))
        top=0
        for row in rows:
            left=0
            for i in row:
                p=images[i]; f=frames[i]
                f['crop']=[left,top,*p.size]
                f['front']=round(p.width/DENSITY-f['origin'][0],2)
                for key in ('face','belt','origin'):f[key]=[round(v,2) for v in f[key]]
                for key in ('plant','trunk'):
                    if key in f:f[key]=round(f[key],2)
                sheet.paste(p,(left,top));left+=p.width+4
            top+=max(images[i].height for i in row)+4
        sheet.save(path_atlas,quality=86,alpha_quality=82,method=6)
    write_manifest(path,'Poses',data)

if __name__=='__main__':build()
