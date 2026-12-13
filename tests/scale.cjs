// Local assessment only. Bind the test client to the local launcher.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const root='http://127.0.0.1:8777/';
const stats=a=>{const s=a.slice().sort((x,y)=>x-y);return {n:a.length,p50:Math.round(s[Math.ceil(s.length*.5)-1]),p95:Math.round(s[Math.ceil(s.length*.95)-1]),max:Math.round(s.at(-1))}};
(async()=>{
const b=await chromium.launch({channel:'chrome'});
try{
const p=await b.newPage();
await p.route('**/*',r=>r.request().url().startsWith(root)?r.continue():r.abort());
p.setDefaultTimeout(12000);
await p.goto(root+'#home');
await p.locator('h1').waitFor();
const urls=await p.evaluate(()=>performance.getEntriesByType('resource').map(e=>e.name).filter(u=>u.startsWith(location.origin+'/')));
assert(!urls.some(u=>u.includes('runtime-v')||u.includes('python-worker.js')));
const catalog=urls.find(u=>u.includes('catalog-'));
assert(catalog);
console.log('startup files',urls.length,'catalog bytes',(await (await fetch(catalog)).arrayBuffer()).byteLength);
await p.evaluate(()=>{for(let id=4501;id<=8640;id++)localStorage.setItem('pyground-v1-day-'+id,JSON.stringify({code:'print(1)\n'+'#'.repeat(240),completed:true}))});
await p.reload();await p.getByText('41,400 XP',{exact:true}).waitFor();
console.log('4140 stored drafts to home ms',Math.round(await p.evaluate(()=>performance.now())));
let times=[];
for(let i=1;i<=22;i++){
 const t=performance.now();
 await p.goto(root+'#topic/'+i);
 await p.locator('#rows .problem').nth(199).waitFor({state:'attached'});
 assert.equal(await p.locator('#rows .problem').count(),200);
 times.push(performance.now()-t)
}
console.log('topic navigation ms',stats(times));
const files=[root,catalog,root+'curriculum/lessons.json',root+'src/app.js',root+'src/styles/style.css'];
for(const clients of [1,8,24]){
 const latency=[];let bytes=0;
 const t=performance.now();
 await Promise.all(Array.from({length:clients},async()=>{for(const url of files){
   const start=performance.now();const res=await fetch(url,{signal:AbortSignal.timeout(15000)});
   assert.equal(res.status,200);const n=(await res.arrayBuffer()).byteLength;assert(n>0);bytes+=n;
   latency.push(performance.now()-start)
 }}));
 console.log({clients,bytes,requestsPerSecond:Math.round(latency.length*1000/(performance.now()-t)),requestMs:stats(latency)});
}
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
