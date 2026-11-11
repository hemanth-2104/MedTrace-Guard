import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createEvidenceRun,median} from '../scripts/evidence-run.mjs';
test('repeated evaluations keep earlier evidence intact',async()=>{
 const root=await mkdtemp(join(tmpdir(),'medtrace-evidence-test-'));
 try{const first=await createEvidenceRun('acceptance',root);await writeFile(join(first,'result.json'),'original');
 const second=await createEvidenceRun('acceptance',root);assert.notEqual(first,second);
 await writeFile(join(second,'result.json'),'new');assert.equal(await readFile(join(first,'result.json'),'utf8'),'original');
 await assert.rejects(createEvidenceRun('../escape',root),/Invalid/);
 }finally{await rm(root,{recursive:true,force:true});}
});
test('median averages middle values for even trial counts without changing samples',()=>{
 const samples=[10,2,8,4];assert.equal(median(samples),6);assert.deepEqual(samples,[10,2,8,4]);
 assert.equal(median([9,1,5]),5);assert.equal(median([7]),7);
 assert.throws(()=>median([]));assert.throws(()=>median([NaN]));
});
