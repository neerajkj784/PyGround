"""Independent specification checks, separate from the reference-solution grader.

Variation oracles use deliberately simple exhaustive algorithms on the small
fixtures. They reuse the reviewed core operation, not the wrapper solution.
"""
import collections
import copy
import functools
import json
import math
import pathlib
import textwrap

ROOT = pathlib.Path(__file__).resolve().parents[1]
QUESTIONS = sum([json.loads((ROOT / 'curriculum' / name).read_text(encoding='utf-8'))
                 for name in ('lessons.json', 'topics.json')], [])


def compile_body(args, body):
    namespace = {}
    exec('def solve(' + args + '):\n' + textwrap.indent(body, '    '), namespace)
    return namespace['solve']


def same(a, b):
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        return math.isclose(a, b, rel_tol=1e-9, abs_tol=1e-9)
    if isinstance(a, list) and isinstance(b, list):
        return len(a) == len(b) and all(same(x, y) for x, y in zip(a, b))
    if isinstance(a, dict) and isinstance(b, dict):
        return a.keys() == b.keys() and all(same(a[k], b[k]) for k in a)
    return a == b


def unique(values):
    out = []
    for value in values:
        if value not in out:
            out.append(value)
    return out


def oracle(kind, args, compute):
    def results(calls):
        return [compute(*copy.deepcopy(call)) for call in calls]
    if kind == 'Compare two cases':
        return compute(*args[0]) == compute(*args[1])
    if kind == 'Check a prediction':
        return compute(*args[0]) == args[1]
    if kind == 'Replay corrections':
        calls = copy.deepcopy(args[0])
        for index, replacement in args[1]:
            calls[index] = replacement
        return results(calls)
    if kind == 'Rollback checkpoints':
        history, out = [], []
        for event in args[0]:
            if event[0] == 'apply':
                history.append(compute(*copy.deepcopy(event[1])))
            elif history:
                history.pop()
            out.append(copy.deepcopy(history[-1]) if history else None)
        return out
    xs = results(args[0])
    if kind == 'Batch conversion': return xs
    if kind == 'Select matching cases': return [i for i, x in enumerate(xs) if x == args[1]]
    if kind == 'Ragged transpose':
        return [[row[i] for row in xs if i < len(row)] for i in range(max(map(len, xs), default=0))]
    if kind == 'Rank the measurements': return [1 + len({y for y in xs if y > x}) for x in xs]
    if kind == 'Common entries': return [x for x in unique(xs[0]) if all(x in row for row in xs)] if xs else []
    if kind == 'Change between readings': return [b-a for a, b in zip(xs, xs[1:])]
    if kind == 'Running deviation': return [x-sum(xs[:i])/i if i else 0 for i, x in enumerate(xs)]
    if kind == 'Shared prefix':
        return max((xs[0][:i] for i in range(len(xs[0])+1) if all(s.startswith(xs[0][:i]) for s in xs)), key=len) if xs else ''
    if kind == 'Record breakers': return [i for i, x in enumerate(xs) if all(x > y for y in xs[:i])]
    if kind == 'Result groups': return [[i for i, x in enumerate(xs) if x == value] for value in unique(xs)]
    if kind == 'Longest response': return [i for i, x in enumerate(xs) if len(x) == max(map(len, xs))]
    if kind == 'Longest labels': return sorted({x for x in xs if len(x) == max(map(len, xs))})
    if kind == 'Stable union': return unique([x for row in xs for x in row])
    if kind == 'Key coverage': return dict(collections.Counter(k for row in xs for k in row))
    if kind == 'Record revisions': return {k: [row[k] for row in xs if k in row] for k in unique([k for row in xs for k in row])}
    if kind == 'First regression': return next((i for i in range(1, len(xs)) if xs[i-1] is True and xs[i] is False), None)
    if kind == 'Transitions': return [[i, x] for i, x in enumerate(xs) if i == 0 or x != xs[i-1]]
    if kind == 'Passing stretches':
        starts = [i for i, x in enumerate(xs) if x is True and (i == 0 or xs[i-1] is False)]
        ends = [i for i, x in enumerate(xs) if x is True and (i+1 == len(xs) or xs[i+1] is False)]
        return [list(pair) for pair in zip(starts, ends)]
    if kind == 'Sliding consensus':
        width = args[1]
        return [max(xs[i:i+width], key=xs[i:i+width].count) for i in range(len(xs)-width+1)]
    if kind == 'Bounded working set':
        windows = [(i, j) for i in range(len(xs)) for j in range(i, len(xs)) if len(unique(xs[i:j+1])) <= args[1]]
        return list(min(windows, key=lambda ij: (ij[0]-ij[1], ij[0]))) if windows else []
    ys = results(args[1])
    if kind == 'First diverging run':
        for i in range(max(len(xs), len(ys))):
            if i >= len(xs) or i >= len(ys) or xs[i] != ys[i]:
                return [i, xs[i] if i < len(xs) else None, ys[i] if i < len(ys) else None]
        return None
    if kind == 'Reconcile two batches':
        available, out = list(enumerate(ys)), []
        for i, x in enumerate(xs):
            match = next(((j, y) for j, y in available if y == x), None)
            if match is not None:
                out.append([i, match[0]])
                available.remove(match)
        return out
    if kind == 'Shortest coverage window':
        if not ys: return []
        windows = [(i, j) for i in range(len(xs)) for j in range(i, len(xs)) if all(xs[i:j+1].count(y) >= ys.count(y) for y in ys)]
        return list(min(windows, key=lambda ij: (ij[1]-ij[0], ij[0]))) if windows else []
    if kind == 'Overlapping trace matches':
        return [i for i in range(len(xs)-len(ys)+1) if xs[i:i+len(ys)] == ys]
    if kind == 'Minimum trace edits':
        @functools.lru_cache(None)
        def distance(i, j):
            if i == len(xs): return len(ys)-j
            if j == len(ys): return len(xs)-i
            return min(1+distance(i+1, j), 1+distance(i, j+1), (xs[i] != ys[j])+distance(i+1, j+1))
        return distance(0, 0)
    if kind == 'Interleaved execution':
        zs = results(args[2])
        @functools.lru_cache(None)
        def weave(i, j):
            k = i+j
            if k == len(zs): return i == len(xs) and j == len(ys)
            return ((i < len(xs) and xs[i] == zs[k] and weave(i+1, j)) or
                    (j < len(ys) and ys[j] == zs[k] and weave(i, j+1)))
        return weave(0, 0)
    raise AssertionError('Unreviewed variation: ' + kind)


