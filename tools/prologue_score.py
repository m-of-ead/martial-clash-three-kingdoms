# Historical session only. To render the current release use tools/ink_score.py.
"""Original title music for Zhuo. The score, speech and gameplay use one edit clock."""
import functools
import json
import math
import subprocess
import wave
from pathlib import Path

import numpy as np

RATE = 32000
BEAT = .75  # 80 BPM, three beats to the bar
BAR = 3 * BEAT
TITLE_END = 9 * BAR
RING_OUT = BAR
SAMPLES = {
    'bass': ('String Ensemble', '05n7aE2.wav', 40),
    'viola': ('String Ensemble', '16n7aD#3.wav', 51),
    'violin': ('String Ensemble', '19m2aC#5.wav', 73),
    'flute': ('Flute Solo', 'FL1-L_LV_na_sus_mf_D5.wav', 74),
    'horn': ('Horn Solo', 'HO-L_oV_nA_sus_mf_C4.wav', 60),
    'brass': ('French Horns', 'HO-4L_nA_sus_mf_D4.wav', 62),
    'trombone': ('Trombones', 'PO-3L_nA_sus_mf_D3.wav', 50),
}
LIBRARY = Path('/Library/Application Support/GarageBand/Instrument Library/Sampler/Sampler Files')


def script():
    expression = "const d=require('./src/director');console.log(JSON.stringify([d.sequences,d.titleVoices]))"
    return json.loads(subprocess.check_output(['node','-e',expression],text=True))


def write(path, data, rate=RATE):
    with wave.open(str(path),'wb') as f:
        f.setparams((1 if data.ndim==1 else data.shape[1],2,rate,0,'NONE','PCM'))
        f.writeframes((np.clip(data,-1,1)*32767).astype('<i2').tobytes())


def voice_engine(root):
    import sherpa_onnx as sherpa
    model = sherpa.OfflineTtsKokoroModelConfig(model=str(root/'model.int8.onnx'),voices=str(root/'voices.bin'),
            tokens=str(root/'tokens.txt'),lexicon=str(root/'lexicon-zh.txt'),lang='zh')
    return sherpa.OfflineTts(sherpa.OfflineTtsConfig(model=sherpa.OfflineTtsModelConfig(kokoro=model,num_threads=4)))


def speak(engine,text,sid,speed):
    take=engine.generate(text,sid=sid,speed=speed)
    data=np.asarray(take.samples)
    rate=take.sample_rate
    edges=np.flatnonzero(abs(data)>.007)
    if not len(edges):raise ValueError('Empty speech take: '+text)
    return data[max(0,edges[0]-round(rate*.03)):edges[-1]+round(rate*.085)],rate


def orchestra(music, encoder, library=LIBRARY):
    """Use the same sample attacks, pitch and panning for title and field cues."""
    @functools.lru_cache(None)
    def sample(name):
        group,filename,_=SAMPLES[name]
        path=next((library/group).rglob(filename))
        raw=subprocess.check_output([encoder,'-v','error','-i',str(path),'-ac','1','-ar',str(RATE),'-f','f32le','-'])
        data=np.frombuffer(raw,'<f4')
        onset=np.flatnonzero(abs(data)>abs(data).max()*.014)[0]
        data=data[max(0,onset-96):]
        return data/max(.008,np.percentile(abs(data),97))

    def add(track,at,mono,pan=0):
        start=round(at*RATE)
        n=min(len(mono),len(track)-start)
        if n<=0:return
        angle=(pan+1)*math.pi/4
        track[start:start+n]+=mono[:n,None]*[math.cos(angle),math.sin(angle)]

    def note(name,beat,pitch,beats,level,pan,attack=.075,release=.18):
        data=sample(name)
        span=beats*BEAT
        t=np.arange(round(span*RATE))/RATE
        pos=t*RATE*2**((pitch-SAMPLES[name][2])/12)
        voice=np.interp(pos,np.arange(len(data)),data,right=0)
        envelope=np.minimum(1,t/attack)*np.minimum(1,(span-t)/release)
        add(music,beat*BEAT,voice*level*envelope*(.76+.24*np.sin(np.pi*t/span)),pan)

    return add, note


