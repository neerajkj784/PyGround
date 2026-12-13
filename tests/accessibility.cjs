const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict');
(async()=>{
const b=await chromium.launch({channel:process.env.CHANNEL||'chrome',headless:true});
const errors=[],results={},base='http://127.0.0.1:8777/';
try{
const p=await b.newPage();p.setDefaultTimeout(10000);await p.addInitScript({path:require.resolve('axe-core/axe.min.js')});
await p.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
p.on('pageerror',e=>errors.push(e.message));
p.on('console',m=>{if(m.type()==='error'&&/policy|blocked/i.test(m.text()))errors.push(m.text().slice(0,145))})
const pages=['#home','#path','#day/1','#day/64','#topics','#topic/1','#practice/4501','#theory/1','#video/1','#reviews','#assessment','#assessment/day7','#lab/1/debug','#labs','#labs/65','#labs/digits','#labs/model','#projects','#project','#backup','account.html','reset-password.html'];
for(const width of [1366,360]){
 await p.setViewportSize({width,height:830});
 for(let path of pages){
 await p.goto(base+path);
 await p.locator('main h1,main h2,main textarea').first().waitFor({state:'attached',timeout:4000}).catch(()=>errors.push('missing heading '+path));

 const row=await p.evaluate(async()=>{
 const {violations,incomplete}=await axe.run({iframes:false,runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']},resultTypes:['violations','incomplete']});
 return {overflow:document.documentElement.scrollWidth>innerWidth+1,incomplete:incomplete.map(t=>[t.id,t.nodes.length,t.nodes[0]?.failureSummary?.slice(0,120)]),violations:violations.map(v=>[v.id,v.nodes.length,v.nodes.map(n=>[n.target.join(' '),n.failureSummary?.slice(0,195)])])}
 });
 results[width+path]=row;
 if(path==='#home') console.log(width,await p.evaluate(()=>[Math.round(performance.now()),performance.getEntriesByType('resource').filter(r=>r.name.startsWith(location.origin)).reduce((s,r)=>s+r.decodedBodySize,0)]));
 if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify({results,errors},null,2));
 }
}
console.log('Layouts checked',Object.keys(results).length);
assert.deepEqual(errors,[]);
for(const [path,report] of Object.entries(results)){
    assert.equal(report.overflow,false,path);
    assert.deepEqual(report.violations,[],path+' '+JSON.stringify(report.violations).slice(0,500));
}
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
