/* Each extension combines one topic operation with a new input/output contract.
   Source cases supply independent expected values. Expand full suites on submit. */
(() => {
    const activities = [
        {
            title: 'Boundary observations', level: 'Easy', args: 'calls',
            task: 'Evaluate only the first and last calls. Return their results in order. For one call return one result, and for no calls return an empty list.',
            hint: 'Handle lengths zero and one before indexing the two ends.',
            body: 'if len(calls) < 2:\n    return [compute(*call) for call in calls]\nreturn [compute(*calls[0]), compute(*calls[-1])]',
            example(rows) {
                return [[rows.map(r => r.args)], (rows.length > 1 ? [rows[0], rows.at(-1)] : rows).map(r => r.expected)];
            }
        },
        {
            title: 'Periodic sampling', level: 'Easy', args: 'calls, offset, stride',
            task: 'Starting at the nonnegative offset, evaluate every stride-th call. Return the sampled results in order. The stride is positive.',
            hint: 'Python slices take a start, stop and step. An omitted stop means continue to the end.',
            body: 'return [compute(*call) for call in calls[offset::stride]]',
            example(rows, i) {
                const offset = i % 4, stride = 1 + i % 3;
                return [[rows.map(r => r.args), offset, stride], rows.filter((_, n) => n >= offset && (n-offset)%stride === 0).map(r => r.expected)];
            }
        },
        {
            title: 'Round-robin channels', level: 'Medium', args: 'calls, channels',
            task: 'Distribute calls cyclically across the given positive number of channels, starting at channel zero. Return one list of computed results per channel, including empty channels.',
            hint: 'The remainder of the call index divided by the channel count identifies its destination.',
            body: 'out = [[] for _ in range(channels)]\nfor index, call in enumerate(calls):\n    out[index % channels].append(compute(*call))\nreturn out',
            example(rows, i) {
                const channels = 1 + i % 5;
                const groups = Array.from({length:channels}, (_, k) => rows.filter((_, n) => n % channels === k).map(r => r.expected));
                return [[rows.map(r => r.args), channels], groups];
            }
        },
        {
            title: 'Replay an undo log', level: 'Medium', args: 'events',
            task: 'Each event is either an argument list to evaluate and append, or None to undo the most recent surviving result. Ignore undo on an empty history. Return the surviving results in insertion order.',
            hint: 'Keep a stack. A None event removes at most one entry.',
            body: 'history = []\nfor event in events:\n    if event is not None:\n        history.append(compute(*event))\n    elif history:\n        history.pop()\nreturn history',
            example(rows, i) {
                const events = i % 2 ? [null] : [], surviving = [];
                rows.forEach((row, n) => {
                    events.push(row.args);
                    surviving.push(row.expected);
                    if ((i+n)%3 === 0) { events.push(null); surviving.pop(); }
                });
                return [[events], surviving];
            }
        },
        {
            title: 'Branching revision history', level: 'Hard', args: 'revisions, queries',
            task: 'Version zero is an empty history. Each [parent, call] creates the next numbered version by copying that earlier version and appending the call result. Return the history for each queried version, in query order. A branch must never change its parent or siblings.',
            hint: 'Store each version as a parent pointer plus one result. Walk backward from a query and reverse the collected results.',
            body: 'versions = [(None, None)]\nfor parent, call in revisions:\n    versions.append((parent, compute(*call)))\nanswer = []\nfor version in queries:\n    path = []\n    while version:\n        version, value = versions[version]\n        path.append(value)\n    answer.append(path[::-1])\nreturn answer',
            example(rows, i, visible = false) {
                const histories = [[]], revisions = [];
                rows.forEach((row, n) => {
                    const parent = visible ? Math.min(n, 1) : (i%3 === 0 ? n : (i+n*3) % (n+1));
                    revisions.push([parent, row.args]);
                    histories.push([...histories[parent], row.expected]);
                });
                const queries = visible ? [3, 0, 2, 3] : (i%9 === 0 ? [] : [rows.length, 0, Math.floor(rows.length/2), rows.length]);
                return [[revisions, queries], queries.map(n => histories[n])];
            }
        }
    ];
    function literal(value) {
        if (value === null) return 'None';
        if (typeof value === 'boolean') return value ? 'True' : 'False';
        if (Array.isArray(value)) return '[' + value.map(literal).join(', ') + ']';
        if (typeof value === 'object') return '{' + Object.entries(value).map(([k,v]) => literal(k)+': '+literal(v)).join(', ') + '}';
        return JSON.stringify(value);
    }
    function formatExample(test) {
        return {
            ...test,
            call: 'solve(' + test.args.map(literal).join(', ') + ')',
            expected_text: literal(test.expected)
        };
    }
    function expand(topics) {
        const result = [];
        const topicIds = [...new Set(topics.map(q => q.topic))];
        let id = Math.max(...topics.map(q => q.id));
        for (const topic of topicIds) {
            const originals = topics.filter(q => q.topic === topic && q.number <= 39 && q.number % 2 === 1);
            let number = 100;
            for (const activity of activities) {
                for (const base of originals) {
                    function test(i, visible = false) {
                        const length = i === 1 ? 0 : i === 0 ? 3 : 1 + i % 7;
                        const rows = Array.from({length}, (_, n) => base.cases[(i+n*7)%base.cases.length]);
                        const [args, expected] = activity.example(rows, i, visible);
                        return {args,expected};
                    }
                    // Keep the teaching example separate from the unchanged grading cases.
                    const sample = formatExample(test(0, true));
                    result.push({
                        id:++id, topic, number:++number, track:base.track,
                        title:base.title+' · '+activity.title, args:activity.args,
                        difficulty:activity.level === 'Easy' ? base.difficulty : activity.level,
                        task:'For each call, use this rule: '+base.task+' Each call contains the arguments ('+base.args+') in that order. '+activity.task,
                        lesson:activity.hint, sample, caseCount:50,
                        solution:'def compute('+base.args+'):\n'+base.solution.split('\n').map(line=>'    '+line).join('\n')+'\n\n'+activity.body,
                        get cases() {return Array.from({length:50}, (_, i) => i === 0 ? formatExample(test(i)) : test(i));}
                    });
                }
            }
        }
        return result;
    }
    if (typeof module !== 'undefined') module.exports = expand;
    else window.expandTopicQuestions = expand;
})();
