const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {execFileSync}=require('node:child_process');

test('every actor and frame in the offline pose tables round-trips, including optional anchors',()=>{
 const packed=execFileSync('python3',['-c',[
  'import sys,zipfile',
  'with zipfile.ZipFile("dist/3K-Warriors.zip") as z:sys.stdout.buffer.write(z.read("src/poses.js"))'
 ].join('\n')],{maxBuffer:4*1024*1024,encoding:'utf8'});
 const original=['poses','chronicle-poses','unarmed-poses'].map(p=>fs.readFileSync('src/'+p+'.js','utf8')).join('\n');
 const tables=source=>JSON.parse(vm.runInNewContext(source+'\nJSON.stringify([Poses,ChroniclePoses,UnarmedPoses])'));
 const before=tables(original),after=tables(packed);
 for(let i=0;i<before.length;i++){
  const actors=before[i].frames||before[i],encoded=after[i].frames||after[i];
  assert.deepEqual(Object.keys(encoded),Object.keys(actors));
  for(const id of Object.keys(actors))assert.deepEqual(encoded[id],actors[id],id);
 }
 assert.deepEqual(after,before);
});
