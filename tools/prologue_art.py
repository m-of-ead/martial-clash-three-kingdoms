"""Pack registered painted layers for the opening into one game texture."""
import subprocess
import numpy as np
from PIL import Image



def extend_paint(picture, matte, radius):
    # Only the edge revealed by a moving cel needs underlying sky/timber.
    # Carry the nearest outside colour inward without smearing the moving cel itself.
    px=np.asarray(picture).copy()
    known=np.asarray(matte)<8
    for _ in range(radius):
        total=np.zeros_like(px,dtype=np.float32)
        count=np.zeros(known.shape,dtype=np.float32)
        for axis,step in [(0,1),(0,-1),(1,1),(1,-1)]:
            k=np.roll(known,step,axis)
            edge=[slice(None)]*2;edge[axis]=0 if step>0 else -1
            k[tuple(edge)]=False
            total+=np.roll(px,step,axis)*k[...,None]
            count+=k
        fill=(~known)&(count>0)
        px[fill]=total[fill]/count[fill,None]
        known|=fill
    return Image.fromarray(px)


def build():
    subprocess.run(['node', 'tools/prologue-plates.cjs'], check=True)


if __name__=='__main__': build()