def main():
    cores = {(q.get('topic'), q['title']): q for q in QUESTIONS if not q.get('topic') or ' · ' not in q['title']}
    checked, kinds = 0, set()
    for question in QUESTIONS:
        if not question.get('topic') or ' · ' not in question['title']: continue
        title, kind = question['title'].split(' · ', 1)
        core = cores[(question['topic'], title)]
        compute = compile_body(core['args'], core['solution'])
        for index, case in enumerate(question['cases']):
            expected = oracle(kind, copy.deepcopy(case['args']), compute)
            assert same(expected, case['expected']), (question['id'], index, expected, case['expected'])
            checked += 1
        kinds.add(kind)
    assert len(kinds) == 30, kinds
    # Independently derived examples for high-risk contracts; no regenerated answers.
    examples = {
        'Compose a prompt': [(['Q?', ['one', 'two']], 'Evidence:\none\ntwo\nQuestion: Q?')],
        'Temporary file round trip': [([['a', '', 'b']], 3)],
        'Parse a config literal': [(["{'x': [1, True, None]}"], {'x': [1, True, None]}),
                                 (['(1, 2)'], None), (['{1, 2}'], None), (["b'hi'"], None),
                                 (["{1: 'x'}"], None), (["{'x': (1, 2)}"], None), (['1+2j'], None)],
        'Camel to snake': [(['aÉB'], 'aé_b')],
        'Path inspector': [(['a/.profile'], ''), (['a.tar.GZ'], '.gz')],
        'Valid cross-correlation': [([[1, 2, 4], [1, -1]], [-1, -2])],
        'Rank each row': [([[3, 1, 3, -2]], [1, 3, 1, 4])],
        'Moving SQL mean': [([[3, 1, 3, -2]], [3, 2, 2, 0.5])],
        'Temperature signal': [([24.5], 'warm')],
    }
    assertions = 0
    for question in cores.values():
        if question['title'] not in examples: continue
        solve = compile_body(question['args'], question['solution'])
        for args, expected in examples[question['title']]:
            assert same(solve(*copy.deepcopy(args)), expected), (question['id'], args)
            assertions += 1
    print(f'Editorial checks passed: {checked} variation fixtures across {len(kinds)} templates; {assertions} independent core examples')


if __name__ == '__main__':
    main()
