"""Exercise the browser-facing solutions, including generated examples and empty results."""
import contextlib
import io
import json
import subprocess
import sys
from pathlib import Path

folder=Path(sys.argv[1]).resolve()
child=subprocess.Popen(["node","-e",r"""
global.window={};
require('./src/programs.js');
const root=process.argv[1], fs=require('fs');
let seen=new Set();
for(const item of JSON.parse(fs.readFileSync(root+'/applied.json','utf8'))){
    if(seen.has(item.file))continue;
    seen.add(item.file);
    const pack=JSON.parse(fs.readFileSync(root+'/'+item.file,'utf8'));
    for(let q of pack.questions){
        const solution=window.programs.answer(q);
        console.log(JSON.stringify([q.id,solution,pack.inputs,q.outputs]));
    }
}
""",str(folder)],stdout=subprocess.PIPE,encoding="utf8")
total=0
for line in child.stdout:
    key,script,fixtures,expected=json.loads(line)
    compiled=compile(script,"reference.py","exec")
    assert key==4501+total and len(fixtures)==len(expected)==50
    for index,(rows,answer) in enumerate(zip(fixtures,expected)):
        result=[]
        exec(compiled,{'rows':rows,'print':result.append})
        assert result==[answer],(key,index,result,answer)
    total+=1
assert child.wait()==0 and total==4140
print("Passed",total*50,"new problem checks")
