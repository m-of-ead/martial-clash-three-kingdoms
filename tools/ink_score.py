"""The road through Zhuo. Assemble the performance and score at 48 kHz.
Numpy, scipy, soundfile. Every edit is a source time and an entry in seconds.
No speech generation or video playback at runtime. Supply the unmodified
Shane Ivers recording locally. See art/sound/README.md for credits and source.
"""
import argparse
import math
import hashlib
import tempfile
import subprocess
from pathlib import Path
from functools import lru_cache
import numpy as np
from scipy import signal,ndimage
import soundfile as sf

SR=48000
TURN=18.75
ORDERS=TURN+9
ENTRY=TURN+14
SCORE_END=ENTRY+7
TAUNT_END=SCORE_END+3.5
root=Path('art/sound')
record=None
N=round(TAUNT_END*SR)
pi2=np.pi*2
def ix(t):
    return round(t*SR)

def clock(dt):
    return np.arange(ix(dt))/SR

def gain(db):
    return 10**(db*.05)

def rms(x):
    return max(1.e-8,np.sqrt(np.mean(x*x)))

def curve(t,keys):
    return np.interp(t,*zip(*keys))

def ramp(x,in_s=.006,out_s=.015):
    y=x.copy()
    for z,a in ((y,in_s),(y[::-1],out_s)):
        m=min(ix(a),len(y))
        if m>0:
            z[:m]*=np.sin(np.linspace(0,np.pi*.5,m)).reshape((-1,)+(1,)*(x.ndim-1))**2
    return y

def butter(x,lo=0,hi=0,n=2):
    if lo:
        x=signal.sosfilt(signal.butter(n,lo,'highpass',output='sos',fs=SR),x,axis=0)
    if hi:
        x=signal.sosfilt(signal.butter(n,hi,'lowpass',output='sos',fs=SR),x,axis=0)
    return x

def eq(x,hz,db,q=.78):
    w=pi2*hz/SR
    a=np.sin(w)/(2*q)
    f=gain(db/2)
    k=-2*np.cos(w)
    return signal.lfilter([1+a*f,k,1-a*f],[1+a/f,k,1-a/f],x,axis=0)

def stamp(dst,at,x,level=1.,pan=0):
    i=ix(at)
    if i<0:
        x=x[-i:];i=0
    if i>=len(dst) or len(x)==0:return
    x=x[:len(dst)-i]
    if x.ndim==1:
        x=x[:,None]*[math.sqrt(1-pan),math.sqrt(1+pan)]
    dst[i:i+len(x)]+=x*level

@lru_cache(maxsize=28)
def read(src):
    p=record if src=='imperial' else (root/src).with_suffix('.flac')
    x,r=sf.read(p)
    if r!=SR:
        x=signal.resample_poly(x,SR,r,axis=0)
    return x

def line(src,start=0,last=None,far=0):
    x=read('booth/'+src)[ix(start):ix(last) if last else None]
    x=butter(x,60 if not far else 150,11200 if not far else 5900,2)
    x=eq(eq(x,172,1.05 if not far else -1.7),395,-1.6)
    x=eq(eq(x,2400,1.7),6800,-1.35)
    # Clip gain, then modest levelling across syllables. Retain gasps and consonants.
    avg=np.sqrt(np.maximum(1.e-11,ndimage.uniform_filter1d(x*x,ix(.069))))
    ref=np.percentile(avg,77)
    ratio=avg/max(1.e-6,ref)
    x=x/np.maximum(.69,ratio)**.27
    return ramp(x/max(1.e-6,np.percentile(np.sqrt(np.maximum(1e-11,
        ndimage.uniform_filter1d(x*x,ix(.086)))),73)),.002,.026)

def reflections(x,life,seed,pre=.024,size=.8,walls=1.):
    # A dry centre with a separately printed stereo return. No chorus on voices.
    rng=np.random.default_rng(seed)
    t=clock(life)
    source=x.mean(axis=1)
    y=np.empty_like(x)
    for side in range(2):
        ir=butter(rng.standard_normal(len(t)),142,4850)
        ir*=np.clip((t-pre)*19,0,1)*np.exp(-6*t/life)
        ir/=np.linalg.norm(ir)
        for a,h in ((.018,.83),(.028,.65),(.046,.52),(.092,.35),(.139,.20)):
            ir[ix(pre+size*a*rng.uniform(.87,1.13))]+=walls*h
        y[:,side]=signal.oaconvolve(source,ir)[:len(x)]
    return y

