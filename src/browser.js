(() => {
    const initial = {};
    let lessons, account;
    async function load(name) {
        const response = await fetch("./curriculum/" + name);
        if (!response.ok) throw Error("Could not load " + name);
        return response.json();
    }
    const manifest = window.document?.querySelector('meta[name="catalog"]')?.content;
    const loading = new Map();
    let files;
    function prepare(q){
        q.sample ??= q.cases[0];
        q.caseCount ??= q.cases.length;
        if (q.topic && (q.lesson.startsWith("Try the smallest") || q.number>100)) {
            const sample=q.sample;
            const focus=q.number>100 ? q.lesson : 'Trace '+q.title+' with the example below. '+q.task;
            const operations={
                divmod:'Separate the number of whole groups from what is left over. The two parts must reconstruct the original value.',
                Fraction:'Express both parts in lowest terms and keep a positive denominator.',
                Decimal:'Keep currency in decimal form through the rounding step to avoid introducing a binary approximation.',
                sorted:'Decide the ordering key and how to handle equal values before arranging the result.',
                zip:'Walk through the inputs in parallel. Consider whether the shorter sequence should end the calculation.',
                enumerate:'Keep the zero-based position paired with its value. Check whether the result needs an index or the value itself.',
                set:'Think about membership separately from order. Distinct values lose their insertion positions in a set.',
                split:'Inspect the pieces before combining them. Adjacent separators and whitespace deserve separate checks.',
                Counter:'Build frequencies in one pass, then decide whether the next operation uses the counts or the keys.',
                range:'Write the first and last indices on paper. The stopping boundary is excluded.',
                sum:'Identify the contribution of one item first. An empty sum begins at zero.',
                max:'Compare candidates using the requested score. Decide how an empty input and a tie should behave.',
                min:'Choose the lowest candidate using the requested comparison. Check which tied candidate should survive.',
                round:'Keep the intermediate result at full precision until the requested rounding step.',
                len:'Separate the count of elements from the last valid position. Empty inputs have no valid index.',
                abs:'Magnitude discards direction. Check both signs before comparing distances.'
            };
            const op=Object.keys(operations).find(k=>q.solution.includes(k+'('));
            const kind=x=>Array.isArray(x)?'list':x===null?'None':({object:'dictionary',boolean:'Boolean',string:'string',number:'number'})[typeof x];
            const types=q.args.split(',').map((name,i)=>name.trim()+' ('+kind(sample.args[i])+')').join(', ');
            q.lesson=focus+' '+(op?operations[op]+' ':'')+'For '+q.title+', trace '+types+' to a '+kind(sample.expected)+' result. Compare your prediction with '+sample.expected_text.slice(0,140)+'.';
        }
    }
    async function openTopic(topic){
        if(!files || !files[topic])return;
        if(!loading.has(topic))loading.set(topic,load(files[topic]).then(rows=>{
            const group=rows.concat(window.expandTopicQuestions(rows));
            const targets=lessons.filter(q=>q.topic===topic).sort((a,b)=>a.number-b.number);
            if(group.length!==targets.length||group.some((q,i)=>q.title!==targets[i].title||q.number!==targets[i].number))throw Error('Inconsistent topic data');
            group.forEach((q,i)=>{
                const target=targets[i];
                q.id=target.id;
                prepare(q);
                Object.defineProperties(target,Object.getOwnPropertyDescriptors(q));
            });
        }).catch(error=>{loading.delete(topic);throw error}));
        return loading.get(topic);
    }
    async function curriculum() {
        const [daily, bank, theory] = await Promise.all(["lessons.json", manifest || "topics.json", "theory.json"].map(load));
        files=bank.topics;
        lessons = files ? daily.concat(bank.list) : daily.concat(bank, window.expandTopicQuestions(bank));
        account = await fieldworkAccount.openProgress(initial);
        for (const lesson of lessons) {
            const value = !account && (localStorage.getItem(prefix + lesson.id) ?? localStorage.getItem("python-fieldwork-v1-day-" + lesson.id));
            if (value) initial[lesson.id] = JSON.parse(value);
            if (!files || !lesson.topic) prepare(lesson);
            if(lesson.id===26)lesson.caseCount+=2;
        }
        Object.assign(saved, JSON.parse(JSON.stringify(initial)));
        return {days: lessons, progress: initial, theory};
    }
    const prefix = "pyground-v1-day-";
    const saved = {};
    const data = curriculum();
    const warmEditor = () => {
        if (/^#(day|practice|theory|project)\//.test(location.hash)) window.pygroundRunner.warm();
    };
    window.addEventListener("hashchange", warmEditor);
    warmEditor();
    async function save(day, code, completed=false) {
        const record = {code, completed: saved[day]?.completed || completed};
        if (account) {
            await account.save(day,code,completed);
        } else {
            localStorage.setItem(prefix + day, JSON.stringify(record));
        }
        saved[day] = record;
    }
    const runPython = payload => window.pygroundRunner.run(payload);
    async function post(action, day, code, sample) {
        if(action === "save") {await save(day,code); return {saved:true};}
        // Firestore queues writes offline; code execution must not wait for the server.
        save(day,code).catch(() => {});
        const lesson = lessons[day-1];
        let cases = action === "run" ? [lesson.sample] : lesson.cases;
        if(action==='submit' && day===26){
            const values=Array.from({length:20000},(_,i)=>i);
            cases=cases.concat([{args:[values,-1],expected:false},{args:[values,39997],expected:true}]);
        }
        const results = await runPython({day, code, cases, python_sample: action === "run" ? sample : null});
        if(day===26 && action==='submit') for(const row of results.slice(-2)) row.call='solve(list(range(20000)), '+row.args[1]+')';
        const completed=action==="submit" && results.every(row=>row.passed);
        if(completed) save(day,code,true).catch(() => {});
        return {results,completed};
    }
    window.offlineStudio={data,save,post,openTopic,get account(){return account;}};
    window.addEventListener("storage", event=>{
        if(event.key===fieldworkAccount.marker) location.reload();
    });
})();
