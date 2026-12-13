"""Create review media from actual package captures in tests/annal-visual.cjs."""
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
out=Path('docs/qa')
def read(name):
    return Image.open('/tmp/annal-'+name+'.jpg').convert('RGB')
def gif(name,frames,durations):
    pal=frames[len(frames)//3].quantize(colors=235)
    frames=[im.quantize(palette=pal,dither=0) for im in frames]
    frames[0].save(out/name,save_all=True,append_images=frames[1:],duration=durations,loop=0)
gif('village-flight.gif',[read('intro-'+str(i)) for i in range(71)],[80,80,90]*23+[80,700])
gif('guan-stroke.gif',[read('guan-new-'+str(i)).crop((50,33,815,600)).resize((550,408)) for i in range(28)],[480]+[65]*26+[420])
if Path('/tmp/annal-guan-old-0.jpg').exists():
    im=Image.new('RGB',(1152,870),'#26251d')
    for j,n in enumerate(['old','new']):
        for k,i in enumerate([0,12]):
            im.paste(read(f'guan-{n}-{i}').crop((48,47,805,592)).resize((570,411)),(j*577+3,34+k*414))
    d=ImageDraw.Draw(im)
    d.text((14,6),'BEFORE',fill='wheat',font_size=20);d.text((590,6),'AFTER',fill='wheat',font_size=20)
    im.save(out/'guan-revision.jpg',quality=92)
rows=['23-final','24-final','25-luoyang','19-final','26-final','27-final','28-final','29-final']
im=Image.new('RGB',(1280,1280))
for j,n in enumerate(rows):im.paste(read(n).resize((640,320)),(640*(j%2),320*(j//2)))
im.save(out/'annal-battles.jpg',quality=89)
read('guan-new-12').save(out/'guan-mounted-hit.jpg',quality=92)
