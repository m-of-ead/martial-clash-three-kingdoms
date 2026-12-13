"""Register the six source paintings and gameplay poses to their shared floor and scale."""
from pathlib import Path
import hashlib
import json
import subprocess
from PIL import Image, ImageDraw, ImageFont

ROOT=Path('docs/roles/casting')
IDS=['guan','zhang','zhao','huang','ma','wei']
NAMES=['关羽','张飞','赵云','黄忠','马超','魏延']
# Independently sighted on the original turnaround: crown of skull under the
# headwear, highest actual ornament, boot sole and the front column's right gutter.
MARKS={
    'guan':(.082,.054,.932,.217),'zhang':(.132,.090,.919,.221),
    'zhao':(.084,.040,.928,.227),'huang':(.114,.060,.925,.224),
    'ma':(.098,.031,.954,.215),'wei':(.091,.051,.930,.218)}
PX=4
FLOOR=905
IVORY='#f3ead8';INK='#30251d';RED='#903e2a';GRAY='#6e6151'
FONT='/System/Library/Fonts/Supplemental/Songti.ttc'
def font(n):return ImageFont.truetype(FONT,n)
def label(d,xy,s,n=22,fill=INK):d.text(xy,s,font=font(n),fill=fill)
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def ruler(d,x,floor,scale):
    d.line((x,floor-210*scale,x,floor),fill=GRAY,width=2)
    for cm in range(0,211,5):
        y=floor-cm*scale
        d.line((x-(18 if cm%10==0 else 8),y,x,y),fill=GRAY,width=2)
        if cm%20==0:d.text((x-23,y),str(cm),font=font(18),fill=INK,anchor='rm')
def current_frames():
    cmd=['node','-e',"console.log(JSON.stringify({...require('./src/poses').frames,...require('./src/chronicle-poses')}))"]
    return json.loads(subprocess.check_output(cmd))
def game_pose(meta,atlas,cell,foot,ppu):
    x,y,w,h=meta['crop'];art=atlas.crop((x,y,x+w,y+h)).convert('RGBA')
    art=art.resize((round(w*ppu/1.5),round(h*ppu/1.5)),Image.Resampling.LANCZOS)
    board=Image.new('RGB',cell,IVORY);ox,oy=meta['origin']
    board.paste(art,(round(cell[0]/2-ox*ppu),round(foot-oy*ppu)),art)
    return board
def main():
    data=current_frames()
    specs=[];lineup=Image.new('RGB',(2135,969),IVORY);ld=ImageDraw.Draw(lineup)
    # The overview gets its own common ground line after all six paintings.
    proofs=Image.new('RGB',(1536,860),IVORY);pd=ImageDraw.Draw(proofs)
    label(pd,(26,10),'六将步战    待机与迈步',27)
    label(pd,(28,50),'同一游戏像素倍率、同一落脚线。此图观察人体，超出画框的兵器另见装备原画。',18,GRAY)
    for j,(k,name) in enumerate(zip(IDS,NAMES)):
        p=ROOT/k;original=p/'turnaround-art.webp';target=p/'turnaround.webp'
        if not original.exists():target.rename(original)
        art=Image.open(original).convert('RGB');w,h=art.size
        crown,top,feet,gutter=MARKS[k]
        meta=data[k][0];height=round((-meta['face'][1]+meta['head']/2)/.865)
        factor=height*PX/(h*(feet-crown));wr,hr=round(w*factor),round(h*factor)
        yy=round(FLOOR-h*feet*factor)
        sheet=Image.new('RGB',(2070,1000),IVORY);d=ImageDraw.Draw(sheet)
        left=182+(1850-wr)//2
        sheet.paste(art.resize((wr,hr),Image.Resampling.LANCZOS),(left,yy))
        ruler(d,86,FLOOR,PX);label(d,(23,27),'厘米',20)
        d.line((89,FLOOR,2032,FLOOR),fill=GRAY,width=1)
        skull_y=FLOOR-height*PX;orn_y=round(yy+top*hr)
        d.line((88,skull_y,left+round(wr*.06),skull_y),fill=RED,width=2)
        label(d,(95,skull_y+3),str(height),24,RED)
        d.line((left+round(.082*wr),orn_y,left+round(.113*wr),orn_y),fill=GRAY,width=2)
        label(d,(1730,20),name+'    '+str(height)+' cm',30)
        label(d,(161,20),'五向立姿',26)
        for i,s in enumerate(['正面','背面','侧面 · 朝左','侧面 · 朝右','四分之三']):
            d.text((left+(i+.5)*wr/5,938),s,font=font(23),fill=GRAY,anchor='mm')
        label(d,(130,967),'红线为颅顶设定高，短灰线标头饰最高点。六图共用每厘米四像素。',16,GRAY)
        sheet.save(target,quality=92,method=6)
        # The first view retains the entire boot and head; no polearm length enters the scale.
        front=art.crop((0,0,round(w*gutter),h));fw=round(front.width*factor)
        # This independent overview uses one slightly smaller common scale to leave room between people.
        boardscale=3.1
        f=height*boardscale/(h*(feet-crown));front=front.resize((round(front.width*f),round(h*f)),Image.Resampling.LANCZOS)
        xx=106+j*332+(332-front.width)//2; baseln=786
        lineup.paste(front,(xx,round(baseln-h*feet*f)))
        ld.text((106+j*332+166,836),name,font=font(31),fill=INK,anchor='mm')
        ld.text((106+j*332+166,884),str(height)+' cm',font=font(23),fill=RED,anchor='mm')
        atlas=Image.open('assets/'+k+'.webp')
        for n in range(2):
            board=game_pose(data[k][n],atlas,(250,315),308,1.61)
            proofs.paste(board,(12+j*252,90+353*n))
            pd.line((12+j*252,398+353*n,257+j*252,398+353*n),fill=GRAY,width=1)
        pd.text((135+j*252,805),name,font=font(25),fill=INK,anchor='mm')
        files={n:dict(path=k+'/'+f,sha256=digest(p/f),size=list(Image.open(p/f).size)) for n,f in {
          'reference':'game-reference.jpg','turnaround':'turnaround.webp','cleanTurnaround':'turnaround-art.webp',
          'head':'head.webp','expressions':'expressions.webp','equipment':'equipment.webp','mounted':'mounted.webp'}.items()}
        specs.append(dict(id=k,name=name,heightCm=height,faceAboveFloor=-meta['face'][1],head=meta['head'],
          skullY=crown,headwearY=top,soleY=feet,sourceAtlas='assets/'+k+'.webp',files=files))
    # The overview ruler uses exactly the same scale and baseline as its six paintings.
    ld.rectangle((0,0,96,998),fill=IVORY);ruler(ld,85,786,3.1)
    label(ld,(120,30),'六将同尺立姿',36);label(ld,(120,82),'单位为本作设定厘米。颅顶计身高，冠缨单独计。',21,GRAY)
    ld.line((88,786,2110,786),fill=GRAY,width=1)
    lineup.save(ROOT/'standing.jpg',quality=93);proofs.save(ROOT/'runtime-comparison.jpg',quality=91)
    (ROOT/'index.json').write_text(json.dumps(dict(gamePixelsPerMetre=86.5,turnaroundPixelsPerCm=PX,turnaroundFloorY=FLOOR,
        scaleSource='docs/chronicle.md',reviewOrder=[IDS[:2],IDS[2:]],characters=specs),ensure_ascii=False,indent=2)+'\n')
if __name__=='__main__':main()
