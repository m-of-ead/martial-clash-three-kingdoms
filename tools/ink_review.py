"""Package actual mobile canvases and their recorded game sound for review.

Run tests/record-chapter.cjs once for each party under one working directory.
python3 tools/ink_review.py /path/to/takes /path/to/review --ffmpeg ffmpeg
"""
import argparse
import json
from pathlib import Path
import shutil
import subprocess

credit = ('Music: Imperial China Cinematic by Shane Ivers - https://www.silvermansound.com | '
          'https://www.silvermansound.com/free-music/imperial-china-cinematic | '
          'CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ | '
          'Excerpted, re-sequenced and mixed with original sound design and dialogue. | Steps: HaelDB. Fabric: Iochi Glaucus. Ground and grass: D4XX and StephenSaldanha, selected by congusbongus. CC0 source clips, collection CC BY 4.0. Edited and mixed. https://opengameart.org/content/horse-gallop-on-different-surfaces | Thunder / Lightning Ambience - Field Recording by Gregor Quendel, CC BY 4.0. Cut, filtered and mixed. https://opengameart.org/content/thunder-lightning-ambience-field-recording')


def convert(*args):
    subprocess.run([config.ffmpeg, '-nostdin', '-v', 'error', '-y', *args], check=True)


def measure(movie, length=None):
    flags = ['-t', str(length)] if length else []
    data = subprocess.run([config.ffmpeg, '-nostdin', '-hide_banner', *flags, '-i', movie,
                           '-af', 'ebur128=peak=true', '-vn', '-f', 'null', '-'],
                          capture_output=True, check=True)
    return data.stderr.decode().split('Summary:')[-1].split('[out#')[0].strip()


def mp4(name, quality):
    return ['-c:v', 'libx264', '-crf', str(quality), '-preset', 'fast', '-pix_fmt', 'yuv420p',
            '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
            '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart',
            '-metadata', 'comment='+credit, out/name]


def montage(files, name, cols, w, h):
    inputs = []
    filters = []
    layout = []
    for i, source in enumerate(files):
        inputs.extend(['-i', source.with_suffix('.jpg')])
        filters.append(f'[{i}:v]scale={w}:{h}:flags=lanczos,setsar=1[v{i}]')
        layout.append(f'{(i % cols)*(w+2)}_{(i//cols)*(h+2)}')
    pads = ''.join(f'[v{i}]' for i in range(len(files)))
    filters.append(pads + f'xstack=inputs={len(files)}:layout='+'|'.join(layout)+':fill=black[v]')
    convert(*inputs, '-filter_complex', ';'.join(filters), '-map', '[v]', '-frames:v', '1',
            '-q:v', '2', out/name)