def limiter(x):
    # Stereo linked peak limiter. Attack ahead of the strike; no bus saturation.
    peak=np.max(abs(x),axis=1)
    guard=ndimage.maximum_filter1d(peak,ix(.025),origin=-ix(.009))
    level=gain(-1.85)/np.maximum(gain(-1.85),guard)
    return x*ndimage.uniform_filter1d(level,ix(.006))[:,None]

def blank(duration=TAUNT_END):
    return np.zeros((ix(duration),2))

def principal():
    close,field,chorus=blank(),blank(),blank()
    # Keep the actor's pitch, sentence contours and pauses. Two breaks
    # in the same take open out for the first drum and the edict.
    for l,r,at,level in [(0,4.398,.154,-16.53),(4.444,7.468,5.127,-15.89),
                         (7.542,None,10.451,-16.25)]:
        take=line('rumble',l,r)
        # The first breath comes out of a sparse downbeat and reads louder
        # than the others on a phone. Ride all three in the original take.
        x=l+np.arange(len(take))/SR
        take*=gain(curve(x,[(0,0),(4.51,0),(4.601,-10.3),(4.851,-10.3),(4.9,0),
                            (7.6,0),(7.774,-9.7),(8.014,-9.7),(8.088,0),
                            (9.617,0),(9.877,-8.5),(10.05,-8.5),(10.122,0)]))
        stamp(close,at,take,gain(level))
    for src,l,r,at,level,pan in [
        ('sage2',0,1.63,18.62,-16.,0),
        ('sage2',1.851,None,20.035,-15.98,0),
        ('captain',0,3.2,21.763,-16.34,.165),
        # A breath and the cart pass between the warning and his reply.
        # Move the same caller across the road with the leftward procession.
        ('west4',0,.84,24.869,-16.46,.25),
        ('west4',1.203,None,25.749,-16.05,-.27),
        ('win',0,1.39,32.82,-17.1,-.225),
        ('win',1.61,None,34.18,-17.5,-.25),
        ('command2',11.56,None,35.854,-16.,-.025),
        ('captain',3.235,None,39.986,-15.5,.12)]:
        stamp(field,at,line(src,l,r),gain(level),pan)
    # A single valley spans the picture. Stack three independently voiced replies.
    for n,src in enumerate(['echo','echo2','echo3']):
        g=line(src,.36 if n==2 else 0,far=1)
        stamp(chorus,20.205+.054*n,g,gain(-27.6-1.75*n),[-.53,.49,.09][n])
    dry=close+field+chorus
    tails=reflections(close,.71,8,.013,.52)*.023+reflections(field,1.39,3,.037,1.27)*.137
    tails+=reflections(chorus,2.04,6,.022,1.91)*.31
    return dry+tails

def charge(key):
    x=blank(5)
    orders={'guan':(0,2.823,.237),'zhang':(3.015,5.705,.135),
            'duo':(5.76,8.95,.00),'free':(9.058,11.38,.318)}
    l,r,at=orders[key]
    stamp(x,at,line('command2',l,r),gain(-16.15),-.153)
    lines={'guan':[('lord',0,None,3.13,.22)],
           'zhang':[('zhang',1.025,None,3.02,.22)],
           'duo':[('tiger',1.711,None,3.07,.31),('move',0,.526,3.28,-.27)],
           'free':[('shot',0,None,3.055,.18)]}
    for src,l,r,at,pan in lines[key]:
        stamp(x,at,line(src,l,r),gain(-16.45 if key!='duo' else -19),pan)
    return ramp(x+.145*reflections(x,1.19,92,.035,1.32),.009,.103)

