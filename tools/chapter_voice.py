# Historical session only. To render the current release use tools/ink_score.py.
"""Produce a synchronized original score and Mandarin narration for the first chapter."""
import argparse
from pathlib import Path
import subprocess
import tempfile

import numpy as np

RATE = 24000
OPENING_SECONDS = 30.5
ENDING_SECONDS = 7
D = 146.832  # the same pitch as the battlefield's low string


def score():
    total = OPENING_SECONDS + ENDING_SECONDS
    music = np.zeros(round(total*RATE))
    rng = np.random.default_rng(184)

    def put(at, samples):
        start = round(at*RATE)
        count = min(len(samples), len(music)-start)
        music[start:start+count] += samples[:count]

    def note(at, length, step, volume, instrument):
        t = np.arange(round(RATE*length))/RATE
        hz = D*2**(step/12)
        phase = 2*np.pi*hz*t + .12*np.sin(2*np.pi*4.6*t)
        if instrument == 'pluck':
            wavelet = sum(np.sin(n*phase)*np.exp(-t*(2.5+n*1.9))/n for n in (1,2,3,5,7))
            envelope = np.minimum(1,t/.008)
        else:
            wavelet = np.sin(phase)+.28*np.sin(2*phase)+.13*np.sin(3*phase)
            envelope = np.minimum(1,t/.18)*np.minimum(1,(length-t)/.48)
        put(at, volume*wavelet*envelope*np.minimum(1,(length-t)/.06))

    def drum(at, strength):
        t = np.arange(round(RATE*.71))/RATE
        body = np.sin(2*np.pi*(67*t+1.7*(1-np.exp(-19*t))))*np.exp(-6*t)
        skin = np.sin(2*np.pi*141*t)*np.exp(-17*t)+rng.normal(0,.22,len(t))*np.exp(-43*t)
        put(at,strength*(body+.32*skin)*np.minimum(1,t/.009))

    # A three-note question over the empty well. The same intervals return
    # above the muster drums and resolve when Liu Bei sees the village again.
    phrases=[
        (0, [(0,7),(.85,5),(1.75,0)]), (4, [(0,0),(.80,3),(1.62,7),(2.42,10)]),
        (8, [(0,7),(.74,10),(1.58,12),(2.46,7)]),
        (12, [(0,12),(.86,10),(1.72,7),(2.62,17),(3.40,12)]),
        (16.5, [(0,-5),(1.32,0)]), (19.5, [(0,7),(.68,5),(1.33,3),(2.10,0)]),
        (22.5, [(0,5),(1,3),(2,0)]), (25.5, [(0,7),(.79,10),(1.61,12)]),
        (28.5, [(0,12),(.51,17),(1,19)]),
        (30.5, [(0,12),(1.0,10),(2.05,7),(3.35,5),(4.48,7),(5.68,0)])]
    for at, melody in phrases:
        for i,(lag,step) in enumerate(melody):
            note(at+lag,.94 if at<30 else 1.25,step+12,.21,'pluck')
            if i in (0,len(melody)-1):
                note(at+lag,.94,step+12,.085,'bow')
    for at, span, step in [(0,4,0),(4,4,-2),(8,4,3),(12,4.45,0),(16.5,3,-5),
                            (19.5,3,0),(22.5,3,-2),(25.5,3,5),(28.5,2,7),(30.5,3,5),(33.5,3.9,0)]:
        note(at,span,step-12,.15,'bow')
        note(at+.13,span-.18,step-5,.08,'bow')
    for start,pace,count in [(3.24,.54,2),(4.18,.91,4),(8.04,.58,7),(12.03,.61,7),
                             (16.56,1.27,2),(19.58,.43,7),(22.6,.80,3),(25.6,.63,4),
                             (28.52,.36,5),(30.65,1.08,3)]:
        for i in range(count):
            drum(start+pace*i,.46 if i%3==0 else .25)
    # Leave a clean cut both at player handoff and on the separate epilogue cue.
    for cut in (OPENING_SECONDS,total):
        end=round(cut*RATE); n=round(.22*RATE)
        music[end-n:end]*=np.linspace(1,0,n)
    return music


def render(model,encoder,stems):
    from prologue_score import (voice_engine, speak, script, render as title_score,
                                TITLE_END, RING_OUT, RATE as mix_rate, write)
    cues,voices=script()
    illustrated=[row for row in cues['opening'] if row[0].startswith('P')]
    live=[row for row in cues['opening'] if row[0].startswith('C')]
    previous_cut=OPENING_SECONDS-sum(row[1] for row in live)
    if sum(row[1] for row in illustrated)!=TITLE_END:raise ValueError('Title cut differs from score')
    if sum(row[1] for row in cues['ending'])!=ENDING_SECONDS:raise ValueError('Ending duration changed')
    engine=voice_engine(model)
    title_score(stems,encoder,engine,illustrated,voices)

    def resample(data,rate):
        return np.interp(np.arange(round(len(data)*mix_rate/rate))*rate/mix_rate,np.arange(len(data)),data)
    field=resample(score()[round(previous_cut*RATE):],RATE)
    field*=.48
    t=np.arange(len(field))/mix_rate
    field*=np.interp(t,[0,.65,RING_OUT],[0,.09,1])
    total=round(TITLE_END*mix_rate)+len(field)
    track=np.zeros((total,2))
    title=np.frombuffer((stems/'mix.wav').read_bytes()[44:],'<i2').reshape(-1,2)/32768.
    track[:len(title)]+=title
    start=round(TITLE_END*mix_rate)
    track[start:]+=field[:,None]
    actors={'C01':(101,.94,-.12),'C02':(59,1.02,.05),'C03':(65,1.08,.07),
            'E01':(59,1.06,.08),'E02':(72,1.10,.08)}
    at=TITLE_END
    for cue,seconds,_,line,_ in live+cues['ending']:
        if cue in actors:
            sid,speed,delay=actors[cue]
            samples,rate=speak(engine,line,sid,speed)
            limit=seconds-delay-.035
            if len(samples)/rate>limit:
                samples,rate=speak(engine,line,sid,speed*(len(samples)/rate/limit)*1.02)
            if len(samples)/rate>limit:raise ValueError('Take too long: '+cue)
            take=resample(samples,rate)
            take*=.152/max(.001,np.sqrt(np.mean(take*take)))
            n=round((at+delay)*mix_rate)
            track[n:n+len(take)]+=take[:,None]*.71
        at+=seconds
    write(stems/'chapter.wav',track*min(1,.93/np.max(abs(track))))
    for wav,out,bitrate in [('chapter','assets/ch01-voice.m4a','72k'),
                            ('score','docs/narrative/prologue/score.m4a','112k')]:
        subprocess.run([encoder,'-v','error','-y','-i',str(stems/(wav+'.wav')),
                        '-c:a','aac','-b:a',bitrate,'-movflags','+faststart',out],check=True)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('model',type=Path,help='Kokoro v1.1-zh multilingual int8 directory')
    parser.add_argument('--ffmpeg',default='ffmpeg')
    parser.add_argument('--stems',type=Path)
    args=parser.parse_args()
    with tempfile.TemporaryDirectory() as tmp:
        dest=args.stems or Path(tmp);dest.mkdir(parents=True,exist_ok=True)
        render(args.model,args.ffmpeg,dest)
