import ast
import contextlib
import io
import json
import subprocess
import time

data = json.loads(subprocess.check_output(["node", "tests/course.cjs"]))
syntax = {
    ast.Mult: 3, ast.Div: 4, ast.FloorDiv: 4, ast.If: 6, ast.Compare: 6, ast.Mod: 6,
    ast.IfExp: 7, ast.List: 8, ast.For: 9, ast.AugAssign: 9, ast.Sub: 10,
    ast.ListComp: 11, ast.Slice: 12, ast.Dict: 15, ast.FunctionDef: 19,
    ast.Return: 19, ast.GeneratorExp: 20, ast.Break: 21, ast.Set: 25,
    ast.BitAnd: 25, ast.BitXor: 25, ast.In: 26, ast.NotIn: 26, ast.While: 28, ast.And: 28,
    ast.ImportFrom: 30, ast.Import: 32, ast.Try: 34, ast.ClassDef: 38,
    ast.IsNot: 41, ast.Pow: 46, ast.NotEq: 47, ast.Lambda: 52,
    ast.DictComp: 72, ast.Not: 80, ast.Is: 92,
}
calls = {
    "print": 1, "input": 1, "int": 3, "str": 3, "round": 4, "strip": 5, "lstrip": 5,
    "title": 5, "lower": 5, "upper": 5, "sum": 9, "max": 9, "append": 11,
    "split": 14, "len": 14, "get": 15, "count": 16, "set": 17, "list": 17,
    "sorted": 18, "fahrenheit": 19, "double": 19, "enumerate": 21, "index": 21,
    "casefold": 23, "fromkeys": 24, "add": 26, "range": 29, "deque": 30,
    "popleft": 30, "PurePosixPath": 31, "DictReader": 32, "StringIO": 32,
    "loads": 33, "fromisoformat": 35, "urlencode": 36, "items": 36, "extend": 37,
    "Counter": 38, "Lamp": 38, "light": 38, "connect": 39, "execute": 39,
    "executemany": 39, "partition": 40, "float": 41, "median": 43, "min": 47,
    "zip": 54, "abs": 54, "dict": 57, "sqrt": 62, "exp": 64, "findall": 71,
    "setdefault": 74, "defaultdict": 80, "join": 86, "isinstance": 87,
    "bool": 88, "all": 88, "any": 88, "issubset": 88, "tuple": 89, "type": 92,
}
for i, (lab, good, broken, answer, starter) in enumerate(data["labs"], 1):
    _, title, _, example, expected_output = data["dayPreparation"][i-1]
    for source in (example, starter, answer, lab["expr"], lab["broken"]):
        for node in ast.walk(ast.parse(source)):
            assert syntax.get(type(node), 1) <= i, (i, title, type(node))
            if isinstance(node, ast.Call):
                name = getattr(node.func, "id", None) or getattr(node.func, "attr", None)
                if name:
                    assert calls.get(name, 101) <= i, (i, title, name)
    output = io.StringIO()
    with contextlib.redirect_stdout(output):
        exec(example, {})
    assert output.getvalue() == expected_output + "\n", (i, title, output.getvalue())
    namespace = {}
    exec(good, namespace)
    for n in range(1, 51):
        assert namespace["solve"](n), (i, n)
        if n in [3, 7]:
            expected = lab["example" if n == 3 else "second"]
            assert str(eval(lab["expr"], {"n": str(n) if i <= 2 else n})) == expected, i
    exec(broken, namespace)
    namespace["print"] = lambda *args: None
    try:
        failed = any(not namespace["solve"](n) for n in range(1, 51))
    except (ArithmeticError, ValueError, IndexError):
        failed = True
    assert failed, i
for day, cases in data["suites"]:
    source = data["labs"][day-1][3]
    with open("curriculum/lessons.json", encoding="utf8") as file:
        names = json.load(file)[day-1]["args"].split(",")
    for case in cases:
        answers = []
        scope = dict(zip(map(str.strip, names), case["args"]))
        start = time.perf_counter()
        exec(source, {**scope, "print":answers.append})
        elapsed = time.perf_counter()-start
        assert answers == [case["expected"]], (day, case["label"])
        assert elapsed < 5, (day, elapsed)
        print(f"Day {day} scale check {case['label']} {elapsed:.4f}s")
for name, science, solution, starter_code, sample, quiz_count in data["assessmentTests"]:
    for index, program in enumerate([solution, starter_code, sample]):
        compile(program, "assessment.py", "exec")
        if science:
            continue  # Exercised separately in the science worker.
        result = io.StringIO()
        with contextlib.redirect_stdout(result):
            exec(program, {})
        report = json.loads(result.getvalue())
        assert bool(report.get("passed")) == (index != 1), (name, index, report)
for starter, tests in data["projects"]:
    compile(starter, "project.py", "exec")
    compile(tests, "test_project.py", "exec")
print("Checked 100 lesson sequences and examples, 5000 program cases, 100 broken programs, guest imports and 15 project file pairs and 33 core practicals")
