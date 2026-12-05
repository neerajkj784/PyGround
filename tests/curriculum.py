import collections
import json
import pathlib
import re

root = pathlib.Path(__file__).resolve().parents[1]
source = (root / 'src/workers/python-worker.js').read_text(encoding='utf-8')
grader = re.search(r'py\.runPython\(("(?:[^"\\]|\\.)*")\);', source)
scope = {}
exec(json.loads(grader.group(1)), scope)
questions = sum([json.loads((root / 'curriculum' / name).read_text(encoding='utf-8'))
                 for name in ['lessons.json', 'topics.json']], [])
assert len(questions) == 2300
assert [q['id'] for q in questions] == list(range(1, 2301))
counts = collections.Counter(q['topic'] for q in questions if q.get('topic'))
assert len(counts) == 22 and set(counts.values()) == {100}
total = 0
for question in questions:
    cases = question['cases']
    # Fixed-output introduction and a boolean context-manager exercise exhaust their input domains.
    minimum = {1: 1, 1150: 2}.get(question['id'], 50)
    assert len(cases) >= minimum, question['id']
    assert len({json.dumps(c['args'], sort_keys=True) for c in cases}) == len(cases), question['id']
    code = question['solution'] if question['id'] == 1 else (
        'def solve(' + question['args'] + '):\n' +
        '\n'.join('    ' + line for line in question['solution'].split('\n')))
    results = json.loads(scope['check']({'day': question['id'], 'code': code, 'cases': cases}))
    assert all(row['passed'] for row in results), (question['id'], results)
    total += len(cases)
for topic in counts:
    assert {q['difficulty'] for q in questions if q.get('topic') == topic} == {'Easy','Medium','Hard'}
print(f'Passed {len(questions)} reference solutions and {total} test cases')
