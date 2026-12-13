"""Compact selected mobile transparency masks, preserving their WebP color bitstreams."""
from io import BytesIO
from pathlib import Path
from PIL import Image

# Large sparse sheets from the existing campaign. Full color resolution is
# retained for face and textile detail. Only translucent edge pixels are quantized.
SHEETS = ('huangxu','zhao-bare','waymarks','boss','zhao-foot','warden','ma-bare',
          'dun','admiral','dao','wei-bare','command-seats','huang-bare','pin','ren',
          'liao','zhang-foot','chun','officer-forms','yuan',
          'guan','zhao','zhang','ma','huang','wei','horse','hero-cuts','elite',
          'guard','archer','levy','retainer','en','rider','li','guan-foot','yan',
          'wei-foot','zhang-sig','zhao-sig','guan-sig','ma-sig','huang-sig','wei-sig')

def chunks(data):
    pos=12
    while pos<len(data):
        count=int.from_bytes(data[pos+4:pos+8],'little')
        end=pos+8+count+(count%2)
        yield data[pos:pos+4],data[pos:end]
        pos=end

# Process only transparency for these full-resolution planes to leave room
# for the authored score, Liu Bei's continuity poses and the two faction kits.
CHAPTER_PLANES = ('strokes','village-props','scenery-mid','jie','guan-detail','scenery-near','ritualist','ma-seat','ascended','props','kin','chapter-cast','zhang-seat','zhao-seat','gate-officers')

def build(names=SHEETS+CHAPTER_PLANES):
    for name in names:
        path=Path('assets',name+'.webp')
        if not path.exists(): continue
        original=path.read_bytes()
        if b'ALPH' not in dict(chunks(original)): continue
        out=BytesIO()
        with Image.open(path) as im:
            im.save(out,'WEBP',quality=20,alpha_quality=60,method=6)
        mask=dict(chunks(out.getvalue()))[b'ALPH']
        payload=b'WEBP'+b''.join(mask if kind==b'ALPH' else chunk for kind,chunk in chunks(original))
        if len(payload)+8<len(original):
            path.write_bytes(b'RIFF'+len(payload).to_bytes(4,'little')+payload)

if __name__=='__main__':build()
