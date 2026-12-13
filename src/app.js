"use strict";
const app = document.querySelector("#app");
let days, progress, saveTimer, saves = Promise.resolve();
let theory;
const pending = new Map();
const outcomes = new Map();
const busy = new Set();
const esc = value => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const num = id => String(id).padStart(2,"0");
const dayLink = id => (id>100 ? "#practice/" : "#day/") + id;
const canonicalIds = new Map();
const equivalentIds = new Map();
let practiceBank;
const canonicalId = id => canonicalIds.get(Number(id)) ?? Number(id);
function savedCode(id) {
    for (const key of equivalentIds.get(canonicalId(id)) || [id]) {
        if (progress[key]?.code !== undefined) return progress[key].code;
    }
}
const complete = id => (equivalentIds.get(canonicalId(id)) || [id]).some(key => progress[key]?.completed);
function indexBank(questions) {
    const first = new Map();
    const catalog = questions[100]?.canonical != null;
    for (const q of questions) {
        // Compiled topics can point to a daily lesson. Use the same numeric
        // key for those lessons, while the raw bank compares their bodies.
        const key = q.canonical ?? (catalog ? q.id : JSON.stringify([q.args, q.task.trim(), q.solution.trim()]));
        if (!first.has(key)) first.set(key, q);
        const id = q.canonical ?? first.get(key).id;
        canonicalIds.set(q.id, id);
        if (!equivalentIds.has(id)) equivalentIds.set(id, []);
        equivalentIds.get(id).push(q.id);
    }
    return [...first.values()];
}

const practiceDates = new Set();
let activityCollection, activityStore;
function dayNumber(date = new Date()) {
    return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
}
function streakLength(today) {
    let cursor = practiceDates.has(today) ? today : today - 1;
    let count = 0;
    while (practiceDates.has(cursor)) { count++; cursor--; }
    return count;
}
function activityMarkup() {
    const xp = practiceBank.filter(d => complete(d.id)).length * 10;
    const streak = streakLength(dayNumber());
    return '<span class="pill" title="Earn 10 XP the first time you solve an exercise.">' + xp.toLocaleString() + ' XP</span> '
        + '<span class="pill" title="Submit a passing solution each day. Reviews count toward your streak.">' + streak + '-day streak</span>';
}
function updateActivity() {
    const panel = document.getElementById("practiceActivity");
    if (panel) panel.innerHTML = activityMarkup();
}
function activityPanel() {
    return '<div id="practiceActivity" role="group" class="tags" aria-label="Practice activity" aria-live="polite">' + activityMarkup() + '</div>';
}
const guestDayPrefix = "pyground-practice-date-";
async function startActivity() {
    if (window.offlineStudio?.account) {
        const {db, store} = await window.pygroundAccount.connect();
        activityStore = store;
        activityCollection = store.collection(db, "learners", window.offlineStudio.account.uid, "practiceDays");
        store.onSnapshot(activityCollection, snapshot => {
            practiceDates.clear();
            for (const entry of snapshot.docs) practiceDates.add(Number(entry.id));
            updateActivity();
        }, () => {});
    } else {
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key?.startsWith(guestDayPrefix)) practiceDates.add(Number(key.slice(guestDayPrefix.length)));
        }
        window.addEventListener("storage", event => {
            if (event.key?.startsWith(guestDayPrefix) && event.newValue) {
                practiceDates.add(Number(event.key.slice(guestDayPrefix.length)));
                updateActivity();
            }
        });
    }
    window.addEventListener("focus", updateActivity);
    const refreshAtMidnight = () => {
        const tomorrow = new Date();
        tomorrow.setHours(24, 0, 0, 0);
        setTimeout(() => { updateActivity(); refreshAtMidnight(); }, Math.max(100, tomorrow.getTime() - Date.now()));
    };
    refreshAtMidnight();
}
function recordPracticeDay() {
    const day = dayNumber();
    if (activityCollection) {
        activityStore.setDoc(activityStore.doc(activityCollection, String(day)), {practiced:true}).catch(() => {
            const status = document.getElementById("cloudStatus");
            if (status) status.textContent = "Could not sync practice streak";
        });
    } else {
        localStorage.setItem(guestDayPrefix + day, "1");
    }
    practiceDates.add(day);
    updateActivity();
}

