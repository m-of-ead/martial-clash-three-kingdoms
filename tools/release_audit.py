"""Inventory source art, validate the runtime and export a review candidate without history."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import zipfile

BASE = '2fa75eaf7b845d80364f46c6e0afb811c13091be'
LEDGER = Path('docs/asset-ledger.json')
ROOT_FILES = {'.gitignore','AGENTS.md','README.md','DEVELOPMENT-OBJECTIVE.md','LICENSE','ASSETS.txt','CONTRIBUTING.md',
              'CODE_OF_CONDUCT.md','GOVERNANCE.md','index.html','sw.js','manifest.webmanifest'}
SOURCE_ROOTS = {'art','assets','docs','src','tests','tools'}

def sha(data):
    return hashlib.sha256(data).hexdigest()

def inventory():
    paths = set(Path('art').glob('*.webp')) | set(Path('art').glob('*.json'))
    paths.update(Path('art/prologue').glob('*.webp'))
    paths.update(Path('art/sound/booth').glob('*.flac'))
    paths.add(Path('art/sound/performance.json'))
    paths.add(Path('art/sound/foley.flac'))
    paths.update(f for f in Path('assets').iterdir() if f.suffix in ('.png','.webp','.m4a'))
    paths.add(Path('src/audio.js'))
    return {p.as_posix(): sha(p.read_bytes()) for p in sorted(paths)}

def recipe(path):
    if Path(path).stem in ('zhuo-command','zhuo-river','scene-zhuo','ground-zhuo'):
        return 'tools/zhuo_art.py / art/prompts.json#zhuo_scroll'
    name = Path(path).stem
    if name in ('overture','barren','empty','drum','summons','torrent','gate','pledge',
                'pass','cels','gilt','nightfall','flight') and (path.startswith('art/prologue/') or name=='overture'):
        return 'docs/narrative/prologue/storyboard.md / tools/prologue-plates.cjs'
    if path.startswith('art/prologue/'):
        return 'docs/narrative/prologue/storyboard.md / tools/prologue_art.py'
    if name in ('foley','zhuo-foley'):
        return 'HaelDB, Iochi Glaucus, D4XX and StephenSaldanha / CC0 / collection by congusbongus and storm by Gregor Quendel CC BY 4.0 / art/sound/README.md / tools/zhuo_foley.py'
    if name in ('ch01-voice','zhuo-field'):
        return 'Shane Ivers / CC BY 4.0 / art/sound/README.md / tools/ink_score.py'
    if path.startswith('art/sound/'):
        return 'Qwen3-TTS VoiceDesign / art/sound/performance.json / art/sound/README.md'
    if name.startswith('ch01-') or name in ('overture','chapter-cast','camp-ground'):
        return 'docs/narrative/chapter-01-production.md / tools/chapter_art.py / tools/chapter_voice.py'
    if name.endswith('-march') or path.startswith('assets/') and name in ('guard','archer','elite','levy','retainer','en'):
        return 'tools/infantry_art.py / art/prompts.json#infantry_march'
    if name.startswith('departure-'):
        return 'tools/escort_art.py / art/prompts.json'
    if name.startswith('annal-battles') or name in ('kin','gate-officers'):
        return 'tools/annal_art.py / art/prompts.json'
    if name.endswith('-downstroke') or name == 'village-escort':
        return 'art/prompts.json#mounted_and_village'
    if name == 'strokes':
        return 'tools/stroke_marks.py + tools/stroke_art.py'
    if name == 'field-ready':
        return 'Earlier armed foot atlas registration'
    if name == 'village-props':
        return 'tools/village_cavalry_art.py + tools/escort_art.py'
    if name == 'hero-cuts':
        return 'tools/hero_saddle_art.py'
    if name == 'audio':
        return 'src/audio.js / mix clock, contact synthesis and field edit / art/sound/README.md'
    if path.startswith('assets/'):
        return 'tools/art.py / project master pipeline'
    return 'art/prompts.json / project source record'

def record():
    # Retain classification across shallow checkouts using the recorded baseline.
    old = json.loads(LEDGER.read_text())['files'] if LEDGER.exists() else {}
    tree = subprocess.run(['git','ls-tree','-r',BASE],capture_output=True,text=True)
    entries = {}
    for line in tree.stdout.splitlines():
        meta,path = line.split('\t',1)
        entries[path] = meta.split()[2]
    items = {}
    for name,digest in inventory().items():
        blob = Path(name).read_bytes()
        git_hash = hashlib.sha1(('blob %d\0'%len(blob)).encode()+blob).hexdigest()
        prior = entries.get(name) or old.get(name,{}).get('priorBlob')
        state = 'prior' if git_hash == prior else 'revised' if prior else 'new'
        items[name] = {'sha256':digest,'priorBlob':prior,'scope':state,'recipe':recipe(name)}
    data = {'base':BASE,'maintainer':'JILING','evidence':'art/prompts.json, docs/dependencies.md and ASSETS.txt',
            'scope':{'prior':'Unchanged bytes from the cited revision. Prior notices apply within their scope.',
                     'revised':'Modified project asset. Review new inputs and derivative rights.',
                     'new':'New input or output. Release permission pending.'},
            'review':'Project production records. Individual contributor grants and external clearance require manual confirmation.',
            'files':items}
    LEDGER.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')

def verify():
    files = json.loads(LEDGER.read_text())['files']
    assert inventory()=={k:v['sha256'] for k,v in files.items()},'asset inventory drift'
    package = Path('dist/3K-Warriors.zip')
    inv = json.loads(Path('dist/inventory.json').read_text())
    for score in ['assets/ch01-voice.m4a','assets/zhuo-field.m4a']:
        assert score in inv['files'] and score in files,score
        for text in ('Shane Ivers','Imperial China Cinematic','https://creativecommons.org/licenses/by/4.0/'):
            assert text.encode() in Path(score).read_bytes() and text in Path('ASSETS.txt').read_text(),text
    for score in ['assets/ch01-voice.m4a','assets/zhuo-foley.m4a']:
        assert score in inv['files'] and score in files,score
        for text in ('HaelDB','Iochi Glaucus','D4XX','StephenSaldanha','congusbongus','Gregor Quendel','CC BY 4.0'):
            assert text.encode() in Path(score).read_bytes() and text in Path('ASSETS.txt').read_text(),text
    assert sha(package.read_bytes()) == inv['sha256'],'runtime digest'
    with zipfile.ZipFile(package) as z:
        names=z.namelist()
        assert sorted(names)==sorted(inv['files']),'runtime manifest drift'
        for name in names:
            p=Path(name)
            root=name in {'index.html','manifest.webmanifest','sw.js','ASSETS.txt','LICENSE.txt'}
            script=p.parent==Path('src') and p.suffix in ('.js','.css')
            art=p.parent==Path('assets') and name in files
            assert root or script or art,name
            digest=sha(z.read(name))
            assert digest==inv['files'][name]['sha256'],name
            if name in files:
                assert digest==files[name]['sha256'],name
    print(f'{len(files)} source and runtime assets · {len(names)} packaged files · {inv["sha256"]}')

def export(dest):
    # Only the current worktree snapshot. Ignore local studies, authoring caches and archives.
    allowed={'.js','.cjs','.css','.html','.webmanifest','.py','.md','.txt','.json','.webp','.png','.jpg','.gif','.webm','.mp4','.m4a','.flac','.sh','.m','.swift'}
    candidate = subprocess.check_output(['git','ls-files','-c','-o','--exclude-standard','-z']).decode().split('\0')
    with zipfile.ZipFile(dest,'x',zipfile.ZIP_DEFLATED) as z:
        for name in sorted(set(candidate)):
            p=Path(name)
            if not p.is_file() or p.is_symlink() or p.resolve()!=Path.cwd()/p:continue
            if name not in ROOT_FILES:
                historical=p.parts[:2]==('references','historical-reference') and p.suffix in {'.md','.json','.html','.svg'}
                if not historical and (p.parts[0] not in SOURCE_ROOTS or p.suffix not in allowed):continue
                if any(i.startswith('.') or i in ('private','research','brief','node_modules') for i in p.parts):continue
            z.write(p,name)

if __name__ == '__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--check',action='store_true')
    parser.add_argument('--export',type=Path)
    args=parser.parse_args()
    if not args.check and not args.export:record()
    verify()
    if args.export:export(args.export)
