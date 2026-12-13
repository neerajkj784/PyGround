function failureAdvice(row) {
    if (row.error) {
        const tips = {SyntaxError: 'Check punctuation, quotes and the colon after a function or loop.', IndentationError: 'Indent the statements inside each function, condition and loop consistently.', NameError: 'Check the spelling of the variable and assign it a value before using it.', TypeError: 'Check the types of the values you combine and the arguments passed to the function.', IndexError: 'A list of length n has indexes from 0 to n - 1. Check empty lists too.', KeyError: 'Check that the dictionary contains this key before reading it.'};
        return tips[row.error.split(':')[0]] || 'Read the error and line number, then run the smallest input that reproduces it.';
    }
    if (row.actual === 'None') return 'Your result was None. Check which value you printed. Some methods, including list.sort(), change a value in place and produce None.';
    return 'Trace this input through your code. Compare the expected value with the printed value, including its type, order and punctuation.';
}
const reviewKey = () => 'pyground-reviews-' + (window.offlineStudio?.account?.uid || 'guest');
let reviewConnection;
let reviewSyncStatus = 'Reviews saved on this device';
async function startReviews() {
    const account = window.offlineStudio?.account;
    if (!account) return;
    const {db,store} = await window.pygroundAccount.connect();
    const collection = store.collection(db,'learners',account.uid,'reviews');
    reviewConnection = {db,store,collection};
    // A cache-only event cannot tell us which records are missing remotely.
    // Wait for the first authoritative snapshot. Migrate only absent rows,
    // in a small pool, and recheck inside each transaction for concurrent edits.
    const key=reviewKey();
    let reconciled=false;
    async function migrate(missing){
        while(missing.length && window.offlineStudio.account?.uid===account.uid){
            const [id,record]=missing.pop();
            try{
                const ref=store.doc(collection,id);
                await store.runTransaction(db, async transaction=>{
                    if(!(await transaction.get(ref)).exists())transaction.set(ref,record);
                });
            }catch{
                reviewSyncStatus='Review migration is waiting for a connection';
                return;
            }
        }
    }
    store.onSnapshot(collection,{includeMetadataChanges:true},snapshot => {
        const records=readReviews();
        const changes=snapshot.docChanges();
        if(changes.length){
            for(const {doc,type} of changes){
                if(type!=='removed')records[doc.id]=doc.data();
            }
            try{localStorage.setItem(key,JSON.stringify(records))}catch{
                reviewSyncStatus='Review storage full. Free space on this device.';
                return;
            }
        }
        if(!reconciled && !snapshot.metadata.fromCache){
            reconciled=true;
            const present=new Set(snapshot.docs.map(row=>row.id));
            const missing=Object.entries(records).filter(([id,row])=>
                !present.has(id) && /^[1-9]\d{0,3}$/.test(id) &&
                Number.isInteger(row?.due) && Number.isInteger(row.interval));
            for(let i=0;i<4 && missing.length;i++)void migrate(missing);
        }
        reviewSyncStatus = snapshot.metadata.hasPendingWrites ? 'Reviews waiting to sync' : snapshot.metadata.fromCache ? 'Showing saved device reviews' : 'Reviews synced to your account';
        if (location.hash === '#reviews') reviewsView();
    }, () => { reviewSyncStatus = 'Review sync failed. Your device copy is available.'; if(location.hash === '#reviews') reviewsView(); });
}
function readReviews() {
    try {
        const stored = JSON.parse(localStorage.getItem(reviewKey()) || '{}');
        const reviews = {};
        for (const [id, record] of Object.entries(stored)) {
            const key = canonicalId(id);
            if (!reviews[key] || Number(id) === key || (!stored[key] && record.due < reviews[key].due)) reviews[key] = record;
        }
        return reviews;
    } catch { return {}; }
}
async function scheduleReview(id, passed) {
    const records = readReviews();
    const previous = records[id];
    if (passed && !previous) return;
    const interval = passed ? Math.min(30, (previous.interval || 1) * 2) : 1;
    records[id] = {due: dayNumber() + interval, interval};
    localStorage.setItem(reviewKey(), JSON.stringify(records));
    if (reviewConnection) {
        const {db,store,collection} = reviewConnection;
        try {
            // setDoc is persisted and queued by Firestore while offline; transactions are not.
            reviewSyncStatus = 'Reviews waiting to sync';
            await store.setDoc(store.doc(collection,String(id)), records[id]);
        } catch { reviewSyncStatus = 'Review sync failed. Your device copy is available.'; }
    }
}
function reviewsView() {
    const entries = Object.entries(readReviews()).filter(([id]) => days[Number(id)-1]);
    entries.sort((a,b) => a[1].due-b[1].due);
    app.innerHTML = toolbar() + '<section class="library box"><div class="body"><h1>Your review queue</h1><p>Exercises with unsuccessful submissions return tomorrow. Successful reviews increase the interval to 2, 4, 8, 16 and 30 days. A passing submission counts toward your daily streak.</p><p>'+esc(reviewSyncStatus)+'</p>' + (entries.map(([id,r]) => '<p><a href="'+dayLink(Number(id))+'">'+esc(days[Number(id)-1].title)+'</a> · '+(r.due<=dayNumber()?'Due now':'Due in '+(r.due-dayNumber())+' days')+'</p>').join('') || '<p>Your queue is clear. Practice an exercise to get started.</p>') + '</div></section>';
}
async function runExperiment(code, tracing = false) {
    if (!/\b(pandas|sklearn)\b/.test(code) && window.pygroundRunner) {
        return (await window.pygroundRunner.run({day:1,code,cases:[{args:[],expected:""}]}))[0];
    }
    return (await window.pygroundScienceRunner.run({code}))[0];
}