def render(folder, encoder, engine, cues, voices, library=LIBRARY):
    span=TITLE_END+RING_OUT
    t_all=np.arange(round(RATE*span))/RATE
    music=np.zeros((len(t_all),2))
    effects=np.zeros_like(music)
    narrator=np.zeros_like(music)
    duck=np.ones(len(music))
    rng=np.random.default_rng(184)

    add, note = orchestra(music, encoder, library)

    # Nine measures. An open-fifth question passes from cello to low horn.
    # The answering fourth, held over the rider cut, resolves in the camp.
    bass=[38,38,34,31,33,34,31,33,38,38]
    inner=[57,55,53,55,52,53,55,57,57,57]
    upper=[62,62,62,62,64,65,67,64,65,62]
    power=[.50,.55,.66,.78,.85,.92,1.04,1.13,1.02,.37]
    for bar,(root,mid,top,vol) in enumerate(zip(bass,inner,upper,power)):
        at=bar*3
        note('bass',at,root,3.25,.23*vol,-.12,.14,.35)
        note('viola',at+.04,mid,3.12,.16*vol,-.34,.19,.34)
        note('violin',at+.09,top,3.10,.10*vol,.36,.29,.38)
        if 2<=bar<=8:
            note('horn',at+.09,root+19,2.87,.13*vol,.17,.18,.27)
        if 5<=bar<=8:
            note('trombone',at+.08,root+12,2.87,.13*vol,.10,.15,.32)
    # Each phrase crosses at least one picture change. Ornament is confined to
    # the flute answers, leaving the midrange open for consonants.
    melody=[(.12,50,1.35),(1.49,57,.82),(2.38,55,1.62),(4.15,53,.74),(5.0,50,1.08),
            (6.12,50,1.09),(7.29,57,.72),(8.1,60,1.62),(9.91,58,.80),(10.82,55,1.16),
            (12.02,57,1.72),(13.82,60,.82),(14.74,62,2.15),(17.06,65,.97),
            (18.10,69,2.43),(20.69,67,1.09),(21.92,65,.90),(22.93,64,1.0),
            (24.06,62,3.47)]
    for at,pitch,length in melody:
        name='viola' if at<6 else 'horn' if at<17 else 'brass'
        note(name,at,pitch,length,.20 if at<6 else .27 if at<17 else .35,.12 if at>=6 else -.23)
    for at,pitch,n in [(2.6,74,1.48),(4.4,72,.65),(5.17,69,.8),(11.1,72,.79),
                       (15.8,77,1.5),(17.45,79,.44),(20.4,81,1.14),(25.0,74,2.3)]:
        note('flute',at,pitch,n,.065,.5,.10,.25)
    for bar in range(2,9):
        root=bass[bar]+12
        for offset,step,strength in [(0,0,1),(.67,7,.62),(1.5,12,.75),(2.0,7,.52),(2.57,0,.62)]:
            note('viola',3*bar+offset,root+step,.31,.11*strength*power[bar],-.48,.018,.10)

    def strike(track,at,freq,life,volume,pan,wood=False):
        t=np.arange(round(RATE*life))/RATE
        core=sum(g*np.sin(2*np.pi*freq*r*t+1.2*(1-np.exp(-28*t)))*np.exp(-d*t/life)
                 for r,g,d in [(1,1,4),(1.59,.34,5),(2.63,.22,6.4),(3.8,.13,9)])
        hit=rng.normal(0,.28,len(t))*np.exp(-(85 if wood else 61)*t)
        add(track,at,(core+hit)*volume*np.minimum(1,t/.003),pan)

    # The drum is first heard from the county road, then seen beneath the banner.
    for beat,level in [(5.4,.085),(7,.11),(8.5,.14),(9,.32),(10,.13),(11,.18),
                        (12,.33),(13.5,.19),(14.5,.15),(15,.33),(16,.15),(17,.21),
                        (18,.43),(19.5,.22),(20.5,.21),(21,.44),(22,.17),(23,.26),(24,.49),(27,.13)]:
        strike(music,beat*BEAT,78,.92,level,0)
    # A resonant bronze accent, rolled from silence into the first full brass statement.
    for beat,volume in [(9,.105),(18,.16),(24,.14)]:
        t=np.arange(round(2.75*RATE))/RATE
        metal=sum(np.sin(2*np.pi*(139*r*t+.019*r*np.sin(5*t)))*a*np.exp(-t*(1.8+.2*r))
                  for r,a in [(1,1),(1.41,.70),(2.43,.41),(3.37,.23),(5.18,.16)])
        add(music,beat*BEAT,volume*metal*np.minimum(1,t/.027),.31)
    for at,hz,v in [(.14,810,.19),(.38,1010,.14),(.78,690,.10),(9.50,161,.34)]:
        strike(effects,at,hz,.10 if at<1 else .32,v,-.27,True)
    for at in [13.14,13.75,14.38,15.02,15.69,16.39,17.10,17.84,18.55,19.27,19.99]:
        strength=.08+.075*math.sin((at-13.1)/7*math.pi)
        strike(effects,at,183,.14,strength,.23,True)
        strike(effects,at+.12,236,.10,strength*.58,.31,True)
    for at in [4.13,6.36,9.38]:
        t=np.arange(round(.42*RATE))/RATE
        cloth=np.convolve(rng.normal(0,1,len(t)),np.ones(10)/10,'same')
        add(effects,at,cloth*np.sin(np.pi*t/.42)**2*.108,-.2)

    dry=music.copy()
    for delay,level in [(.029,.13),(.049,.10),(.087,.083),(.137,.059),(.203,.046),(.287,.030),(.367,.021)]:
        n=round(delay*RATE)
        music[n:]+=dry[:-n,::-1]*level
    music*=np.interp(t_all,[0,.20,13.2,16.6,18.5,20.1,21.45,span],[.58,.90,1,1.06,1.0,.83,.65,0])[:,None]
    for (key,at,sid,speed),row in zip(voices,cues):
        take,sr=speak(engine,row[3],sid,speed)
        mono=np.interp(np.arange(round(len(take)*RATE/sr))*sr/RATE,np.arange(len(take)),take)
        # Intelligible voice on a small mono driver without burying the overture.
        mono*=.154/max(.001,np.sqrt(np.mean(mono*mono)))
        add(narrator,at,mono,0)
        end=at+len(mono)/RATE
        if end>TITLE_END:raise ValueError((key,end))
        duck=np.minimum(duck,np.interp(t_all,[at-.105,at+.015,end-.03,end+.20],[1,.79,.79,1]))
        print(key,round(at,2),round(end,2),sid,flush=True)
    dry_mix=music*duck[:,None]+effects+narrator
    # Common gain preserves the level of the coda across the live-action cut.
    gain=.91/max(abs(dry_mix).max(),.01)
    write(folder/'score.wav',music*.89/max(abs(music).max(),.01))
    write(folder/'mix.wav',dry_mix*gain)
