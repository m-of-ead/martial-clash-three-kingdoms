"""Validate the integrated reference set and the battle projection against its source revision."""
import json,hashlib,subprocess
from pathlib import Path
root=Path('references/historical-reference')
ref='073977a1f4a8a287029c6394368ccebf40494e5e'
paths={str(p):p.read_bytes() for p in root.rglob('*') if p.is_file()}
for path,v in paths.items():
    if not path.endswith(('.jpg','.png','.jpeg')):v.decode()
def blob(b):return hashlib.sha1(('blob %d\0'%len(b)).encode()+b).hexdigest()
source=subprocess.run(['git','ls-tree','-r',ref,'--',str(root)],capture_output=True,text=True)
match=None
if source.returncode==0:
    expected={l.split('\t')[1]:l.split()[2] for l in source.stdout.splitlines()}
    match=expected=={n:blob(b) for n,b in paths.items()}
    assert match,'Do not overwrite the research library while projecting it'
a=json.loads(paths[str(root/'world/atlas-data.json')])
c=json.loads(paths[str(root/'characters/index.json')])['records']
out=dict(revision=ref,files=len(paths),sameResearchTree=match)
for rows,name in [(c,'characters'),(a['events'],'events'),(a['places'],'places'),(a['proposed_chapters'],'candidates')]:
    ids={v['id'] for v in rows};assert len(ids)==len(rows);out[name]=len(ids)
for record in c:
    assert str(root/'characters'/(record['id'][4:]+'.md')) in paths
    for k,p in [('clothing_armor','clothing-armor'),('weapons','weapons'),('horses','horses')]:
        for code in record[k]:assert code in paths[str(root/p/'README.md')].decode(),(k,code)
for ev in a['events']:
    assert set(ev['sources'])<=set(a['sources'])
    assert set(ev['locations'])<={p['id'] for p in a['places']}
for chapter in a['proposed_chapters']:assert set(chapter['events'])<={ev['id'] for ev in a['events']}
print(json.dumps(out,indent=2))