const starter = d=>window.programs.start(d);
function draftFor(d){
    const code=savedCode(d.id);
    if(d.id===1||!window.programs.legacy(code))return code??starter(d);
    return starter(d);
}
function previousProgram(d,editor){
    if(d.id===1)return;
    const key='pyground-prior-'+(window.offlineStudio.account?.uid||'guest')+'-'+d.id;
    let code=savedCode(d.id);
    try{
        if(window.programs.legacy(code)){
            if(!/^def solve\([^\n]*\):\s*(?:# Write your answer here\.\s*)?pass\s*$/.test(code))localStorage.setItem(key,code);
        }
        code=localStorage.getItem(key);
    }catch{if(window.programs.legacy(code))editor.value=code;return}
    if(!code||document.getElementById('priorCode'))return;
    const button=document.createElement('button');
    button.id='priorCode';
    button.textContent='Load previous draft';
    button.onclick=()=>{
        if(editor.value!==starter(d)&&!confirm('Replace the current editor contents with your previous draft?'))return;
        editor.value=code;
        editor.dispatchEvent(new Event('input',{bubbles:true}));
        button.remove();
    };
    document.querySelector('.lang').append(' ',button);
}
function codeFor(d){return window.programs.answer(d)}
async function post(action, day, code){
    return window.offlineStudio.post(action, day, code, custom.get(day));
}
function saveLabel(id, label){if(location.hash===dayLink(id) && document.querySelector("#saved")) document.querySelector("#saved").textContent=label}
function flush(){
    clearTimeout(saveTimer);
    for(const [id,code] of pending){
        pending.delete(id);
        saves=saves.then(()=>post("save",id,code)).then(()=>{if(progress[id]?.code===code) saveLabel(id,"Draft saved")}).catch(()=>{if(progress[id]?.code===code) pending.set(id,code); saveLabel(id,"Save failed · retry by editing")});
    }
    return saves;
}
window.addEventListener("pagehide",()=>{
    for(const [day,code] of pending){
        window.offlineStudio.save(day,code).catch(()=>{});
    }
});
function showResults(id){
    if(location.hash!==dayLink(id)) return;
    const box=document.querySelector(".results"), data=outcomes.get(id);
    if(!box || !data) return;
    if(data.message){box.textContent=data.message;return}
    const count=data.results.filter(r=>r.passed).length;
    const firstFailure = data.results.find(r=>!r.passed);
    box.innerHTML='<p class="'+(count===data.results.length?'ok':'fail')+'">'+(data.completed?'Accepted · ':data.sample?'Run · ':'Submission · ')+count+' / '+data.results.length+' passed</p>'+(data.benchmark?'<p class="muted">Includes '+data.benchmark.count+' scale test(s) at 20,000 units · '+data.benchmark.elapsed+' ms for this submission including worker overhead. Times vary by device.</p>':'')+(firstFailure?'<aside class="prior"><strong>What to try next</strong><p>'+esc(failureAdvice(firstFailure))+'</p></aside>':'')+data.results.map((r,i)=>'<details '+(!r.passed?'open':'')+'><summary>Case '+(i+1)+' · '+(r.passed?'Passed':'Try again')+'</summary><pre class="case">'+esc('Input: '+r.call+'\nExpected: '+r.expected_text+'\n'+(r.error || 'Actual: '+r.actual)+(r.output?'\nConsole: '+r.output:''))+'</pre></details>').join('')+(data.completed ? continuation(id) : "");
}
async function execute(id,action){
    if(busy.has(id))return;
    busy.add(id);
    const code=document.querySelector("textarea").value;
    outcomes.set(id,{message:window.pygroundRunner && !window.pygroundRunner.isReady
        ? "Preparing Python for this visit… Your code will run as soon as it is ready."
        : "Running Python…"});showResults(id);
    document.querySelectorAll(".actions button").forEach(b=>b.disabled=true);
    try{
        flush();
        const result=await post(action,id,code);
        if(action === "submit") scheduleReview(id, result.completed);
        if(result.completed){progress[id] ||= {}; progress[id].completed=true; recordPracticeDay(); if(location.hash===dayLink(id))document.querySelector("#daystatus").textContent="✓ Solved"; const counter=document.querySelector('#progressCount'); if(counter && location.hash===dayLink(id))counter.textContent=progressLabel(days[id-1])}
        outcomes.set(id,{...result,sample:action==="run"});
    }catch(e){outcomes.set(id,{message:e.message})}
    finally{
        busy.delete(id);showResults(id);
        if(location.hash===dayLink(id)) document.querySelectorAll(".actions button").forEach(b=>b.disabled=false);
        else if(!location.hash.startsWith("#day/")) route();
    }
}
const $ = selector => document.querySelector(selector);
const custom = new Map();
const accountLink = () => '<a href="./account.html">'+(window.offlineStudio?.account?"Account":"Sign in")+'</a>';
const recentKey = () => "pyground-last-problem"+(window.offlineStudio?.account?"-"+window.offlineStudio.account.uid:"");
function difficulty(id){
    if(days[id-1]?.difficulty) return days[id-1].difficulty;
    if ([30,55,70,79,80,90,100].includes(id)) return "Hard";
    if ([26,27,28,29,38,39,40,44,46,49,50,52,57,59,60,62,64,65,66,68,74,78,82,83,87,95,98].includes(id)) return "Medium";
    return "Easy";
}
const levels = ["Easy","Medium","Hard"];
let topicGroups = new Map();
const archivedGroups=new Map();
function bankFor(question){
    return question?.topic ? (question.archived?archivedGroups:topicGroups).get(question.topic) : days.slice(0,100);
}
function progressLabel(question){
    const bank = bankFor(question);
    return bank.filter(item=>complete(item.id)).length+" / "+bank.length+" solved";
}
function continuation(id){
    const question=days[id-1], bank=bankFor(question), next=bank[bank.indexOf(question)+1];
    if(!question.topic && (id%7===0||id===100))return examLink(examFor('day'+id));
    if(question.topic){
        const skill=q=>q.title.split(' · ')[0];
        const first=bank.filter((q,i)=>bank.findIndex(x=>skill(x)===skill(q))===i);
        const following=first[first.findIndex(q=>skill(q)===skill(question))+1];
        return following?'<a class="button" href="'+dayLink(following.id)+'">Next skill · '+esc(skill(following))+' →</a>':examLink(examFor('topic'+question.topic));
    }
    if(!next || next.topic!==question.topic) return "";
    const label=question.topic?"Next question":"Continue to day "+next.id;
    return '<a class="button" href="'+dayLink(next.id)+'">'+label+' →</a>';
}
function toolbar(question){
    const navigation = question ? [-1,1].map(offset=>{
        const bank=bankFor(question);
        const target=bank[bank.indexOf(question)+offset];
        if(!target || target.topic!==question.topic) return "";
        return '<a class="button" href="'+dayLink(target.id)+'" aria-label="'+(offset<0?"Previous":"Next")+' problem">'+(offset<0?"‹":"›")+'</a>';
    }).join("") : "";
    const list=question?.topic?(question.archived?'#archive/':'#topic/')+question.topic:"#path";
    return '<div class="toolbar"><nav class="topnav"><a class="brand homeBrand" href="#home" aria-label="PyGround home">P</a><a class="button" href="#topics">Topic index</a><a class="button" href="'+list+'">Problem List</a>'+navigation+accountLink()+'</nav><div class="actions">'+(question?'<button id="run">▷ &nbsp;Run</button> <button id="submit" class="submit">↑ &nbsp;Submit</button>':'')+'</div><span id="progressCount">'+(question?progressLabel(question):'<a href="#path">100-day path →</a>')+'</span></div>';
}
let lastProblem;
function landing(){
    const path = days.slice(0,100);
    const solved = path.filter(d=>complete(d.id)).length;
    let recent = lastProblem;
    try { recent ??= Number(localStorage.getItem(recentKey()) ?? localStorage.getItem(recentKey().replace("pyground-","fieldwork-"))); } catch {}
    const draft = practiceBank.find(d=>savedCode(d) && !complete(d.id));
    const next = (days[recent-1] && !complete(recent) && days[recent-1]) || draft || path.find(d=>!complete(d.id));
    const nextLabel = !next ? "Review the 100-day path" : next.topic ? "Resume topic practice" :
        (recent || draft || solved ? "Continue with day " : "Start day ")+next.id;
    const guides = [
        [1,"Python foundations","Learn how names, numbers and expressions become a working program.","x = 3"],
        [15,"Data science","Summarize observations and reason about what your data can tell you.","μ"],
        [18,"Language models","Follow text from tokens to predictions and causal attention.","[ ]"]
    ];
    app.innerHTML = `<div class="fieldHome">
      <header class="fieldHeader"><a href="#home" class="wordmark"><span aria-hidden="true" class="fieldLogo">P</span>PyGround</a><nav aria-label="Curriculum"><a href="#path">100-day path</a><a href="#topics">Topic index</a><a href="#assessment">Assessments</a><a href="#reviews">Reviews</a><a href="#labs">Math &amp; AI labs</a><a href="#projects">Local projects</a>${window.offlineStudio.account?'':'<a href="#backup">Backup</a>'}${accountLink()}</nav></header>
      <section class="fieldHero"><div class="heroCopy"><h1>Learn Python,<br><em>one day at a time.</em></h1>
      <p>Write your first line of Python, then build toward data science, machine learning and AI agents through daily practice.</p>
      <div class="heroActions"><a class="startLesson" href="${next?dayLink(next.id):'#path'}">${next && (recent || draft || solved) ? "Continue learning" : esc(nextLabel)}</a><a class="seePath" href="#path">Explore the path</a></div>
      ${activityPanel()}<div class="dayProgress"><progress aria-label="Completed days" value="${solved}" max="100"></progress><span>${solved} of 100 days complete</span></div></div>
      <div class="notebookField"><div class="lessonSheet"><div class="binding" aria-hidden="true"></div><div class="sheetMeta">DAY 01 <span>PYTHON</span></div><h2>Hello, Python</h2>
      <code><b>print</b>(<i>"Hello, Python!"</i>)</code><div class="sheetOutput"><small>Output</small><samp>Hello, Python!</samp></div></div></div></section>
      <section class="fieldGuides"><p class="studyLinks"><a href="#project">Movie project</a><a href="#labs">Math &amp; AI labs</a><a href="#labs/model">Local AI tutor</a></p><div class="guideHeading"><div><h2>Explore the topic guides</h2><p>Study the theory, then practice questions at three difficulty levels.</p></div><a href="#topics">All ${topicGroups.size} topics</a></div>
      <div class="guideShelf">${guides.map(([id,name,desc,mark])=>`<a class="guideTile" href="#theory/${id}"><span class="guideMark" aria-hidden="true">${mark}</span><h3>${name}</h3><p>${desc}</p></a>`).join("")}</div></section></div>`;
    window.scrollTo(0,0);
}
function topicIndex(){
    app.innerHTML=toolbar()+'<section class="library box"><div class="body"><h1>Python topic index</h1><p class="muted">'+topicGroups.size+' topics · '+practiceBank.filter(q=>q.topic&&!q.archived).length.toLocaleString("en-US")+' practice questions</p><div class="filters"><input id="search" type="search" placeholder="Find a topic or skill, e.g. recursion" aria-label="Search topics and skills"></div><div id="topicCards" class="topicCards"></div></div></section>';
    function filter(){
        const term=$("#search").value.trim().toLowerCase();
        const cards=[];
        for(const [id,bank] of topicGroups){
            if(!bank.some(q=>(q.track+" "+q.title).toLowerCase().includes(term)))continue;
            const counts=levels.map(level=>'<span class="'+level.toLowerCase()+'">'+bank.filter(q=>q.difficulty===level).length+' '+level+'</span>').join(' · ');
            const solved=bank.filter(q=>complete(q.id)).length;
            cards.push('<article class="topicCard"><h2><a href="#topic/'+id+'">'+esc(bank[0].track)+'</a></h2><div>'+counts+'</div><progress max="'+bank.length+'" value="'+solved+'"></progress><small>'+solved+' / '+bank.length+' solved</small><nav class="studyLinks"><a href="#theory/'+id+'">Theory</a><a href="#video/'+id+'">Video tutorial</a><a href="#topic/'+id+'">Practice questions →</a></nav></article>');
        }
        $("#topicCards").innerHTML=cards.join("") || "No matching topics.";
    }
    $("#search").oninput=filter;filter();
}
function studyNavigation(topic, active){
    const tabs = [['theory','Theory'], ['video','Video tutorial'], ['topic','Practice questions']];
    const links = tabs.map(([route, label]) =>
        '<a href="#'+route+'/'+topic+'"'+(route === active ? ' aria-current="page"' : '')+'>'+label+'</a>');
    return '<nav class="studyLinks chapterTabs" aria-label="Topic sections">'+links.join('')+'</nav>';
}

// YouTube video ID, lesson title and a question to guide the learner.
const tutorials = {
    1: [
        ["7BxUaeROVXI","Operators and expressions","Which part of 2 + 3 * 4 runs first?"],
        ["khKv-8q7YmY","Integers, floats and arithmetic","How do /, // and % give you three different answers for 17 and 5?"],
        ["aU81Ba3AONw","Exact decimal arithmetic","Why construct Decimal from a string instead of a float?"],
        ["bR8OT6dpGps","Inside IEEE 754 floating point","Why does the gap between representable numbers grow with magnitude?"]
    ],
    2: [
        ["DZwmZ8Usvnk","Decisions with if and elif","What happens when two branches both match?"],
        ["-7xg8pGcP6w","Loops in Python","When would you choose a while loop over a for loop?"],
        ["3dt4OGnU5sM","Comprehensions and filtering","How would you square only the even numbers in a list?"],
        ["VXIXhjovhNA","Inspecting Python bytecode","Compare a loop and a comprehension with dis. Which instructions build the result?"]
    ],
    3: [
        ["k9TUPpGqYTo","Working with strings","How do you extract the last three characters?"],
        ["hy3sd9MOAcc","Regular expressions","How can you match a whole string instead of a substring?"],
        ["9Od9-DV9kd8","Normalizing Unicode text","How can two spellings of café look identical but compare unequal?"],
        ["gITmP0IWff0","Regex engine backtracking","Why can nested repetition make a near match slow?"]
    ],
    4: [
        ["W8KRzm-HUcc","Lists, tuples and sets","Which collection would you use to count unique visitors?"],
        ["daefaLgNkw0","Dictionaries and key lookups","How does get handle a missing key?"],
        ["IfQ90Gpvv1Y","Specialized collections","When would you use Counter instead of defaultdict?"],
        ["p33CVV29OG8","Inside the Python dictionary","How can a dictionary preserve order and still support fast lookup?"]
    ],
    5: [
        ["9Os0o3wzS_I","Defining and calling functions","How does returning a value differ from printing it?"],
        ["QVdf0LgmICw","Scope and name resolution","Which binding changes when you use nonlocal?"],
        ["8lhxIOAfDss","Recursion in Python","What stops a recursive function from calling itself forever?"],
        ["CauzQNMwgJU","Closures and decorators","Why use wraps when returning a wrapper function?"]
    ],
    6: [
        ["ZDa-Z5JzLYM","Classes and instances","How can two instances of the same class hold different values?"],
        ["RSl87lqOXDE","Inheritance and subclasses","When should a subclass call super()?"],
        ["3ohzBxoFHAY","Special methods and operators","What should __add__ do with an unsupported operand?"],
        ["mMbVs17Vmo4","The descriptor protocol","How does Python bind a function to an instance?"]
    ],
    7: [
        ["6iF8Xb7Z3wQ","Looping over a sequence","What changes when you break out of a loop?"],
        ["jTYiNjvnHZY","Iterators and iterables","What happens when next() reaches the end of an iterator?"],
        ["bD05uGo_sVI","Lazy generators","What state survives between two yield statements?"],
        ["Qu3dThVy6KQ","Composing iterator pipelines","How would you group a sorted stream without storing every row?"]
    ],
    8: [
        ["WFiAyQQlxm8","Working with paths","How do you join a directory and a file name portably?"],
        ["KD-Yoel6EVQ","Reading and writing files","What does a with block do for an open file?"],
        ["9N6a-VLBa2I","Serializing structured data","Which Python types change after a JSON round trip?"],
        ["QIa-LMbF1eY","Columnar data with Apache Arrow","When can a columnar representation avoid copying data?"]
    ],
    9: [
        ["vHYeChEf2lA","Querying a table","How do WHERE and LIMIT affect the rows returned?"],
        ["pd-0G0MigUA","Using SQLite from Python","How can you pass a value into a query with a placeholder?"],
        ["xkYpNfpmbGY","Joining relational tables","Which join keeps customers with no orders?"],
        ["-qNSXK7s7_w","Database indexes and query plans","When might a sequential scan beat an index lookup?"]
    ],
    10: [
        ["vPpWgK2LqDI","HTTP requests and responses","How does a client know a request succeeded?"],
        ["tb8gHvYlCFs","HTTP requests and JSON responses","Where can you find the response status and the returned data?"],
        ["ng2o98k983k","Extracting data with Beautiful Soup","How would you handle an optional element on a page?"],
        ["e3aI8wHQcwk","Asynchronous HTTP pipelines","How would you limit the number of simultaneous requests?"]
    ],
    11: [
        ["LW7g1169v7w","Handling exceptions","Which exception should you catch when int() receives an invalid number?"],
        ["NpAeV5BCP_I","Debugging with breakpoints","Where would you pause to inspect an incorrect total?"],
        ["6tNS--WetLI","Automated unit tests","How would you test that invalid input raises the right exception?"],
        ["YwYIDpze52s","Property-based testing","What property should hold for every sorted list?"]
    ],
    12: [
        ["CqvZ3vGoGs0","Importing modules","How does Python locate an imported module?"],
        ["MztLZWibctI","Libraries and command-line arguments","What does sys.argv contain when you run a script?"],
        ["znuocj_7PMc","Command-line tools with argparse","How do you reject an invalid argument before running the program?"],
        ["JC5Dex47vxo","Building distributable packages","How would you check that a wheel works outside your project directory?"]
    ],
    13: [
        ["IEEhzQoKtQU","Concurrent work with Python threads","Why can threading help when several tasks spend time waiting?"],
        ["fKl2JW_qrso","Parallel work with processes","When does transferring data cost more than parallel execution saves?"],
        ["t5Bo1Je9EmE","Coroutines and asyncio","What happens when a coroutine makes a blocking call?"],
        ["8I9Rc2Zaos4","Building a concurrency scheduler","How can a scheduler resume tasks when their sockets become ready?"]
    ],
    14: [
        ["GnZ9ppr_zaI","Binary search","Which half of the list can you discard after each comparison?"],
        ["pkYVOmU3MgA","Data structures and algorithms in Python","Why does binary search need its input to be sorted?"],
        ["tWVWeAqZ0WU","Graph traversal","Why does breadth-first search find shortest paths in unweighted graphs?"],
        ["wFP5VHGHFdk","Dynamic programming for knapsack","Which two values define a subproblem, and how can you reuse its answer?"]
    ],
    15: [
        ["-14BImgVENA","Mean, median and mode","Which measure changes least when one salary doubles?"],
        ["txMdrV1Ut64","Grouping and aggregating data with pandas","How would you calculate a separate mean for each group?"],
        ["TqOeMYtOc1w","Confidence intervals","What does 95% coverage mean across repeated samples?"],
        ["guTdrfycW2Q","Bayesian inference","How does the likelihood update a prior distribution?"]
    ],
    16: [
        ["Gv9_4yMHFhI","Learning from examples","What should a model be able to do with unseen examples?"],
        ["hd1W4CyPX58","The iris dataset in scikit-learn","Which columns describe the flower, and which value are you predicting?"],
        ["6dbrR-WymjI","Cross-validation and model selection","Why keep a test set separate from the validation folds?"],
        ["OtD8wVaFm6E","Gradient boosting with XGBoost","How does the next tree correct the predictions so far?"]
    ],
    17: [
        ["aircAruvnKk","How a neural network recognizes digits","What do the input and output layers represent?"],
        ["IHZwWFHWa-w","Gradient descent","How does the learning rate affect the size of a step?"],
        ["tIeHLnjs5U8","The calculus of backpropagation","How does the chain rule connect a weight to the loss?"],
        ["VMj-3S1tku0","Building an automatic differentiation engine","How do you accumulate gradients when a value feeds two branches?"]
    ],
    18: [
        ["fLvJ8VdHLA0","Natural language processing","Why can the same word require different interpretations?"],
        ["wjZofJX0v4M","Transformers and language models","How can surrounding words change the representation of a token?"],
        ["eMlx5fFNoYc","Attention step by step","How do queries and keys determine which values matter?"],
        ["kCc8FmEb1nY","Building GPT from scratch","How does a causal mask prevent the model from seeing future tokens?"]
    ],
    19: [
        ["T-D1OfcDW1M","Why retrieval helps","When should an answer rely on retrieved documents?"],
        ["sVcwVQRHIc8","Retrieval-augmented generation in Python","How do retrieved passages become context for a language model?"],
        ["d6ieC2pHikk","Hybrid search and reranking","When might an exact keyword beat a semantic match?"],
        ["YsasATORlEU","Evaluating a retrieval pipeline","How would you distinguish bad retrieval from an unsupported answer?"]
    ],
    20: [
        ["F8NKVhkZZWI","How AI agents work","What makes a tool useful to an agent?"],
        ["jcpZU2vyrf4","Building an AI agent in Python","How does the agent decide when to call a tool and when to finish?"],
        ["3HvIfZzyEzk","Agent workflows with LangGraph","Which state needs to survive between tool calls?"],
        ["uhJJgc-0iTQ","Designing reliable agent systems","When is a fixed workflow preferable to an autonomous loop?"]
    ],
    21: [
        ["4Kunfm1w8Cc","Parsing and formatting dates","How do strptime and strftime reverse each other?"],
        ["eirjjyP2qcQ","Dates, time zones and timedeltas","How do you calculate the number of days between two dates?"],
        ["nrn1pFcO_uw","Ambiguous times with zoneinfo","How can fold distinguish two identical local clock readings?"],
        ["rYzgroaK8_Q","Time zone rules and edge cases","When does adding one calendar day differ from adding 24 elapsed hours?"]
    ],
    22: [
        ["3Xc3CA655Y4","Creating your first Matplotlib plots","How do axis labels and a legend help readers interpret two lines?"],
        ["nKxLfUrkLE8","Bar charts from CSV data","How would you order bars to make comparisons easier?"],
        ["XFZRVnP-MTU","Multiple plots and shared axes","When should two charts share the same scale?"],
        ["nT16-yQrnFk","Animating plots with Matplotlib","Which artists can you update without redrawing the whole figure?"]
    ]
};

const videoLevels = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

function videoView(topic, requestedLevel){
    const lessons = tutorials[topic];
    const level = Math.max(0, videoLevels.findIndex(name => name.toLowerCase() === requestedLevel));
    const [id, title, prompt] = lessons[level];
    const track = topicGroups.get(topic)[0].track;
    const link = i => '#video/' + topic + '/' + videoLevels[i].toLowerCase();
    const steps = lessons.map((lesson,i) => `
        <a href="${link(i)}" ${level===i?'aria-current="step"':''}
           style="padding:12px;border-radius:12px;background:${level===i?'#493782':'#f0edff'};color:${level===i?'white':'#372965'};text-decoration:none;overflow-wrap:anywhere">
            <strong>${i+1}. ${videoLevels[i]}</strong>
            <span style="display:block;margin-top:5px;font-size:.9rem">${esc(lesson[1])}</span>
        </a>`).join('');
    app.innerHTML = toolbar() + `<section class="library box reader"><div class="body">
        <a href="#topics" class="muted">← Topic index</a>
        <h1>${esc(track)}</h1>${studyNavigation(topic, 'video')}
        <article style="max-width:850px;margin:1.5rem auto">
            <nav aria-label="Video levels" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(145px,100%),1fr));gap:8px">${steps}</nav>
            <h2>${esc(title)}</h2>
            <p>${esc(prompt)}</p>
            <iframe title="${esc(title)}" style="display:block;width:100%;aspect-ratio:16/9;border:0;border-radius:10px"
                src="https://www.youtube-nocookie.com/embed/${id}" referrerpolicy="strict-origin-when-cross-origin"
                allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
            <nav class="studyLinks" aria-label="Lesson actions">
                <a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">Watch on YouTube ↗</a>
                ${level+1 < lessons.length ? '<a href="'+link(level+1)+'">Next · '+videoLevels[level+1]+' →</a>' : ''}
                <a href="#topic/${topic}">Try practice questions →</a>
            </nav>
        </article></div></section>`;
    window.scrollTo(0,0);
}
function theoryView(topic, requestedLevel){
    const bank=topicGroups.get(topic), guide=theory[topic];
    const prose=text=>esc(text).replace(/\^([^\^]+)\^/g,"<code>$1</code>");
    const sections=guide.sections.map((part,i)=>'<section id="chapter-'+i+'"><h2>'+esc(part.heading)+'</h2>'+part.paras.map(p=>'<p>'+prose(p)+'</p>').join("")+'</section>').join("");
    const conceptQuestions=days.filter(q=>q.topic===topic&&q.id<=4500).filter(q=>!q.title.includes(" · "));
    const codeSample=q=>'<pre><code>'+esc(codeFor(q))+'</code></pre><pre class="exampleRun">'+esc(window.programs.display(q,q.sample.call)+'\n→ '+q.sample.expected_text)+'</pre>';
    const practice=q=>'<a class="theoryLink" href="'+dayLink(canonicalId(q.id))+'">Practice '+esc(q.title)+' →</a>';
    const examples=guide.examples.map(([name,walkthrough])=>{
        const q=conceptQuestions.find(item=>item.title===name);
        return '<section class="worked"><h3>'+esc(name)+'</h3><p>'+prose(walkthrough)+'</p>'+codeSample(q)+practice(q)+'</section>';
    }).join("");
    const reference=conceptQuestions.map(q=>'<details><summary>'+esc(q.title)+'</summary><p>'+esc(window.programs.view(q).task)+'</p>'+codeSample(q)+practice(q)+'</details>').join("");
    const checks=guide.checks.map(([prompt,answer])=>'<p>'+prose(prompt)+'</p><details><summary>Reveal answer</summary><p>'+prose(answer)+'</p></details>').join("");
    const names=["Beginner","Intermediate","Advanced","Expert","Skill reference"];
    const keys=["beginner","intermediate","advanced","expert","reference"];
    const level=Math.max(0, keys.indexOf(requestedLevel));
    const link=i=>"#theory/"+topic+"/"+keys[i];
    const titles=[guide.stages[0].heading,guide.title,guide.stages[1].heading,guide.stages[2].heading,"Skill reference"];
    const menu=names.map((name,i)=>'<a href="'+link(i)+'" '+(level===i?'aria-current="page"':'')+'>'+name+'</a>').join("");
    const stageContent=stage=>stage.paras.map(p=>'<p>'+prose(p)+'</p>').join("")
        +'<h3>Predict the output</h3><pre><code>'+esc(stage.code)+'</code></pre><details><summary>Show Python output</summary><pre class="exampleRun">'+esc(stage.output)+'</pre></details>'
        +'<h3>Check your reasoning</h3><p>'+prose(stage.challenge)+'</p><details><summary>Reveal explanation</summary><p>'+prose(stage.answer)+'</p></details>';
    const prerequisites=[[],[1],[1,2],[1,2],[2,4],[5],[4,5],[3,5],[4],[4,8],[2,5],[5,8],[5,7],[2,4,5],[4,5],[15],[16],[3,17],[4,18],[5,10],[1,3],[15]];
    const earlier=prerequisites[topic-1];
    let body;
    if(level===0 || level===2 || level===3){
        body=stageContent(guide.stages[level===0?0:level-1]);
        if(level===0 && earlier.length){
            body+='<aside class="prior"><strong>Foundations used here</strong><div class="studyLinks">'+earlier.map(id=>'<a href="#theory/'+id+'">'+esc(topicGroups.get(id)[0].track)+'</a>').join("")+'</div></aside>';
        }
    }else if(level===1){
        body='<p class="intro">'+prose(guide.intro)+'</p>'+sections+'<section><h2>Worked examples</h2>'+examples+'</section><section><h2>Check your understanding</h2>'+checks+'</section>';
    }else{
        body=reference;
    }
    const next=level<3?'<a href="'+link(level+1)+'">Continue to '+names[level+1]+' →</a>':'<a href="#topic/'+topic+'">Open practice questions →</a>';
    app.innerHTML=toolbar()+'<section class="library box reader"><div class="body"><a href="#topics" class="muted">← Topic index</a><h1>'+esc(bank[0].track)+'</h1>'+studyNavigation(topic,'theory')+'<div class="readerLayout"><nav class="contents studyLevels" aria-label="Theory levels"><strong>Learning path</strong>'+menu+'</nav><article class="chapter"><span class="levelLabel">'+names[level]+'</span><h2>'+esc(titles[level])+'</h2>'+body+'<nav class="studyLinks levelFooter">'+next+'</nav></article></div></div></section>';
    window.scrollTo(0,0);
}
function pathView(topic,archive=false){
    const bank = topic ? (archive?archivedGroups:topicGroups).get(topic) : days.slice(0,100);
    const title = topic ? bank[0].track : "100 Days of Python";
    app.innerHTML=toolbar()+'<section class="library box"><div class="body">'+(topic?'<a href="#topics" class="muted">← Topic index</a>':'')+'<h1>'+esc(title)+'</h1><div class="muted">'+progressLabel(bank[0])+'</div><div class="filters"><input id="search" type="search" placeholder="Search questions" aria-label="Search questions"><select id="level" aria-label="Filter by difficulty"><option value="">All difficulties</option>'+levels.map(level=>'<option>'+level+'</option>').join("")+'</select><select id="status" aria-label="Filter by status"><option>All statuses</option><option>Unsolved</option><option>Solved</option></select></div><div id="rows"></div></div></section>';
    const families = new Map();
    for(const d of bank){
        const key=d.title.split(' · ')[0];
        if(!families.has(key))families.set(key,[]);
        families.get(key).push(d);
    }
    $(".library h1").insertAdjacentHTML("afterend",topic?
        studyNavigation(topic,'topic')+'<p>'+examLink(examFor('topic'+topic))+'</p><p>'+(archive?'Earlier practice drills · <a href="#topic/'+topic+'">Return to the 200 current problems</a>':'200 problems · <a href="#archive/'+topic+'">Earlier drills and saved answers</a>')+'</p>':
        '<div class="studyLinks"><a href="#assessment">Weekly assessments and final exam →</a><a href="#labs">Math &amp; AI labs →</a></div>');
    function filter(){
        const term=$("#search").value.trim().toLowerCase(),level=$("#level").value,status=$("#status").value;
        const visible=bank.filter(d=>((d.position||d.number||d.id)+" "+d.title+" "+d.track).toLowerCase().includes(term) && (!level || difficulty(d.id)===level) && (status==="All statuses" || complete(d.id)===(status==="Solved")));
        const problem=d=>'<a class="problem" href="'+dayLink(d.id)+'"><span>'+ (complete(d.id)?'✓':'○')+'</span><span>'+(d.position||d.number||d.id)+'. '+esc(d.title)+'</span><span class="muted">'+esc(d.track)+'</span><span class="'+difficulty(d.id).toLowerCase()+'">'+difficulty(d.id)+'</span></a>';
        const group=archive&&!term&&!level&&status==='All statuses';
        $("#rows").innerHTML=(group?Array.from(families.values(),items=>problem(items[0])+(items.length>1?'<details class="prior"><summary>'+esc(items[0].title.split(' · ')[0])+' · '+(items.length-1)+' variations</summary>'+items.slice(1).map(problem).join('')+'</details>':'')).join(''):visible.map(d=>problem(d)+(!topic&&(d.id%7===0||d.id===100)?'<p>'+examLink(examFor('day'+d.id))+'</p>':'')).join('')) || 'No matching questions.';
    }
    $("#search").oninput=filter;$("#status").onchange=filter;$("#level").onchange=filter;filter();
}


function lesson(d){
    lastProblem = d.id;
    try { localStorage.setItem(recentKey(),String(d.id)); } catch {}
    const sample=d.sample;
    const account=window.offlineStudio?.account;
    const tabs=(items)=>'<div class="tabs">'+items.map(([id,text],i)=>'<button id="'+id+'" class="'+(i?'':'active')+'">'+text+'</button>').join('')+'</div>';
    app.innerHTML=toolbar(d)+'<div class="layout"><section class="box">'+tabs([['desc','▤ &nbsp;Description'],['hint','Hint'],['solution','Solution']])+'<div class="body"><h1>'+(d.position||d.number||d.id)+'. '+esc(d.title)+'</h1><div class="tags"><span class="pill '+difficulty(d.id).toLowerCase()+'">'+difficulty(d.id)+'</span><span class="pill">'+esc(d.track)+'</span><span class="ok" id="daystatus">'+(complete(d.id)?'✓ Solved':'')+'</span></div>'+activityPanel()+'<div id="brief"></div></div></section><div class="right"><section class="box"><div class="bar"><b>&lt;/&gt;</b> &nbsp;Code</div><div class="lang">Python 3</div><div class="editing"><div aria-hidden="true" class="gutter"></div><textarea wrap="off" spellcheck="false" maxlength="32000" aria-label="Python code editor"></textarea></div><div class="saved" id="saved">Python 3</div></section><section class="box">'+tabs([['case','☑ &nbsp;Testcase'],['result','Test Result']])+'<div class="bottom"><div id="test"><strong>Case 1</strong><label>Input<input id="args" class="field"></label><label>Expected output<input id="expected" class="field"></label></div><div class="results" role="status" hidden></div></div></section></div></div>';
    if(account){
        const status=document.createElement("span");
        status.id="cloudStatus";
        status.textContent=account.status;
        $(".tags").append(status);
    }
    if(d.topic) $(".tags").insertAdjacentHTML("beforeend",'<a class="theoryLink" href="#theory/'+d.topic+'">Read theory</a>');
    $("#test strong").textContent = d.caseCount === 1 ? "1 submission test" : "Run this example · Submit checks all "+d.caseCount+" cases";
    const brief=$("#brief");
    function select(ids,selected){
        for(const id of ids){
            const button=$("#"+id);
            button.classList.toggle("active",id===selected);
            button.setAttribute("aria-pressed",String(id===selected));
        }
    }
    function info(tab){
        select(["desc","hint","solution"],tab);
        lessonInfo(window.programs.view(d),tab,brief);
    }
    for(const id of ["desc","hint","solution"])$("#"+id).onclick=()=>info(id);
    info("desc");
    const inputs=custom.get(d.id) || {call:window.programs.raw(sample.call),expected:sample.expected_text};
    $("#args").value=inputs.call;$("#args").readOnly=d.id===1;$("#args").parentElement.firstChild.textContent=d.id===1?"Input":"Input · "+d.args+" =";$("#expected").value=inputs.expected;
    function capture(){custom.set(d.id,{call:$("#args").value,expected:$("#expected").value})}
    $("#args").oninput=capture;$("#expected").oninput=capture;
    function consoleTab(id){select(["case","result"],id);$("#test").hidden=id!=="case";$(".results").hidden=id!=="result"}
    consoleTab("case");$("#case").onclick=()=>consoleTab("case");$("#result").onclick=()=>consoleTab("result");
    const editor=$("textarea");editor.value=draftFor(d);previousProgram(d,editor);
    function gutter(){$(".gutter").textContent=editor.value.split("\n").map((_,i)=>i+1).join("\n");$(".gutter").scrollTop=editor.scrollTop}
    gutter();editor.onscroll=()=>{$(".gutter").scrollTop=editor.scrollTop};
    editor.oninput=()=>{delete editor.dataset.remote;gutter();progress[d.id] ||= {};progress[d.id].code=editor.value;pending.set(d.id,editor.value);saveLabel(d.id,"Saving…");clearTimeout(saveTimer);saveTimer=setTimeout(flush,350)};
    editor.addEventListener('blur',()=>{
        if(editor.dataset.remote && !pending.has(d.id))refreshDraft(d.id,editor);
    });
    const touchTools = document.createElement("div");
    touchTools.className = "touchEditorTools";
    touchTools.innerHTML = '<button type="button">Run</button><button type="button" class="submit">Submit</button>';
    document.querySelector(".editing").after(touchTools);
    const [runButton, submitButton] = touchTools.querySelectorAll("button");
    runButton.onclick = () => run("run");
    submitButton.onclick = () => run("submit");
    function run(action){capture();consoleTab("result");execute(d.id,action)}
    editor.onkeydown = event => {
        if (event.isComposing) return;
        if (event.key === "Enter" && event.shiftKey && !event.altKey) {
            event.preventDefault();
            if (!event.repeat) run(event.ctrlKey || event.metaKey ? "submit" : "run");
        }
    };
    $("#run").title = "Run code (Shift+Enter)";
    window.pygroundAutocomplete?.attach(editor);
    window.pygroundEditor?.attach(editor);
    $("#run").setAttribute("aria-keyshortcuts", "Shift+Enter");
    $("#run").onclick=()=>run("run");$("#submit").onclick=()=>run("submit");
    document.querySelectorAll(".actions button").forEach(b=>b.disabled=busy.has(d.id));
    $(".results").textContent="Run your code to see results."; showResults(d.id);
}
document.querySelector('.skipMain')?.addEventListener('click',event=>{
    event.preventDefault();
    const target=app.querySelector('h1')||app;
    target.tabIndex=-1;
    target.focus();
});
async function route(){
    const targetHash=location.hash;
    try { await renderRoute(); }
    finally {
        if(location.hash===targetHash){
            const title=app.querySelector('h1');
            if(title){
                document.title=title.textContent.trim().replace(/\s+/g,' ')+' | PyGround';
                title.tabIndex=-1;
                if(!app.contains(document.activeElement))title.focus({preventScroll:true});
            }
        }
    }
}
async function renderRoute(){
    flushAssessments();activeAssessment=null;
    flush();const [view,id,level]=location.hash.slice(1).split("/");
    if(!view || view==="home"){landing();return}
    if(view==="reviews"){reviewsView();return}
    if(view==="project"){projectView(Number(id)||0);return}
    if(view==="topics"){topicIndex();return}
    if(view==="video" && topicGroups.has(Number(id)) && tutorials[Number(id)]){videoView(Number(id),level);return}
    if(view==="lab" && /^[1-9]\d?$|^100$/.test(id)){labView(Number(id),level);return}
    if(view==="labs"){labsView(id);return}
    if(view==="assessment"){practicalView(id);return}
    if(view==="projects"){
        projectsView();
        if(/^(?:[1-9]0|100)$/.test(id))app.querySelectorAll('[data-starter]')[Number(id)/10-1]?.closest('article')?.scrollIntoView();
        return;
    }
    if(view==="backup"){backupView();return}
    const topicToLoad = view==='theory' && topicGroups.has(Number(id)) ? Number(id) :
        (view==='practice'||view==='day') && canonicalId(id)===Number(id) ? days[Number(id)-1]?.topic : null;
    const needsGuide=(view==='day'||view==='practice')&&Number(id)>=1&&Number(id)<=100&&!theory[1];
    if(needsGuide || (topicToLoad && (view==='theory'||!days[Number(id)-1]?.sample))){
        const target=location.hash;
        app.innerHTML=toolbar()+'<p role="status">Opening exercises…</p>';
        try{await Promise.all([topicToLoad?window.offlineStudio.openTopic(topicToLoad):null,needsGuide||view==="theory"?window.offlineStudio.openTheory():null])}
        catch{
            if(location.hash===target){
                app.innerHTML=toolbar()+'<p>Could not load this topic. <button id="retryTopic">Retry</button></p>';
                $('#retryTopic').onclick=route;
            }
            return;
        }
        if(location.hash!==target)return;
    }
    if(view==="theory" && topicGroups.has(Number(id))){theoryView(Number(id),level);addTheoryExperiment(Number(id),level);return}
    if((view==="topic"||view==="archive") && topicGroups.has(Number(id))){pathView(Number(id),view==="archive");return}
    if(view==="path"){pathView();return}
    if ((view==="day" || view==="practice") && canonicalId(id)!==Number(id) && days[Number(id)-1]) {
        location.replace(dayLink(canonicalId(id)));
        return;
    }
    if((view==="day" || view==="practice") && Number.isInteger(Number(id)) && days[Number(id)-1])lesson(days[Number(id)-1]);
    else location.replace(dayLink((days.slice(0,100).find(d=>!complete(d.id))||days[99]).id));
}

window.addEventListener('pagehide',flushAssessments);
let importedExams=false;
function importOnce(){
    if(!importedExams&&window.offlineStudio.account?.serverReady){importedExams=true;migrateAssessments()}
}
function refreshDraft(id,editor){
    const code=draftFor(days[id-1]);
    if(editor.value===code){delete editor.dataset.remote;return}
    if(document.activeElement===editor){
        editor.dataset.remote='1';
        saveLabel(id,'New draft available. Leave the editor to load it or edit to keep yours.');
        return;
    }
    delete editor.dataset.remote;
    editor.value=code;
    previousProgram(days[id-1],editor);
    window.pygroundEditor?.refresh(editor);
    document.querySelector(".gutter").textContent=code.split("\n").map((_,i)=>i+1).join("\n");
    saveLabel(id,'Draft updated from your account');
    outcomes.delete(id);
    const results=document.querySelector('.results');
    if(results)results.textContent='The draft changed on another device. Run it again to see current results.';
}
window.addEventListener("pyground-sync",()=>{
    if(!days) return;
    importOnce();refreshAssessment();
    updateActivity();
    const status=document.getElementById("cloudStatus");
    if(status) status.textContent=window.offlineStudio.account?.status || "";
    const [view,key]=location.hash.slice(1).split("/");
    if(["day","practice"].includes(view)){
        const editor=document.querySelector("textarea"), id=Number(key);
        if(editor && !pending.has(id) && savedCode(id)!==undefined)refreshDraft(id,editor);
        if(complete(id) && document.querySelector("#daystatus")) document.querySelector("#daystatus").textContent="✓ Solved";
    }else if(!view || view==="home") landing();
});
const initialData = window.offlineStudio.data;
initialData.then(async data=>{days=data.days;progress=data.progress;theory=data.theory;
    practiceBank=indexBank(days);
    importOnce();
    await startActivity();
    startReviews().catch(() => { reviewSyncStatus = "Review sync unavailable"; });
    for(const d of practiceBank){
        if(!d.topic) continue;
        d.archived=d.id<=4500&&d.title.includes(' · ');
        const groups=d.archived?archivedGroups:topicGroups;
        if(!groups.has(d.topic))groups.set(d.topic,[]);
        const group=groups.get(d.topic);
        group.push(d);
        d.position=group.length;
    }
    route();window.addEventListener("hashchange",route)}).catch(()=>{app.innerHTML='Could not load the studio. Check your connection and reload, or <a href="./account.html">open your account</a>.'});


