const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const days=require('../curriculum/lessons.json'), theory=require('../curriculum/theory.json');
const context={days,theory,esc:String,complete:()=>false,JSON,Object};
vm.createContext(context);
context.window={};
vm.runInContext(fs.readFileSync('src/programs.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/course.js','utf8')+'\n'+fs.readFileSync('src/projects.js','utf8')+
    '\nthis.projects=localProjects.map(p=>[p[4],projectTest(p)]);',context);
const labs=[];
const {dayPreparation, extras, extraPreparation, projectNotes}=vm.runInContext('({dayPreparation,extras,extraPreparation,projectNotes})',context);
assert.equal(dayPreparation.length,100);
for(const id of Object.keys(extras))assert.ok(extraPreparation[id]);
for(let id=10;id<=100;id+=10)assert.ok(projectNotes[id]);
assert.doesNotMatch(context.projects[0][0], /\b(def|while|import)\b/);
const programs=context.window.programs;
for(const d of days){
    const l=context.workshopDay(d.id);
    const [prior,title,lesson]=dayPreparation[d.id-1];
    assert.ok(title && lesson && prior.every(i=>Number.isInteger(i)&&i>=1&&i<d.id));
    const html=context.lessonReading(programs.view(d));
    assert.ok(html.startsWith(context.prepareReading(d.id)));
    const text=html.replace(/<[^>]*>/g,' ');
    assert.ok(text.trim().split(/\s+/).length>=200,'Reading length on day '+d.id);
    assert.ok(!text.replace('mean undefined','').includes('undefined'));
    const code=expr=>context.programCheck(l.checkExpr,(d.id<=2?'n = input()':'n = int(input())')+'\nprint('+expr+')');
    labs.push([l,code(l.expr),code(l.broken),programs.answer(d),programs.start(d)]);
}
assert.equal(labs.length,100);
assert.equal(context.projects.length,10);
const day='pyground-v1-day-2';
const existing={[day]:JSON.stringify({code:'my code',completed:false})};
const format='PyGround guest v1';
const backup={format,entries:{[day]:JSON.stringify({code:'other code',completed:true})}};
assert.deepEqual(JSON.parse(context.backupPlan(backup,existing)[0][1]),{code:'my code',completed:true});
assert.throws(()=>context.backupPlan({format,entries:{'fieldwork-account-enabled':'yes'}},{}));
assert.throws(()=>context.backupPlan({format,entries:{'pyground-v1-day-9999':'{}'}},{}));
assert.equal(context.backupPlan(backup,{}).length,1);
console.log(JSON.stringify({labs,projects:context.projects,dayPreparation}));