def symphony():
    y=blank()
    def cue(source,edl):
        b=read('imperial')
        t0=edl[0][0]
        x=b[ix(source):ix(source)+ix(edl[-1][0]-t0)].copy()
        x=eq(butter(x,30,0),116,-1.75)
        g=gain(curve(np.arange(len(x))/SR+t0,edl))
        stamp(y,t0,ramp(x*g[:,None],.017,.06))

    # 100 BPM. Hold the first breath of woodwind right through the silence
    # before the original downbeat at 38.4. The record supplies the mallet.
    cue(33.90,[(0,-25),(.21,-1.3),(1.67,-1.44),(2.34,1.11),(3.55,2.11),
               (4.48,-2.4),(4.62,-2.37),(5.11,-5.12),(6.63,-5.56),(7.94,-5.75),
               (8.47,-1.81),(9.47,-1.57),(10.43,-1.42),(11.12,-4.91),(12.83,-3.89),
               (13.5,-3.1),(14.18,-4.01),(15.13,-5.92),(15.441,-7.81),(15.94,-17.14),
               (16.35,-33.)])
    # Bowed strings finish the thought on the arrival of the title. Blend
    # only the onset of the final cymbal, then leave a quiet plucked answer.
    cue(122.119,[(16.219,-33),(16.454,-10),(16.5,-3.2),(17.61,-2.06),(18.32,-3.96),
                 (18.74,-14.36),(18.97,-34)])
    cue(184.478,[(16.178,-40),(16.427,-16),(16.498,-7),(16.93,-13.4),
                 (17.69,-21),(18.29,-23),(18.732,-8),(19.11,-4.35),
                 (20.6,-5.72),(21.78,-29)])
    # The more urgent reprise enters from the right-hand side of the battlefield.
    cue(145.80,[(21.15,-35),(21.603,-23),(21.752,-4.82),(22.21,-8.79),(24.43,-8.88),
                (24.86,-13.35),(26.71,-12.11),(27.815,-7.43),(28.34,-8.49),(30.47,-7.19),
                (31.84,-4.03),(32.485,-3.78),(32.737,-29)])
    cue(.01,[(32.75,-27),(32.89,2.3),(33.91,1.01),(34.33,-.2),(35.78,3.65),
             (36.44,2.17),(38.89,2.6),(39.58,-5.51),(39.75,-35)])
    cue(86.37,[(39.75,-7),(39.83,-5.31),(40.21,-8.08),(42.41,-7.98),(42.84,-5.21),(43.25,-25)])
    return y

