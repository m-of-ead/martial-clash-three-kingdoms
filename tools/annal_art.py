from PIL import Image
out=Image.new('RGB',(1152,1536))
for i in range(2):
    im=Image.open(f'art/annal-battles-{i}.webp')
    out.paste(im.resize((1152,768),Image.Resampling.LANCZOS),(0,i*768))
out.save('assets/annal-battles.webp',quality=75,method=6)
from image_util import parts
car,mother=parts(Image.open('art/kin.webp'),2,1)
bundle=Image.new('RGBA',(790,300))
for im,xy,box in [(car,(0,0),(560,296)),(mother,(580,0),(210,250))]:
    im=im.crop(im.getchannel('A').getbbox()).resize(box,Image.Resampling.LANCZOS)
    bundle.paste(im,xy)
Image.open('art/gate-officers.webp').resize((480,320),Image.Resampling.LANCZOS).save('assets/gate-officers.webp',quality=84,method=6)
bundle.save('assets/kin.webp',quality=85,method=6)
