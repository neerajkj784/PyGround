const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const days=require('../curriculum/lessons.json'), theory=require('../curriculum/theory.json');
const context={days,theory,esc:String,complete:()=>false,JSON,Object};
vm.createContext(context);
context.window={};
vm.runInContext(fs.readFileSync('src/labs.js','utf8'),context);
const charts=vm.runInContext('mathLabs',context);
assert.equal(charts.length,23);
for(const [day,name,label,min,max,step,initial,lesson,advanced,question,answer,fn] of charts){
    for(let i=0;i<=Math.round((max-min)/step);i++){
        const result=fn(Number((min+i*step).toFixed(6)));
        assert.ok(Object.values(result).every(Number.isFinite),name);
    }
}
assert.equal(charts.find(r=>r[0]===65).at(-1)(0.5)['New loss'],0);
vm.runInContext(fs.readFileSync('src/assessments.js','utf8'),context);
const assessmentTests=vm.runInContext('practicals.map(q=>[q.id,scienceExams.has(q.id), practicalProgram(q,q.solution), practicalProgram(q,q.start), practicalProgram(q,q.solution,true),q.quiz.length])',context);
assert.equal(new Set(assessmentTests.map(q=>q[0])).size,37);
assert.equal(assessmentTests.filter(q=>q[5]===3).length,15);
vm.runInContext(fs.readFileSync('src/programs.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/course.js','utf8')+'\n'+fs.readFileSync('src/projects.js','utf8')+
    '\nthis.projects=localProjects.concat(portfolio).map(p=>[p[4],projectTest(p)]);',context);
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
    const text=html.replace(/<details.*?<\/details>/gs, " ").replace(/<[^>]*>/g,' ');
    assert.ok(text.trim().split(/\s+/).length>=200,'Reading length on day '+d.id);
    assert.ok(!text.replace('mean undefined','').includes('undefined'));
    const code=expr=>context.programCheck(l.checkExpr,(d.id<=2?'n = input()':'n = int(input())')+'\nprint('+expr+')');
    labs.push([l,code(l.expr),code(l.broken),programs.answer(d),programs.start(d)]);
}
assert.equal(labs.length,100);
assert.equal(context.projects.length,15);
const day='pyground-v1-day-2';
const existing={[day]:JSON.stringify({code:'my code',completed:false})};
const format='PyGround guest v1';
const backup={format,entries:{[day]:JSON.stringify({code:'other code',completed:true})}};
assert.deepEqual(JSON.parse(context.backupPlan(backup,existing)[0][1]),{code:'my code',completed:true});
assert.throws(()=>context.backupPlan({format,entries:{'fieldwork-account-enabled':'yes'}},{}));
assert.throws(()=>context.backupPlan({format,entries:{'pyground-v1-day-9999':'{}'}},{}));
assert.equal(context.backupPlan(backup,{}).length,1);
const key='pyground-practical-v1-guest-day7';
const record=JSON.stringify({code:'print(1)',passed:true});
assert.equal(context.backupPlan({format,entries:{[key]:record}},{}).length,1);
assert.throws(()=>context.backupPlan({format,entries:{[key+'invalid']:record}},{}));
const browser=fs.readFileSync('src/browser.js','utf8');
const suites=vm.runInNewContext(browser.slice(browser.indexOf('const largeSuites'),browser.indexOf('const initial = {}'))+
    '\nObject.keys(largeSuites).map(id=>[Number(id), loadCases(id)])');
assert.equal(suites.length,13);
console.log(JSON.stringify({assessmentTests,labs,projects:context.projects,dayPreparation,suites}));
