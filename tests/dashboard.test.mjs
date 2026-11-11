import test from 'node:test';
import assert from 'node:assert/strict';
import {LatestRequest,positiveBatchId,readLedger} from '../shared/dashboard.mjs';
const deferred=()=>{let resolve,reject;const promise=new Promise((yes,no)=>{resolve=yes;reject=no;});return {promise,resolve,reject};};
test('a slow earlier batch cannot replace the newest selected batch',async()=>{
 const job=new LatestRequest(),old=deferred(),seen=[];
 const first=job.run(()=>old.promise,value=>seen.push(value));
 await job.run(async()=> 'batch B',value=>seen.push(value));
 old.resolve('batch A');assert.equal(await first,false);assert.deepEqual(seen,['batch B']);
});
test('switching batches cancels a pending certificate result before the next check starts',async()=>{
 const job=new LatestRequest(),check=deferred(),seen=[];
 const pending=job.run(()=>check.promise,value=>seen.push(value));job.cancel();
 check.resolve('MATCH for A');assert.equal(await pending,false);assert.deepEqual(seen,[]);
});
test('stale failures do not overwrite the current successful result',async()=>{
 const job=new LatestRequest(),old=deferred(),seen=[];
 const pending=job.run(()=>old.promise,value=>seen.push(value),error=>seen.push(error.message));
 await job.run(async()=> 'current',value=>seen.push(value));old.reject(new Error('old failure'));
 await pending;assert.deepEqual(seen,['current']);
});
test('current failures are reported and later requests still work',async()=>{
 const job=new LatestRequest(),seen=[];
 assert.equal(await job.run(async()=>{throw new Error('RPC unavailable');},()=>assert.fail(),e=>seen.push(e.message)),false);
 assert.equal(await job.run(async()=> 'recovered',value=>seen.push(value)),true);
 assert.deepEqual(seen,['RPC unavailable','recovered']);
});
test('batch IDs reject fractions, unsafe integers and absent values',()=>{
 for(const value of [null,'',0,-1,'no',1.2,Infinity,Number.MAX_SAFE_INTEGER+1])assert.equal(positiveBatchId(value),null);
 assert.equal(positiveBatchId('12'),12);
});
function fixture(count=30){return {
 batchCount:async()=>BigInt(count),getBatch:async id=>({code:`B-${id}`,drug:'Sample',remainingUnits:100n}),
 getHistory:async(id,offset,limit)=>{assert.equal(limit,20);return [{kind:0n,actor:`actor-${id}`,timestamp:1n}];},
 pending:async()=>({nonce:1n}),eligibility:async()=>[true,0n],historyCount:async()=>25n
};}
test('ledger pagination keeps batch details and history on the requested ID',async()=>{
 const snapshot=await readLedger(fixture(),{id:25,offset:24,historyOffset:20});
 assert.deepEqual(snapshot.rows.map(row=>row.id),[25,26,27,28,29,30]);
 assert.equal(snapshot.batch.code,'B-25');assert.equal(snapshot.history[0].actor,'actor-25');
 assert.equal(snapshot.history[0].entryId,20);assert.equal(snapshot.historyTotal,25);
});
test('empty or missing batches return no stale detail',async()=>{
 for(const count of [0,3]){const c=fixture(count);c.getHistory=()=>assert.fail('Missing detail must not be fetched');
 const snapshot=await readLedger(c,{id:100});assert.equal(snapshot.batch,null);assert.deepEqual(snapshot.history,[]);assert.equal(snapshot.pending,null);}
});
test('a partially failed ledger read rejects the entire snapshot',async()=>{
 const c=fixture(1);c.eligibility=async()=>{throw new Error('RPC unavailable');};
 await assert.rejects(readLedger(c,{id:1}),/RPC unavailable/);
});