def build():
    take = config.takes
    players = ('guan', 'zhang', 'duo')
    sha = json.loads(Path('dist/inventory.json').read_text())['sha256']
    records = {}
    for role in players:
        source = take/role/(role+'-play.json')
        data = json.loads(source.read_text())
        if data['zip'] != sha or data['errors'] or data['audioTracks'] != 1:
            raise ValueError('Check archive, audio or playback errors in '+str(source))
        records[role] = data
        shutil.copyfile(source, out/source.name)
    single = take/'guan'
    report = records['guan']
    if report['state'] != 'won':
        raise ValueError('Incomplete first chapter')
    for name in ('chapter-result', 'chapter-report', 'title', 'B05', 'pick-2x'):
        shutil.copyfile(single/(name+'.jpg'), out/(name+'.jpg'))
    movie = single/'guan.webm'
    # Keep the MediaRecorder timestamps, including the first buffer of silence.
    audio = 'aresample=async=1:first_pts=0'
    convert('-i', movie, '-t', '35', '-vf', 'fps=30,scale=1440:720:flags=lanczos,setsar=1',
            '-af', audio, *mp4('opening.mp4', 18))
    for role in players[1:]:
        convert('-i', take/role/(role+'.webm'), '-ss', '26.35', '-t', '8.5',
                '-vf', 'fps=30,scale=1120:560:flags=lanczos,setsar=1',
                '-af', audio, *mp4(role+'-entry.mp4', 19))
    # The game canvas excludes HTML menus. Bookend the continuous run with
    # the actual pick and report screenshots, keeping the in-game fanfare.
    report_time = report['atReport']
    still = 'fps=30,scale=1120:518:flags=lanczos,pad=1120:560:0:20,setsar=1,format=yuv420p'
    graph = (f'[1:v]{still}[pick];'
             f'[0:v]fps=30,tpad=stop_mode=clone:stop_duration=0.5,trim=duration={report_time},'
             'setpts=PTS-STARTPTS,scale=1120:560:flags=lanczos,setsar=1,format=yuv420p[game];'
             f'[2:v]{still}[result];'
             '[pick][game][result]concat=n=3:v=1:a=0[v];'
             f'[0:a]{audio},adelay=1500:all=1,apad=pad_dur=3[a]')
    convert('-i', movie, '-loop', '1', '-t', '1.5', '-i', single/'pick-2x.jpg',
            '-loop', '1', '-t', '3', '-i', single/'chapter-result-2x.jpg',
            '-filter_complex', graph, '-map', '[v]', '-map', '[a]', '-shortest', *mp4('chapter.mp4', 22))
    def board(shots, name, cols=3, w=480):
        montage([single/id for id in shots.split()], name+'.jpg', cols, w, w//2)
    board('sky rice drum prophet crowd muster witness names rides title C01 order-point', 'opening')
    board('order order-lift order-point C03 C04 handoff', 'orders', 2, 640)
    board('zone-0-fight zone-1-fight zone-2-fight zone-3-fight zone-4-fight zone-5-fight', 'zones', 2, 660)
    board('deng-mounted cheng-mounted B05 hidden-1 hidden-2 hidden-3 E01 E02', 'duel', 2, 560)
    montage([take/p/frame for p in players
             for frame in ('C04','handoff')], 'riders.jpg', 2, 560, 280)
    montage([single/f'phone-zone-{i}' for i in range(6)]+[single/'phone-E01',single/'phone-E02',
             single/'pick',single/'chapter-result'], 'mobile-zones.jpg', 2, 633, 292)
    convert('-i', out/'chapter.mp4', '-vf',
            f'fps=36/{report_time+4.5},scale=360:180:flags=lanczos,tile=4x9',
            '-frames:v', '1', '-q:v', '2', out/'screening.jpg')
    levels = {name: measure(out/name) for name in ('opening.mp4', 'chapter.mp4', 'zhang-entry.mp4', 'duo-entry.mp4')}
    levels['first 18.75 seconds'] = measure(out/'opening.mp4', 18.75)
    if config.master:
        # A lighter film for phone review. Preserve the entire AAC stream
        # and the credits from the master, including the two ends of the cue.
        convert('-i', config.master, '-vf', 'scale=1024:512:flags=lanczos,setsar=1',
                '-c:v', 'libx264', '-preset', 'slow', '-crf', '21',
                '-maxrate', '2600k', '-bufsize', '4M', '-g', '60',
                '-c:a', 'copy', '-map_metadata', '0', '-movflags', '+faststart', out/'phone.mp4')
        levels['overture.mp4'] = measure(config.master)
        levels['phone.mp4'] = measure(out/'phone.mp4')
    (out/'levels.json').write_text(json.dumps(levels, indent=2)+'\n')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('takes', type=Path)
    parser.add_argument('out', type=Path)
    parser.add_argument('--ffmpeg', default='ffmpeg')
    parser.add_argument('--master', type=Path, help='Also make a smaller edition of the HD film for phones')
    config = parser.parse_args()
    out = config.out
    out.mkdir(exist_ok=True,parents=True)
    build()
