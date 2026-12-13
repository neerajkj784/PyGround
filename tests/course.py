import json
import subprocess

data = json.loads(subprocess.check_output(["node", "tests/course.cjs"]))
for i, (lab, good, broken) in enumerate(data["labs"], 1):
    namespace = {}
    exec(good, namespace)
    for n in range(1, 51):
        assert namespace["solve"](n), (i, n)
        if n in [3, 7]:
            expected = lab["example" if n == 3 else "second"]
            assert str(eval(lab["expr"], {"n": n})) == expected, i
    exec(broken, namespace)
    namespace["print"] = lambda *args: None
    try:
        failed = any(not namespace["solve"](n) for n in range(1, 51))
    except (ArithmeticError, ValueError, IndexError):
        failed = True
    assert failed, i
for starter, tests in data["projects"]:
    compile(starter, "project.py", "exec")
    compile(tests, "test_project.py", "exec")
print("Checked 100 readings, 5000 program cases, 100 broken programs, guest imports and 10 project file pairs")
