// Keep variable binding and grading machinery out of the learner's editor.
(() => {
    const notes = {
        2: 'A variable gives a value a name. PyGround sets name for you. For example, when name is "Ada", print(name) displays Ada. Put words you want to keep inside quotes and leave the variable outside them. Use + to join the pieces.',
        3: 'A variable can hold a number. Python uses * for multiplication. For example, print(minutes * 2) displays twice the number of minutes.',
        7: 'Check temperatures in order with if, elif and else. Only the first matching branch runs. Print one label inside that branch.',
        9: 'Start a running total at zero. A for loop visits each deposit. Add the amount with total += amount inside the loop. Print the total once after the loop, without indentation.',
        19: 'A function names a calculation you want to reuse. In def fahrenheit(c): the name is fahrenheit and c holds one input. Indent the calculation under that line. Use return to send one converted value back. Call the function for each reading in values, then print the complete list.',
        21: 'enumerate(items) gives you an index and a value together. Record the first matching index and stop the loop with break. Print the index after the loop.',
        84: 'Number the results starting from one. Stop at the first match with break, then print the reciprocal rank. Keep the score at zero if nothing matches.'
    };
    const solutions = {
        'Even or odd': "if number % 2 == 0:\n    print('even')\nelse:\n    print('odd')",
        'Temperature signal': "if degrees < 10:\n    print('cold')\nelif degrees < 25:\n    print('warm')\nelse:\n    print('hot')",
        'Packing list': "if items:\n    print(items[0])\nelse:\n    print('empty')",
        'Café till': "bill = round(sum(prices), 2)\nif cash < bill:\n    print('short')\nelse:\n    print(round(cash - bill, 2))",
        'First match': 'answer = -1\nfor index, item in enumerate(items):\n    if item == target:\n        answer = index\n        break\nprint(answer)',
        'Pair finder': 'seen = set()\nfound = False\nfor value in values:\n    if target - value in seen:\n        found = True\n        break\n    seen.add(value)\nprint(found)',
        'Balanced brackets': "depth = 0\nfor ch in text:\n    depth += 1 if ch == '(' else -1\n    if depth < 0:\n        break\nprint(depth == 0)",
        'Graceful parsing': 'try:\n    print(int(text))\nexcept ValueError:\n    print(None)',
        'Perceptron update': 'score = sum(w*v for w,v in zip(weights,x))\nif label*score <= 0:\n    weights = [w+label*v for w,v in zip(weights,x)]\nprint(weights)',
        'Reciprocal rank': 'score = 0\nfor rank, doc in enumerate(ranked_ids, 1):\n    if doc in relevant:\n        score = 1/rank\n        break\nprint(score)',
        'Read structured output': "import json\ntry:\n    obj = json.loads(body)\nexcept ValueError:\n    obj = None\nif isinstance(obj, dict) and isinstance(obj.get('answer'), str):\n    print(obj['answer'])\nelse:\n    print(None)",
        'Plan dependencies': "done = set()\nvalid = True\nfor step in plan:\n    if not set(step['needs']).issubset(done):\n        valid = False\n        break\n    done.add(step['id'])\nprint(valid)",
        'Retry budget': "attempts = 0\nok = False\nfor success in outcomes[:limit]:\n    attempts += 1\n    if success:\n        ok = True\n        break\nprint({'attempts': attempts, 'ok': ok})"
    };
    function answer(d){
        if(d.id===1)return d.solution;
        const title=d.title.replace(/^Project · /,'');
        if(Object.hasOwn(solutions,title))return solutions[title];
        if(title==='Route planner')return 'answer = -1\n'+d.solution.replace('return distance','answer = distance\n        break').replace('return -1','print(answer)');
        const source=d.solution.trimEnd();
        const lines=source.split('\n');
        const final=lines.pop();
        if(/^return /.test(final) && (d.id===19 || !lines.some(line=>/^\s*return\b/.test(line)))){
            return [...lines,'print('+final.slice(7)+')'].join('\n');
        }
        // Some advanced question references use early exits or nested helper functions.
        return 'def calculate('+d.args+'):\n'+source.split('\n').map(s=>'    '+s).join('\n')+'\n\nprint(calculate('+d.args+'))';
    }
    function start(d){
        if(d.id===1)return '# Change the message inside the quotes.\nprint("Hi!")\n';
        if(d.id===2)return '# PyGround supplies name. Add a greeting to the output.\nprint(name)\n';
        if(d.id===19)return '# Convert one reading, then print the list of converted values.\ndef fahrenheit(c):\n    pass\n\n';
        return '# Given: '+d.args+'\n# Write your code here and print the answer.\n';
    }
    const legacy=code=>/^def\s+solve\s*\(/m.test(code||'');
    const raw=call=>call.startsWith('solve(')&&call.endsWith(')')?call.slice(6,-1):call;
    const display=(d,call)=>d.id===1?call:d.args+' = '+raw(call);
    function view(d){
        if(d.id===1)return d;
        const sample=d.sample??d.cases[0];
        return {id:d.id,args:d.args,topic:d.topic,title:d.title,solution:d.solution,
            lesson:notes[d.id]||d.lesson.replace(/\bReturn\b/g,'Print').replace(/\breturn\b/g,'print'),
            task:(d.id===19?'Define fahrenheit(c). ':'')+d.task.replace(/\bReturn\b/g,'Print').replace(/\breturn\b/g,'print'),
            sample:{...sample,call:display(d,sample.call)}};
    }
    function wrap(d,code){
        // Grade printed Python values with the existing numeric tolerance and collection checks.
        return `def solve(*values):
    import contextlib, io, copy
    stream = io.StringIO()
    printed = []
    def emit(*parts, **options):
        print(*parts, **options)
        if not options and len(parts) == 1:
            printed.append(copy.deepcopy(parts[0]))
    scope = dict(zip(${JSON.stringify(d.args.split(',').map(x=>x.trim()))}, values))
    scope.update(__name__="__main__", print=emit)
    with contextlib.redirect_stdout(stream):
        exec(compile(${JSON.stringify(code)}, "practice.py", "exec"), scope)
    text = stream.getvalue()
    if not text:
        raise ValueError("No output. Use print() to display the answer.")
    if len(printed)==1 and text==str(printed[0])+"\\n":
        return printed[0]
    return text.removesuffix("\\n")`;
    }
    window.programs={answer,start,legacy,raw,display,view,wrap};
})();
