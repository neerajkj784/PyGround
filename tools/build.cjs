// Prepare a static distribution. Run from the repository root after copying site assets.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const dir=process.argv[2]||'_site';
const base=require('../curriculum/topics.json'),daily=require('../curriculum/lessons.json');
const all=[...daily,...base,...require('../src/extra-questions.js')(base)];
const first=new Map(),list=[];
const hash=data=>crypto.createHash('sha256').update(data).digest('hex').slice(0,16);
const write=(name,value)=>fs.writeFileSync(path.join(dir,name),value);
const read=name=>fs.readFileSync(path.join(dir,name));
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
const catalog=JSON.stringify({list,topics});
const manifest='catalog-'+hash(catalog)+'.json';
write('curriculum/'+manifest,catalog);
let html=read('index.html').toString().replace('<head>','<head><meta name="catalog" content="'+manifest+'">');
let runner=read('src/python-runner.js').toString().replace(/(src\/workers\/[\w-]+\.js)\?v=[\w-]+/g,(_,file)=>file+'?v='+hash(read(file)));
write('src/python-runner.js',runner);
for(const page of ['index.html','account.html','reset-password.html']){
    const input=page==='index.html'?html:read(page).toString();
    write(page,input.replace(/((?:src|href)="\.\/)(src\/[\w./-]+\.(?:js|css))(?:\?v=[\w-]+)?"/g,(_,prefix,file)=>prefix+file+'?v='+hash(read(file))+'"'));
}
console.log('Built',Object.keys(topics).length,'banks. Initial catalog bytes',Buffer.byteLength(catalog));
