"""Pack the three original Zhuo panoramas in travel order, at one sample per
logical stage pixel. Only empty ground tiles. No reversing or repeating gates."""
from PIL import Image, ImageDraw, ImageFilter
from prologue_art import extend_paint


def build():
    village = Image.open('art/zhuo-village.webp').convert('RGB')
    scroll = Image.new('RGB', (3510, 302))
    for start, width, top, overlap, master in [
        (0, 1300, 50, 0, village),
        (1170, 1228, 26, 130, Image.open('art/zhuo-river.webp')),
        (2310, 1200, 0, 88, Image.open('art/zhuo-command.webp')),
    ]:
        height = round(master.height * width / master.width)
        plate = master.resize((width, height), Image.Resampling.LANCZOS)
        band = plate.crop((0, top, width, top + scroll.height))
        mask = Image.new('L', band.size, 255)
        for y in range(band.height):
            # Shorten the join below the mountains so the cart does not
            # become transparent against a village roof.
            n = round(overlap * (1-.76*max(0,min(1,(y-124)/78)))) if start==1170 else overlap
            for x in range(n):
                u = x / n
                mask.putpixel((x,y),round(255*u*u*(3-2*u)))
        scroll.paste(band, (start, 0), mask)
    atlas = Image.new('RGBA', (3510, 410))
    # Keep each pole in the landscape. Only cloth goes in the lower strip.
    for left,top,w,h,outline in [
        (433,113,114,72,[(0,5),(23,14),(50,29),(79,30),(108,50),(80,39),
                        (55,40),(96,70),(63,58),(35,57),(0,42)]),
        (2134,91,50,34,[(0,4),(17,10),(33,11),(49,24),(24,21),(39,31),(0,30)]),
        (2996,18,232,90,[(0,5),(51,18),(89,27),(121,25),(154,43),(104,34),
                         (79,36),(134,44),(196,54),(228,64),(150,57),(197,85),
                         (91,64),(148,88),(59,71),(27,57),(0,59)])]:
        box = (left,top,left+w,top+h)
        source = scroll.crop(box)
        alpha = Image.new('L',source.size)
        ImageDraw.Draw(alpha).polygon(outline,fill=255)
        alpha = alpha.filter(ImageFilter.GaussianBlur(.55))
        atlas.paste(source,(left,310),alpha)
        scroll.paste(extend_paint(source,alpha,32),box,alpha)
    atlas.paste(scroll)
    atlas.save('assets/scene-zhuo.webp', quality=68, method=6)
    floor = village.crop((0, round(village.height*.535), village.width, village.height))
    floor.resize((1160,236), Image.Resampling.LANCZOS).save(
        'assets/ground-zhuo.webp', quality=74, method=6)


if __name__ == '__main__':
    build()
