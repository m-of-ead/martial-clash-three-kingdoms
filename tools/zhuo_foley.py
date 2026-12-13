"""Prepare short location sounds for the chapter I score and live movement.

Read only the specified files from the original archives. See the credit and
source notes in art/sound/README.md. Nothing is downloaded at build time.
"""
import argparse
import hashlib
import io
from pathlib import Path
from zipfile import ZipFile
import numpy as np
from scipy import signal
import soundfile as sf

RATE = 24000
FILES = {
    "original-thunder.mp3":"996d34046faa8e3e886f49eda1450c9a501bdec0e02f35804a2f1d0507d1bf78",
    "hoof.zip":"8cafb1ffb6cf17428c32735f2303bd94faa5fe8876eef1d921d2a7d04a84be77",
    "step.zip":"94b5155d119d9378315c2b4457c00098d78a36f2a2c436d5145687d1d3bad257",
    "fabric.ogg":"897c0937041afdf3581427b80a7546f99d219d0008e12ff5500c2afdfa4b7a1e"
}
# Each clip has a short, silent lead and a tapered tail. Do not trim the
# right edge when replacing a sound; the player uses fixed offsets.
CUTS = [
    (0.00,.40, "hoof.zip","ground.mp3",0,53),
    (.40,.47, "hoof.zip","grass.mp3",0,58),
    (.87,.25, "step.zip","footsteps/step_lth1.ogg",0,99),
    (1.12,.25,"step.zip","footsteps/step_cloth3.ogg",0,116),
    (1.37,.25,"step.zip","footsteps/step_metal.ogg",0,70),
    (1.62,.25,"step.zip","footsteps/step_metal (3).ogg",0,77),
    (1.87,.59,"fabric.ogg",None,16.59,75),
    (2.46,.32,"fabric.ogg",None,10.61,147),
    (2.78,2.26,"original-thunder.mp3",None,296.151,42),
    (5.04,2.52,"original-thunder.mp3",None,611.315,47),
    (7.56,2.42,"original-thunder.mp3",None,642.798,55),
]


def assemble(folder,out):
    for name,digest in FILES.items():
        if hashlib.sha256((folder/name).read_bytes()).hexdigest()!=digest:
            raise ValueError('Check recording and credits for '+name)
    bed=np.zeros(round(RATE*sum(row[1] for row in CUTS)))
    for start,span,src,path,inpoint,hz in CUTS:
        if path:
            with ZipFile(folder/src) as archive:
                content=archive.read(path)
        else:
            content=(folder/src).read_bytes()
        with sf.SoundFile(io.BytesIO(content)) as f:
            r=f.samplerate
            f.seek(round(r*inpoint))
            x=f.read(round(r*span),always_2d=True)
        x=signal.resample_poly(x.mean(axis=1),RATE,r)[:round(RATE*(span-.012))]
        x=signal.sosfilt(signal.butter(2,hz,'highpass',fs=RATE,output='sos'),x)
        x[:40]*=np.linspace(0,1,40)
        fade=round(RATE*.574) if span>1 else 560
        x[-fade:]*=np.linspace(1,0,fade)
        pos=round(RATE*(start+.006))
        bed[pos:pos+len(x)]=x*(.88/np.max(np.abs(x)))
    sf.write(out,bed,RATE,subtype='PCM_24')


if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('source',type=Path)
    ap.add_argument('destination',type=Path)
    args=ap.parse_args()
    assemble(args.source,args.destination)
