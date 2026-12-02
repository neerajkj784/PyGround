function failureAdvice(row) {
    if (row.error) {
        const tips = {SyntaxError: 'Check punctuation, quotes and the colon after a function or loop.', IndentationError: 'Indent the statements inside each function, condition and loop consistently.', NameError: 'Check the spelling of the variable and assign it a value before using it.', TypeError: 'Check the types of the values you combine and the arguments passed to the function.', IndexError: 'A list of length n has indexes from 0 to n - 1. Check empty lists too.', KeyError: 'Check that the dictionary contains this key before reading it.'};
        return tips[row.error.split(':')[0]] || 'Read the error and line number, then run the smallest input that reproduces it.';
    }
    if (row.actual === 'None') return 'Your function returned None. Use return to send the answer back to the caller. print writes to the console. A function without a return statement returns None.';
    return 'Trace this input through your code. Compare the expected value with the returned value, including its type, order and punctuation.';
}
const reviewKey = () => 'pyground-reviews-' + (window.offlineStudio?.account?.uid || 'guest');
function readReviews() {
    try { return JSON.parse(localStorage.getItem(reviewKey()) || '{}'); } catch { return {}; }
}
function scheduleReview(id, passed) {
    const records = readReviews();
    const previous = records[id];
    if (passed && !previous) return;
    const interval = passed ? Math.min(30, (previous.interval || 1) * 2) : 1;
    records[id] = {due: dayNumber() + interval, interval};
    localStorage.setItem(reviewKey(), JSON.stringify(records));
}
function reviewsView() {
    const entries = Object.entries(readReviews()).filter(([id]) => days[Number(id)-1]);
    entries.sort((a,b) => a[1].due-b[1].due);
    app.innerHTML = toolbar() + '<section class="library box"><div class="body"><h1>Your review queue</h1><p>Exercises with unsuccessful submissions return tomorrow. Successful reviews increase the interval to 2, 4, 8, 16 and 30 days. A passing submission counts toward your daily streak.</p><p>Review schedules are saved in this browser for the current account.</p>' + (entries.map(([id,r]) => '<p><a href="'+dayLink(Number(id))+'">'+esc(days[Number(id)-1].title)+'</a> · '+(r.due<=dayNumber()?'Due now':'Due in '+(r.due-dayNumber())+' days')+'</p>').join('') || '<p>Your queue is clear. Practice an exercise to get started.</p>') + '</div></section>';
}
async function runExperiment(code) {
    return new Promise((resolve,reject) => {
        const worker = new Worker('./src/workers/python-worker.js');
        let timer;
        const finish = (callback, value) => {clearTimeout(timer); worker.terminate(); callback(value);};
        timer = setTimeout(() => finish(reject, Error('Python took too long to start. Try again.')),45000);
        worker.onerror = e => finish(reject,Error(e.message || 'Python could not start.'));
        worker.onmessage = ({data}) => {
            if (data.ready) {
                clearTimeout(timer);
                timer = setTimeout(() => finish(reject,Error('Execution reached the five-second limit. Check your loops.')),5000);
                worker.postMessage({day:1,code,cases:[{args:[],expected:''}]});
            } else if (data.error) finish(reject,Error(data.error));
            else finish(resolve,data.results[0]);
        };
    });
}
function experimentMarkup(code) {
    return '<section class="experiment"><h3>Predict, edit and run</h3><label>Your predicted output<textarea id="prediction" rows="2" aria-label="Predicted output"></textarea></label><label>Python experiment<textarea id="experimentCode" rows="9" spellcheck="false" aria-label="Experiment code">'+esc(code)+'</textarea></label><button id="experimentRun">Run experiment</button><pre id="experimentOutput" role="status">Predict the output, then run the code.</pre></section>';
}
function bindExperiment() {
    const button = document.getElementById('experimentRun');
    if (!button) return;
    button.onclick = async () => {
        const output = document.getElementById('experimentOutput');
        const code = document.getElementById('experimentCode').value;
        const prediction = document.getElementById('prediction').value;
        button.disabled = true; output.textContent = 'Running Python…';
        try {
            const result = await runExperiment(code);
            output.textContent = result.error || (result.output || '(No printed output)') + (prediction ? '\n\n' + (prediction.trimEnd() === result.output.trimEnd() ? 'Your prediction matches.' : 'Compare your prediction with the output above. Trace each statement and try again.') : '');
        } catch(error) {output.textContent = error.message;}
        finally {button.disabled = false;}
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