def orchestra_fx(seed):
    # Everything has an observable source: grain, shutters, skins, cloth,
    # the crowd, hooves in the pass, brush hair and the title's bronze.
    rng=np.random.default_rng(seed)
    hit=blank();fx=blank();crowd=blank()
    def air(at,life,start,mid,high,level,pan=0,shape=1):
        t=clock(life)
        noise=butter(rng.standard_normal(len(t)),mid,high)
        u=t/life
        shape=np.minimum(u/start,(1-u)/(1-start)).clip(0,1)**shape
        stamp(fx,at,noise/rms(noise)*shape,gain(level),pan)
    def skin(at,f,vol,life=1.56,pan=0,wood=False):
        t=clock(life)
        drift=1-np.exp(-t*(38 if not wood else 96))
        phase=pi2*t*f+(.67 if wood else 4.71)*drift
        body=sum(g*np.sin(m*phase)*np.exp(-t*d/life) for m,g,d in
                 [(1,1,5.71),(1.52,.47,7.24),(2.036,.17,11),(2.29,.24,13.2),(3.786,.147,21),(5.23,.088,37)])
        noise=butter(rng.standard_normal(len(t)),147,2780 if not wood else 7100)
        body+=noise/rms(noise)*np.exp(-t*(90 if wood else 43))*(.46 if wood else .33)
        if not wood:
            bass=butter(rng.standard_normal(len(t)),36,82,3)
            body+=bass/rms(bass)*np.exp(-t*3.7/life)*.243
        stamp(fx if wood else hit,at,ramp(body,.0008 if wood else .005,.028),gain(vol),pan)
    def bronze(at,f,vol,pan):
        t=clock(3.46)
        sig=sum(np.sin(pi2*t*(n*f)+l*np.sin(7.28*t))*h*np.exp(-t*d)
                for n,h,d,l in [(1,1,1.93,.76),(1.506,.54,1.75,.4),(2.403,.396,2.11,.78),
                               (3.91,.21,2.46,.8),(5.22,.145,2.86,1.38),(7.82,.106,3.29,1.2),(11.4,.071,4.52,1.46)])
        stamp(hit,at,ramp(sig,.021,.188),gain(vol),pan)
    def swell(at,length,vol):
        t=clock(length)
        for p in [-.6,.6]:
            x=butter(rng.normal(size=len(t)),60,610)
            x=x/rms(x)+.43*np.sin(pi2*(102*t+51*t*t))
            stamp(fx,at-length,ramp((t/length)**3*x,.05,.018),gain(vol),p)
    def roll(at,level):
        skin(at,62,level,1.83)
        skin(at+.018,96,level-5.3,1.01,-.62)
        skin(at+.038,131,level-7.3,.67,.63)
        skin(at+.052,37,level-3.91,2.13)
        air(at-.005,.562,.017,653,4922,level-18.12,.11,3)
    # The field, the circling crows, and a close wing crossing the lens.
    air(-.31,3.04,.43,90,932,-34.1,-.48)
    air(-.57,2.738,.64,412,2992,-41.2,.69)
    air(1.424,.573,.661,157,2680,-31.9,-.53,2)
    air(1.705,.543,.544,69,1440,-26.4,.36,2)
    air(2.01,1.29,.31,194,2130,-41.6,-.23)
    for at,f,level in [(3.125,625,-16.58),(3.299,842,-22),(3.385,765,-27.43)]:
        skin(at,f,level,.104,.03,True)
        skin(at+.003,f*3.91,level-7,.078,.053,True)
    # No one hears rain. A far, low rumble comes from the hills, and cuts
    # short just before the first real attack in the musical performance.
    for side in [-.84,.3]:
        t=clock(3.67)
        bed=butter(rng.standard_normal(len(t)),33,131,4)
        stamp(fx,.526,bed/rms(bed)*np.sin(np.pi*t/3.67)**1.7,gain(-33.87),side)
    air(3.755,.72,.44,68,758,-28.4,.59)
    swell(4.5,.49,-28.6)
    skin(4.501,55,-14.26,1.54)

    air(4.85,1.6,.52,49,690,-31.5,-.28)
    # The answering roar travels from the horizon down to the road.
    def wall(at,life,loudness):
        n=32
        for i in range(n):
            name=rng.choice(['roar','rioter','echo','echo2','echo3'])
            x=read('booth/'+name)
            a=round(len(x)*rng.uniform(.09,.42))
            y=x[a:a+ix(rng.uniform(.41,.97))]
            y=signal.resample(y,round(len(y)*rng.uniform(.79,1.42)))
            y=ramp(butter(y,238,2809),.12,.226)
            stamp(crowd,at+life*rng.random(),y/rms(y),gain(loudness-16.82),rng.uniform(-.92,.92))
    wall(6.45,1.55,-30.2)
    swell(6.723,.356,-26.8)
    for at,f,pan in [(6.466,150,-.77),(6.609,290,-.11),(6.73,180,.61)]:
        air(at,.48,.46,f,3675,-30.2,pan,2)
    skin(6.75,91,-15.4,1.24,-.27)
    # A wooden pillar passes followed by the roller striking its stop.
    air(8.409,.58,.57,93,2317,-26.715,.358,2)
    air(8.976,.59,.47,1813,6014,-34.7,-.434)
    for t,f,l in [(9.54,177,-15.4),(9.646,218,-22)]:
        skin(t,f,l,.213,-.43,True)
    # The three portraits answer in unlike materials: leather, bronze, skin.
    air(10.968,1.48,.5,194,1120,-32.9,-.47)
    for i in range(5):
        at=10.984+i*.344
        skin(at,112+i*6,-23.91,.26,.32-.174*i,True)
        air(at+.04,.21,.41,292,1850,-37,.35-.18*i)
    for i,a in enumerate([12.72,13.17,13.62]):
        air(a-.16,.36,.42,260,4200,-28.84,.62*(i-1))
        skin(a,[98,78,65][i],[-15.4,-14.9,-13.9][i],1,.45*(i-1))
    bronze(13.18,220,-29,.18)
    air(13.365,2.86,.65,157,956,-28.6,.44)
    def hooves(start,periods,level):
        at=start
        for i,delta in enumerate(periods):
            pan=-.73+1.43*i/(len(periods)-1)
            for delay,f,l in [(0,122,0),(.158,168,-5.2),(.388,156,-2.4),(.592,244,-8.3)]:
                skin(at+delay*delta+rng.uniform(-.005,.005),f*rng.uniform(.94,1.06),
                     level+l+2*np.sin(i*.8),.177,pan,True)
            air(at,.252,.27,741,5400,level-18,pan)
            at+=delta
    hooves(13.47,[.52,.467,.465,.432,.34,.315],-18.29)
    for i in range(4):
        a=15.695+i*.195
        air(a,.214,.42,890,5720,-32.7+i*.71,(i-1.5)*.37,.72)
    swell(16.491,.266,-25.5)
    roll(16.5,-12.6)
    bronze(16.505,110,-22.9,.03)
    air(16.514,.91,.083,960,6230,-34.3,-.25)
    air(17.469,1.37,.56,90,1637,-35.47,.64)
    air(19.236,2.26,.69,71,664,-34.9,-.78)
    wall(21.501,3.51,-28.4)
    skin(21.75,69,-12.35)
    for i in range(5):
        a=22.05+i*.643
        bronze(a,585*(1+i*.07),-24.9-i*.7,.35)
        skin(a,162,-22.6-i*.6,.258,.37,True)
    # The camera runs the opposite way along the road to the three horses.
    stamp(crowd,24.348,line('children',0,None,True),gain(-29.2),.74)
    for i in range(5):
        at=25.124+i*.282
        pan=.63-.307*i
        skin(at,187+12*i,-26.5+3.2*np.sin(pi2*i/8),.135,pan,True)
        skin(at+.035,123,-29.3,.134,pan,True)
    for n in range(21):
        a=24.81+n*.149+rng.uniform(-.065,.065)
        air(a,.17,.193,300,2660,-33.1,-.71+n*.072,2.1)
    hooves(27.297,[.385,.392,.43,.46,.53,.63,.58,.41,.35,.34,.355],-18.9)
    skin(30.85,84,-16.1)
    air(32.816,2.79,.517,182,1881,-38.12,.32)
    air(35.001,4.71,.21,125,661,-36.8,-.31)
    skin(39.806,82,-11.375)
    bronze(39.832,196,-24.79,-.286)
    wall(40.387,1.949,-32.2)
    hit=hit+.241*reflections(hit,2.55,183,.023,1.47)
    fx+=.119*reflections(fx,1.02,37)
    fx+=crowd*.81+reflections(crowd,1.705,31,.016,2.05)*.65
    return hit,fx


