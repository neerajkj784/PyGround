import collections
import json
import pathlib
import re
import subprocess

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
# Stream the extensions so the check uses the same case factory as the browser.
script = """const expand = require('./src/extra-questions.js');
for (const q of expand(require('./curriculum/topics.json'))) console.log(JSON.stringify(q));"""
child = subprocess.Popen(['node', '-e', script], cwd=root, stdout=subprocess.PIPE,
                         text=True, encoding='utf-8')
def expanded_questions():
    for line in child.stdout:
        yield json.loads(line)
    assert child.wait() == 0
from itertools import chain
seen = collections.defaultdict(list)
total = 0
for index, question in enumerate(chain(questions, expanded_questions()), 1):
    assert question['id'] == index
    if question.get('topic'):
        seen[question['topic']].append(question['number'])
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
    if question['title'].endswith(' · Branching revision history'):
        sample = question['sample']
        revisions, queries = sample['args']
        assert [parent for parent, _ in revisions] == [0, 1, 1], question['id']
        assert queries == [3, 0, 2, 3], question['id']
        assert [len(history) for history in sample['expected']] == [2, 0, 2, 2], question['id']
        assert cases[0]['args'][1] == [] and cases[0]['expected'] == [], question['id']
        sample_results = json.loads(scope['check']({'day': question['id'], 'code': code, 'cases': [sample]}))
        assert all(row['passed'] for row in sample_results), (question['id'], sample_results)
    total += len(cases)
for topic in counts:
    assert {q['difficulty'] for q in questions if q.get('topic') == topic} == {'Easy','Medium','Hard'}
assert index == 4500 and all(numbers == list(range(1, 201)) for numbers in seen.values())
print(f'Passed {index} reference solutions and {total} test cases')
