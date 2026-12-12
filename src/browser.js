(() => {
    const initial = {};
    let lessons, account;
    async function load(name) {
        const response = await fetch("./curriculum/" + name);
        if (!response.ok) throw Error("Could not load " + name);
        return response.json();
    }
    async function curriculum() {
        const [daily, topics, theory] = await Promise.all(["lessons.json", "topics.json", "theory.json"].map(load));
        lessons = daily.concat(topics, window.expandTopicQuestions(topics));
        account = await fieldworkAccount.openProgress(initial);
        for (const lesson of lessons) {
            const value = !account && localStorage.getItem(prefix + lesson.id);
            if (value) initial[lesson.id] = JSON.parse(value);
            lesson.sample ??= lesson.cases[0];
            lesson.caseCount ??= lesson.cases.length;
        }
        Object.assign(saved, JSON.parse(JSON.stringify(initial)));
        return {days: lessons, progress: initial, theory};
    }
    const prefix = "python-fieldwork-v1-day-";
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
        const cases = action === "run" ? [lesson.sample] : lesson.cases;
        const results = await runPython({day, code, cases, python_sample: action === "run" ? sample : null});
        const completed=action==="submit" && results.every(row=>row.passed);
        if(completed) save(day,code,true).catch(() => {});
        return {results,completed};
    }
    window.offlineStudio={data,save,post,get account(){return account;}};
    window.addEventListener("storage", event=>{
        if(event.key===fieldworkAccount.marker) location.reload();
    });
})();