def print_mix(folder):
    folder.mkdir(exist_ok=True,parents=True)
    def out(name,data):
        sf.write(folder/(name+'.wav'),data,SR,subtype='PCM_24')
    music=symphony()
    dialogue=principal()
    strikes,stage=orchestra_fx(184)
    gate=np.ones(N)
    for a,b in [(0,ENTRY),(ENTRY,SCORE_END),(SCORE_END,TAUNT_END)]:
        gate[ix(a):ix(b)]=ramp(np.ones(ix(b-a)),.02,.077)
    # Long dynamic arcs, separate from speech ducking: desolation, assembly,
    # the rider's choice, the title and its release into a quiet tent.
    sec=np.arange(N)/SR
    swell=gain(curve(sec,[(0,-3.9),(1.93,-3.4),(3.51,-2.25),(4.06,-3.4),(4.5,.15),
                      (5.3,-.35),(7.78,.04),(8.41,.48),(8.93,-.75),(9.65,-.56),(10.44,-1.87),
                      (11.04,-2.45),(11.31,-1.28),(12.26,-1.16),(13.25,-.23),(13.55,.04),
                      (15.64,.06),(15.98,-1.42),(16.16,-3.9),(16.472,1.16),(17.73,.98),
                      (18.36,-1.5),(18.85,-2.0),(20.06,-2.1),(21.614,.05),(22.41,-.73),
                      (24.16,-.54),(26.04,-2.17),(27.36,-1.25),(29.92,-.68),(30.84,-.19),
                      (32.05,.12),(32.74,-1.52),(32.82,-1.77),(34.68,-1.8),(36.5,-2.73),
                      (39.75,-1.12),(41.4,.08),(43.25,.28)]))[:,None]
    # A narrow, smoothly moving dialogue pocket; strings and tails stay up.
    music_gap=music-eq(music,2050,-3.5,.74)
    for key in ['guan','zhang','duo','free']:
        words=dialogue.copy()
        cut=slice(ix(ORDERS),ix(ENTRY))
        words[cut]+=charge(key)
        control=np.clip(np.sqrt(np.maximum(0,ndimage.uniform_filter1d((words.mean(axis=1))**2,
                       ix(.11),origin=-ix(.039))))*11,0,1)
        envelope=ndimage.uniform_filter1d(ndimage.maximum_filter1d(control,ix(.132)),ix(.136))[:,None]
        score=(music-music_gap*envelope)*(1-.131*envelope)
        full=limiter((score+strikes*.86+stage*.94+words)*gate[:,None]*swell)
        if key=='guan':
            out('voices',limiter(words*swell))
            out('orchestra',limiter(music))
            out('music',limiter(((music+.86*strikes)*swell)[:ix(ENTRY)]))
            out('floor',stage)
            out('chapter',full)
            parts=[full]
            for a,b in [(0,2.1),(2.1,4.24),(4.49,4.95),(4.95,6.75),(6.75,8.46),(8.46,11.09),
                        (11.09,13.47),(13.47,16.1),(16.14,16.48),(16.5,18.75),(18.75,21.75),
                        (21.75,24.75),(24.75,27.75),(27.75,30.75),(30.75,32.75),(32.75,39.75),(39.75,43.25)]:
                j=slice(ix(a),ix(b))
                print('%5.2f   '%a+' '.join('%5.1f'%(20*np.log10(rms(data[j]))) for data in
                                      [score,strikes,stage,words,full]))
        else:
            out(key,full[cut])
            parts.append(full[cut])
    out('album',np.concatenate(parts))