function experimentMarkup(code) {
    return '<section class="experiment"><h3>Predict, edit and run</h3><label>Your predicted output<textarea id="prediction" rows="2" aria-label="Predicted output"></textarea></label><label>Python experiment<textarea id="experimentCode" rows="9" spellcheck="false" aria-label="Experiment code">'+esc(code)+'</textarea></label><button id="experimentRun">Run experiment</button><pre id="experimentOutput" role="status">Predict the output, then run the code.</pre></section>';
}
function bindExperiment() {
    const button = document.getElementById('experimentRun');
    if (!button) return;
    const experimentEditor = document.getElementById('experimentCode');
    const draftKey = 'pyground-experiment-' + (window.offlineStudio?.account?.uid || 'guest') + '-' + location.hash;
    const draftNotice = document.createElement('p');
    draftNotice.setAttribute('role','status');
    experimentEditor.after(draftNotice);
    try {
        const savedDraft = localStorage.getItem(draftKey);
        if (savedDraft !== null) experimentEditor.value = savedDraft;
    } catch { draftNotice.textContent = 'Draft storage is unavailable in this browser.'; }
    experimentEditor.addEventListener('input', () => {
        try { localStorage.setItem(draftKey,experimentEditor.value); draftNotice.textContent = 'Draft saved on this device'; }
        catch { draftNotice.textContent = 'Could not save draft. Download your script before leaving.'; }
    });
    button.title = 'Run code (Shift+Enter)';
    button.setAttribute('aria-keyshortcuts', 'Shift+Enter');
    document.getElementById('experimentCode').onkeydown = event => {
        if (event.key === 'Enter' && event.shiftKey && !event.ctrlKey && !event.metaKey && !event.altKey && !event.isComposing) {
            event.preventDefault();
            if (!event.repeat && !button.disabled) button.click();
        }
    };
    const traceButton = document.createElement('button');
    window.pygroundAutocomplete?.attach(experimentEditor);
    window.pygroundEditor?.attach(experimentEditor);
    traceButton.textContent = 'Step through code';
    button.after(traceButton);
    traceButton.onclick = async () => {
        const code = document.getElementById('experimentCode').value;
        const output = document.getElementById('experimentOutput');
        traceButton.disabled = true;
        button.disabled = true;
        document.getElementById("traceControls")?.remove();
        output.textContent = 'Recording Python steps…';
        try {
            const wrapper = 'import sys, json, contextlib, io\n_steps = []\ndef _trace(frame, event, arg):\n    if frame.f_code.co_filename == "lesson.py" and event == "line":\n        if len(_steps) >= 200:\n            raise RuntimeError("Trace limit reached. Use a shorter example.")\n        _steps.append({"line": frame.f_lineno, "variables": {k: repr(v)[:200] for k,v in frame.f_locals.items() if not k.startswith("_")}})\n    return _trace\n_capture = io.StringIO()\n_error = None\ntry:\n    sys.settrace(_trace)\n    with contextlib.redirect_stdout(_capture):\n        exec(compile(' + JSON.stringify(code) + ', "lesson.py", "exec"), {})\nexcept BaseException as error:\n    _error = type(error).__name__ + ": " + str(error)\nfinally:\n    sys.settrace(None)\nprint(json.dumps({"steps": _steps, "output": _capture.getvalue(), "error": _error}))';
            const result = await runExperiment(wrapper, true);
            if (result.error) throw Error(result.error);
            const trace = JSON.parse(result.output);
            let index = 0;
            const lines = code.split('\n');
            const show = () => {
                const step = trace.steps[index];
                if (!step) {
                    output.textContent = (trace.error || 'Execution finished.') + '\n\nOutput\n' + trace.output;
                    return;
                }
                const previous = trace.steps[index-1]?.variables || {};
                output.innerHTML = '<span>Before line '+step.line+' · Step '+(index+1)+' of '+trace.steps.length+'</span>\n'
                    + lines.map((line,i)=>i+1===step.line?'<mark>'+esc((i+1)+' '+line)+'</mark>':esc((i+1)+' '+line)).join('\n')
                    + '\n\nVariables\n' + Object.entries(step.variables).map(([name,value])=>previous[name]!==value?'<mark>'+esc(name+' = '+value)+'</mark>':esc(name+' = '+value)).join('\n')
                    + (trace.error?'\n\n'+esc(trace.error):'');
            };
            let controls = document.getElementById('traceControls');
            if (controls) controls.remove();
            controls = document.createElement('div'); controls.id = 'traceControls';
            for (const [label,delta] of [['Previous step',-1],['Next step',1]]) {
                const control = document.createElement('button');control.textContent=label;
                control.onclick=()=>{index=Math.max(0,Math.min(trace.steps.length,index+delta));show();};
                controls.append(control);
            }
            output.before(controls);show();
        } catch(error) {output.textContent=error.message;}
        finally {traceButton.disabled=false;button.disabled=false;}
    };
    button.onclick = async () => {
        const output = document.getElementById('experimentOutput');
        const code = document.getElementById('experimentCode').value;
        const prediction = document.getElementById('prediction').value;
        button.disabled = true; traceButton.disabled = true; document.getElementById('traceControls')?.remove(); output.textContent = /\b(pandas|sklearn)\b/.test(code) ? 'Loading Python science packages, then running your code…' : 'Running Python…';
        try {
            const result = await runExperiment(code);
            output.textContent = result.error || (result.output || '(No printed output)') + (prediction ? '\n\n' + (prediction.trimEnd() === result.output.trimEnd() ? 'Your prediction matches.' : 'Compare your prediction with the output above. Trace each statement and try again.') : '');
        } catch(error) {output.textContent = error.message;}
        finally {button.disabled = false;traceButton.disabled = false;}
    };
}
function addTheoryExperiment(topic, level) {
    const guide = theory[topic];
    const stage = guide.stages[level === 'advanced' ? 1 : level === 'expert' ? 2 : 0];
    document.querySelector('.chapter').insertAdjacentHTML('beforeend',experimentMarkup(stage.code));
    bindExperiment();
}
const movieData = 'title,genre,rating\nOrbit,Science fiction,4.8\nHomeward,Drama,4.2\nMoon Garden,Science fiction,4.5\nSmall Joys,Comedy,4.1\nMissing Score,Drama,\nOrbit,Science fiction,4.8\n';
const movieSetup = 'import csv\nfrom io import StringIO\n\ndata = ' + JSON.stringify(movieData) + '\nrows = list(csv.DictReader(StringIO(data)))\n';
const cleanMovies = '\nmovies = []\nseen = set()\nfor row in rows:\n    if not row["rating"] or row["title"] in seen:\n        continue\n    seen.add(row["title"])\n    movies.append({**row, "rating": float(row["rating"])})\n';
const recommendMovies = '\ndef recommend(genre, limit=2):\n    candidates = [m for m in movies if m["genre"] == genre]\n    return sorted(candidates, key=lambda m: m["rating"], reverse=True)[:limit]\n';
const movieStages = [
    ['Read a movie dataset', 'A CSV stores one record per line. DictReader uses the header as dictionary keys. Run this example, then print only the title of the first movie. Ratings arrive as strings.', movieSetup+'print(rows[0])\nprint(len(rows))'],
    ['Clean the data', 'Missing ratings cannot be compared numerically. This pipeline skips missing ratings, converts valid ratings to float, and removes repeated titles. Add a new movie to the CSV and observe the result. Extend the code to handle an invalid rating such as unknown with try and except.', movieSetup+cleanMovies+'print(movies)\nprint(len(movies))'],
    ['Explore the ratings', 'Calculate the mean rating within each genre. Ask whether one highly rated movie is enough evidence to recommend a whole genre. Add another drama and observe how its average changes. A pandas equivalent uses DataFrame(movies).groupby("genre")["rating"].mean().', movieSetup+cleanMovies+'\nfrom collections import defaultdict\ngroups = defaultdict(list)\nfor movie in movies:\n    groups[movie["genre"]].append(movie["rating"])\nfor genre, scores in groups.items():\n    print(genre, round(sum(scores) / len(scores), 2))'],
    ['Build a recommendation baseline', 'Filter by a preferred genre and rank by rating. This provides a baseline to evaluate before training a model. Try an unknown genre and a limit of zero. For an ML extension, collect user ratings, hold out some ratings for evaluation, and compare a learned ranking with this baseline.', movieSetup+cleanMovies+recommendMovies+'\nprint(recommend("Science fiction"))'],
    ['Give an agent a recommendation tool', 'An agent can ask a tool for structured results. Here an explicit tool request is validated and dispatched to the recommender. Change the requested genre. Try an unsupported tool name and observe the error. This runnable example uses a deterministic request. Connecting an LLM requires a model service or a locally running model and a server that keeps credentials private.', movieSetup+cleanMovies+recommendMovies+'\ndef dispatch(request):\n    if request["tool"] != "recommend":\n        raise ValueError("Unsupported tool")\n    genre = request["arguments"]["genre"]\n    if not isinstance(genre, str):\n        raise TypeError("genre must be a string")\n    return recommend(genre)\n\nrequest = {"tool": "recommend", "arguments": {"genre": "Drama"}}\nprint(dispatch(request))']
];
movieStages.push(
    ['Analyze with pandas', 'Load the same movie CSV into a DataFrame, convert ratings, remove missing and duplicate records, and group by genre. Change the data and compare the averages. This stage downloads Python science packages on first use and needs an internet connection.', movieSetup + '\nimport pandas as pd\nframe = pd.DataFrame(rows)\nframe["rating"] = pd.to_numeric(frame["rating"], errors="coerce")\nframe = frame.dropna(subset=["rating"]).drop_duplicates("title")\nprint(frame.groupby("genre")["rating"].agg(["mean", "count"]))'],
    ['Train and evaluate a model', 'Fit a genre-based rating predictor. Hold out one movie before training and compare the prediction with its actual rating and a mean-rating baseline. The tiny dataset demonstrates the workflow. A useful recommender needs substantially more user ratings and evaluation data. Science packages require an internet connection.', movieSetup + cleanMovies + '\nimport pandas as pd\nfrom sklearn.compose import ColumnTransformer\nfrom sklearn.preprocessing import OneHotEncoder\nfrom sklearn.pipeline import make_pipeline\nfrom sklearn.linear_model import Ridge\nframe = pd.DataFrame(movies)\ntrain = frame.iloc[1:]\ntest = frame.iloc[:1]\nfeatures = ColumnTransformer([("genre", OneHotEncoder(handle_unknown="ignore", sparse_output=False), ["genre"])])\nmodel = make_pipeline(features, Ridge(alpha=1.0))\nmodel.fit(train[["genre"]], train["rating"])\nprediction = model.predict(test[["genre"]])[0]\nactual = test["rating"].iloc[0]\nprint("Predicted rating", round(prediction, 3))\nprint("Actual rating", actual)\nprint("Model absolute error", round(abs(prediction - actual), 3))\nprint("Baseline absolute error", round(abs(train["rating"].mean() - actual), 3))']
);
function projectView(index) {
    index = Math.max(0,Math.min(movieStages.length-1,index));
    const [title, explanation, code] = movieStages[index];
    app.innerHTML = toolbar() + '<section class="library box reader"><div class="body"><h1>Build a movie recommendation assistant</h1><p>Carry one dataset from Python basics through analysis, recommendation and agent tools.</p><nav class="studyLinks">'+movieStages.map((s,i)=>'<a href="#project/'+i+'" '+(i===index?'aria-current="page"':'')+'>'+esc(s[0])+'</a>').join('')+'</nav><h2>'+esc(title)+'</h2><p>'+esc(explanation)+'</p>'+experimentMarkup(code)+'<button id="downloadProject">Download Python script</button></div></section>';
    bindExperiment();
    document.getElementById('downloadProject').onclick = () => {
        const url = URL.createObjectURL(new Blob([document.getElementById('experimentCode').value],{type:'text/x-python'}));
        const link = document.createElement('a');link.href=url;link.download='movie-assistant.py';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    };
}
