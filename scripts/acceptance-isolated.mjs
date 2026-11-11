// Runs real EVM transactions on a disposable in-process chain. No open ports,
// wallet keys, or saved demo chain are needed; this does not test HTTP transport.
import ganache from 'ganache';
import {BrowserProvider,ContractFactory,sha256} from 'ethers';
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {compile} from './compile.mjs';
import {PROJECT_ROOT} from './local-files.mjs';
import {runAcceptance} from './acceptance.mjs';

const artifact=compile().MedTraceGuard;
const rpc=ganache.provider({chain:{chainId:31337,hardfork:'shanghai'},wallet:{deterministic:true,totalAccounts:8},logging:{quiet:true}});
const provider=new BrowserProvider(rpc,undefined,{cacheTimeout:-1});provider.pollingInterval=10;
try {
 const signers=await Promise.all(Array.from({length:5},(_,i)=>provider.getSigner(i)));
 const accounts=await Promise.all(signers.map(s=>s.getAddress()));
 const contract=await new ContractFactory(artifact.abi,artifact.bytecode,signers[0]).deploy();
 await contract.waitForDeployment();
 for(let role=1;role<=4;role++)await(await contract.assignRole(accounts[role],role)).wait();
 const now=Number((await provider.getBlock('latest')).timestamp);
 for(let id=1;id<=3;id++){
  const bytes=await readFile(join(PROJECT_ROOT,`public/certificates/demo-${id}.json`));
  await(await contract.connect(signers[1]).registerBatch(`DEMO-${id}`,'Synthetic cold-chain medicine',now-3600,now+365*86400,100,20,80,`/certificates/demo-${id}.json`,sha256(bytes))).wait();
 }
 process.exitCode=await runAcceptance({address:await contract.getAddress(),chainId:31337,abi:artifact.abi},provider);
} finally {
 provider.destroy();
 await rpc.disconnect();
}
