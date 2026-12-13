// Prepare a static distribution. Run from the repository root after copying site assets.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const dir=process.argv[2]||'_site';
const base=require('../curriculum/topics.json'),daily=require('../curriculum/lessons.json');
const all=[...daily,...base,...require('../src/extra-questions.js')(base)];
const first=new Map(),list=[];
const hash=data=>crypto.createHash('sha256').update(data).digest('hex').slice(0,16);
const write=(name,value)=>fs.writeFileSync(path.join(dir,name),value);
const read=name=>fs.readFileSync(path.join(dir,name));
// Serve the lockfile-verified science runtime from the same origin on Pages.
// Local builds opt into this separately using tools/local.py --science.
if(process.env.GITHUB_ACTIONS==='true' && dir==='_site'){
    require('node:child_process').execFileSync('python',[
        '-c','from pathlib import Path; from tools.local import science; science(Path("_site/src/workers"))'
    ],{stdio:'inherit'});
}
const topics={};
for(const q of all){
    const key=JSON.stringify([q.args,q.task.trim(),q.solution.trim()]);
    if(!first.has(key)) first.set(key,q.id);
    if(q.topic){
        const {id,topic,track,title,difficulty,number}=q;
        list.push({id,topic,track,title,difficulty,number,canonical:first.get(key)});
    }
}
if(first.size!==3858 || list.length!==4400) throw Error('Review the question count before publishing');
for(const topic of new Set(base.map(q=>q.topic))){
    const rows=base.filter(q=>q.topic===topic);
    const copy=require('../src/extra-questions.js')(rows);
    const expected=all.filter(q=>q.topic===topic && q.number>100);
    if(copy.length!==expected.length || copy.some((q,i)=>q.title!==expected[i].title || q.task!==expected[i].task))throw Error('Expansion mismatch');
    const json=JSON.stringify(rows);
    const name='bank-'+topic+'-'+hash(json)+'.json';
    write('curriculum/'+name,json);
    topics[topic]=name;
}
require('node:child_process').execFileSync(process.env.PYGROUND_PYTHON||'python',['tools/applied.py',path.join(dir,'curriculum')],{stdio:'inherit'});
const applied=JSON.parse(read('curriculum/applied.json'));
// Store repeated file paths and track labels once per topic.
const catalog=JSON.stringify({
    topics,
    tracks:Object.fromEntries(list.map(q=>[q.topic,q.track])),
    packs:Object.fromEntries(applied.map(q=>[q.topic,q.file])),
    rows:list.map(q=>[q.id,q.topic,q.title,q.difficulty,q.number,q.canonical]),
    current:applied.map(q=>[q.topic,q.title,q.difficulty,q.number])
});
if(Buffer.byteLength(catalog)>550000)throw Error('Review startup catalog size');
const manifest='catalog-'+hash(catalog)+'.json';
write('curriculum/'+manifest,catalog);
// Exercise the same lazy loader that runs in the published site.
async function verifyBanks(){
    const ctx={window:{document:{querySelector:()=>({content:manifest})},addEventListener(){},
        expandTopicQuestions:require('../src/extra-questions.js'),pygroundRunner:{warm(){}}},
        pygroundAccount:{openProgress:async()=>null},localStorage:{getItem:()=>null},location:{hash:''},
        fetch:async file=>({ok:true,json:async()=>JSON.parse(read(file))})};
    require('node:vm').runInNewContext(read('src/browser.js').toString(),ctx);
    const api=ctx.window.offlineStudio, {days}=await api.data;
    for(const topic of Object.keys(topics))await api.openTopic(Number(topic));
    const active=days.slice(0,4500).filter(q=>q.canonical===q.id);
    if(active.length!==3758||new Set(active.map(q=>q.title)).size!==active.length)throw Error('Check duplicate titles');
    if(days.length!==8640)throw Error('Missing applied topics');
    const main=active.filter(q=>!q.title.includes(' · ')).concat(days.slice(4500));
    if(main.length!==4400||new Set(main.map(q=>q.title)).size!==4400)throw Error('Check current questions');
    for(let id=1;id<=22;id++){
        const group=main.filter(q=>q.topic===id);
        if(group.length!==200||group.some(q=>!q.sample||!q.solution))throw Error('Incomplete topic '+id);
    }
    for(const [i,q] of days.slice(0,4500).entries()){
        const source=all[i];
        if(q.id!==i+1||q.solution!==source.solution||q.task!==source.task||!q.sample||q.lesson.startsWith('Try the smallest'))throw Error('Mismatch at '+q.id);
    }
}
verifyBanks().catch(error=>{console.error(error);process.exitCode=1});
let html=read('index.html').toString().replace('<head>','<head><meta name="catalog" content="'+manifest+'">');
let runner=read('src/python-runner.js').toString()
    .replace('./src/runtime.html','./src/runtime.html?v='+hash(read('src/runtime.html')))
    .replace(/(src\/workers\/[\w-]+\.js)\?v=[\w-]+/g,(_,file)=>file+'?v='+hash(read(file)));
write('src/python-runner.js',runner);
for(const page of ['index.html','account.html','reset-password.html']){
    const input=page==='index.html'?html:read(page).toString();
    write(page,input.replace(/((?:src|href)="\.\/)(src\/[\w./-]+\.(?:js|css))(?:\?v=[\w-]+)?"/g,(_,prefix,file)=>prefix+file+'?v='+hash(read(file))+'"'));
}
console.log('Built',Object.keys(topics).length,'banks. Initial catalog bytes',Buffer.byteLength(catalog));