def field_edit(target):
    # Two consecutive eight-beat calls per phrase, plus 160 ms handles
    # on each end for real-time crossfades. Keep the desk mono in combat.
    music=read('imperial')
    def passage(start,beats):
        return ramp(music[ix(start-.16):ix(start+.60*beats+.16)].mean(axis=1),.017,.042)
    a=passage(156,32)
    b=passage(134.4,16)
    sf.write(target/'field.wav',np.concatenate([a*.75,b*1.19]),SR,subtype='PCM_24')

MUSIC_SHA='4a8bf29f72af49ad3e031f2c4f6c4bc05af2b2fadc2013dccb4dbaa4e800bc54'
CREDIT='Music: Imperial China Cinematic by Shane Ivers - https://www.silvermansound.com | https://www.silvermansound.com/free-music/imperial-china-cinematic | CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ | Excerpted, re-sequenced and mixed with original sound design and dialogue.'

def ffmpeg(*options):
    subprocess.run([args.ffmpeg,'-nostdin','-v','error','-y',*options],check=True)

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source',type=Path,default=root)
    parser.add_argument('--music',required=True,type=Path,help='Original imperial-china-cinematic.mp3')
    parser.add_argument('--target',type=Path,required=True,help='Temporary folder for the edit and stems')
    parser.add_argument('--ffmpeg',default='ffmpeg')
    parser.add_argument('--release',type=Path,help='Optional game AAC file to export')
    args=parser.parse_args()
    root=args.source
    if hashlib.sha256(args.music.read_bytes()).hexdigest()!=MUSIC_SHA:
        parser.error('Music source changed. Recheck the license and edit points before rendering.')
    with tempfile.TemporaryDirectory() as tmp:
        record=Path(tmp)/'master.wav'
        ffmpeg('-i',args.music,'-ar',str(SR),'-c:a','pcm_s24le',record)
        print_mix(args.target)
        field_edit(args.target)
    if args.release:
        ffmpeg('-i',args.target/'album.wav','-ar','32000','-ac','2','-c:a','aac','-b:a','78k',
               '-metadata','title=斗武三国 · 听雷','-metadata','comment='+CREDIT,
               '-movflags','+faststart',args.release)
        ffmpeg('-i',args.target/'field.wav','-ar','24000','-ac','1','-c:a','aac','-b:a','38k',
               '-metadata','title=斗武三国 · 涿郡行阵','-metadata','comment='+CREDIT,
               '-movflags','+faststart',args.release.with_name('zhuo-field.m4a'))
