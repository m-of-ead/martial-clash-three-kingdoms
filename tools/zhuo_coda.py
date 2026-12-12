# Historical session only. To render the current release use tools/ink_score.py.
"""Rescore the fourteen live seconds between the title and handoff.

From repository root: python3 tools/zhuo_coda.py --ffmpeg /path/to/ffmpeg
Requires the original local GarageBand library and numpy. The release used
ffmpeg 9.0. No stems are distributed.
"""
import argparse
import hashlib
import subprocess
import tempfile
from pathlib import Path

import numpy as np

from prologue_score import RATE, RING_OUT, TITLE_END, orchestra, write

SOURCE = '02037b4e6cfdb1d17153abbc948f543f4a412886'
SHA256 = 'fa31b6bb05ea3d92926ad09345197bc526961dafde5c5a22d7727f2887c376d2'
TARGET = Path('assets/ch01-voice.m4a')
SPAN = 14
START = round(TITLE_END*RATE)
END = START + SPAN*RATE


def arrange(encoder):
    # 80 BPM across the cut. Each three-second scene now takes four beats.
    bus = np.zeros((SPAN*RATE, 2))
    _, note = orchestra(bus, encoder)
    # D pedal in the tent; the call comes from behind the troops. Give the
    # villagers a suspended G minor, then answer D–A–G–F in the riders' key.
    chords = [(38,57,62), (34,53,62), (31,55,58), (38,57,62), (33,52,64), (38,57,65)]
    for (root, inner, high), at, length, weight in zip(chords, (0,4,8,12,15,16), (4,4,4,3,1,2.6), (.65,.8,.75,1,1,1.15)):
        note('bass',at,root,length+.24,.24*weight,-.19,.18,.32)
        note('viola',at+.05,inner,length+.19,.17*weight,-.46,.20,.34)
        note('violin',at+.09,high,length+.11,.12*weight,.39,.21,.29)
        if at>=12:
            note('trombone',at,root+12,length+.08,.16*weight,.1,.08,.25)
    for at,key,dur in [(2.7,50,1.4),(4,57,1.43),(5.42,55,.77),(6.14,53,.84),(7,50,1.6)]:
        note('horn',at,key,dur,.22,.18,.15,.23)
    for at,key,dur in [(8.18,74,1.59),(9.69,72,.78),(10.46,69,1.48),(15.04,76,.97),(16,74,2.44)]:
        note('flute',at,key,dur,.074,.48,.12,.23)
    # Handoff. Crescendo under the unvoiced command, with a single sustained
    # horn answer over the last two beats. Leave the hooves to the live bus.
    for at,key,dur in [(11.69,57,.55),(12.13,62,1.38),(13.41,69,.94),(14.3,67,.85),
                       (15.04,64,.92),(16,62,2.46)]:
        note('brass',at,key,dur,.32,.16,.09,.15)
    for at,root in [(4,46),(6,46),(8,43),(10,43),(12,50),(14,45),(16,50)]:
        for lag,step,gain in [(0,0,.16),(.68,7,.105),(1,12,.12),(1.54,7,.1)]:
            note('viola',at+lag,root+step,.38,gain,-.48,.019,.12)

    dry = bus.copy()
    for delay,gain in [(.029,.13),(.049,.10),(.087,.083),(.137,.059),(.203,.046),(.287,.030),(.367,.021)]:
        n = round(delay*RATE)
        bus[n:] += dry[:-n,::-1]*gain
    t = np.arange(len(bus))/RATE
    # Match the dry title level. Duck the two voiced exchanges and let the
    # orchestra lead for the three riders. Decay before the ending AAC packets.
    shape = np.interp(t,[0,.25,1.7,2.58,3.05,5.8,6.2,8.2,8.93,11.9,12.36,13.35,13.86],
                      [0,0,.55,1,.76,.77,.65,.73,1,1.06,1.1,.83,0])
    bus *= shape[:,None]
    return bus*(.112/np.sqrt(np.mean(bus[9*RATE:13*RATE]**2)))


def legacy_bed():
    from chapter_voice import RATE as old_rate, OPENING_SECONDS, score
    data = score()[round((OPENING_SECONDS-SPAN)*old_rate):]
    t = np.arange(SPAN*RATE)/RATE
    return .48*np.interp(t*old_rate,np.arange(len(data)),data)*np.interp(t,[0,.65,RING_OUT],[0,.09,1])


def splice(original, revised):
    # For this exact single-chunk AAC master, copy untouched packets and the
    # entire edit list, including the 1024-sample priming delay. No second
    # generation compression on the prologue or the independent epilogue.
    def packets(blob):
        sizes = blob.index(b'stsz')+16
        start = blob.index(b'mdat')+4
        count = int.from_bytes(blob[sizes-4:sizes],'big')
        lengths = np.frombuffer(blob,'>u4',count,sizes)
        offsets = start+np.r_[0,np.cumsum(lengths,dtype=np.int64)]
        index = blob.index(b'stco')
        assert int.from_bytes(blob[index+8:index+12],'big')==1
        assert int.from_bytes(blob[index+12:index+16],'big')==start
        assert offsets[-1]==len(blob) and count==1291
        return sizes,start,offsets
    sizes,start,old = packets(original)
    _,_,new = packets(revised)
    left,right = 1+int(np.ceil(START/1024)), int(END/1024)
    out = bytearray(original[:old[left]]+revised[new[left]:new[right]]+original[old[right]:])
    out[sizes+4*left:sizes+4*right] = np.diff(new[left:right+1]).astype('>u4').tobytes()
    out[start-8:start-4] = (len(out)-start+8).to_bytes(4,'big')
    return out


def rebuild(encoder):
    old = subprocess.check_output(['git','show',SOURCE+':'+TARGET.as_posix()])
    if hashlib.sha256(old).hexdigest()!=SHA256:
        raise ValueError('Wrong chapter voice master')
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp)/'mix.m4a'
        path.write_bytes(old)
        raw = subprocess.check_output([encoder,'-v','error','-i',str(path),'-f','f32le','-'])
        mix = np.frombuffer(raw,'<f4').reshape(-1,2).astype(float)
        assert len(mix)==round(41.25*RATE)
        live = mix[START:END]
        # C04 and C05 contain no dialogue. Estimate the original mastering
        # scalar on that passage, then null the deterministic layer only.
        bed = legacy_bed()
        tail = bed[9*RATE:]
        gain = np.sum(live[9*RATE:].mean(1)*tail)/np.sum(tail**2)
        if abs(gain-.89454)>.001:
            raise ValueError('Original music timing changed')
        fade = np.interp(np.arange(len(bed))/RATE,[0,.18,.55,13.87,13.94],[0,0,1,1,0])
        live -= (bed*gain*fade)[:,None]
        residual = live[9*RATE:13*RATE]
        print('Original gain',gain,'null RMS',np.sqrt(np.mean(residual**2)))
        live += arrange(encoder)
        print('Live peak',np.abs(live).max())
        for i in range(SPAN):
            part = live[i*RATE:(i+1)*RATE]
            print(i,round(np.sqrt(np.mean(part**2)),3),round(abs(part).max(),3))
        write(path.with_suffix('.wav'),mix)
        subprocess.run([encoder,'-v','error','-y','-i',str(path.with_suffix('.wav')),
                        '-c:a','aac','-b:a','72k','-movflags','+faststart',str(path)],check=True)
        out = splice(old,path.read_bytes())
        assert len(out)<=len(old)+20000
        TARGET.write_bytes(out)


if __name__=='__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--ffmpeg',default='ffmpeg')
    rebuild(parser.parse_args().ffmpeg)
