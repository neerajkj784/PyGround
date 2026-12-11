const {test}=require('node:test');
const assert=require('node:assert/strict');
const {edit,tokens}=require('../src/editor.js');
const run=(code,start,key,end=start,shift=false)=>{const c=edit(code,start,end,key,shift);return c?{code:c.move?code:code.slice(0,c.start)+c.text+code.slice(c.end),caret:c.caret,end:c.selection}:null;};
test('pairs wrap selections, skip closers and avoid strings/comments',()=>{
    assert.deepEqual(run('',0,'('),{code:'()',caret:1,end:1});
    assert.deepEqual(run('name',0,'"',4),{code:'"name"',caret:1,end:5});
    assert.deepEqual(run('()',1,')'),{code:'()',caret:2,end:2});
    assert.equal(run('# hi',4,'('),null);
    assert.equal(run('"hello',6,'('),null);
    assert.equal(run('"hello\\',7,'"'),null);
    assert.deepEqual(run('()',1,'Backspace'),{code:'',caret:0,end:0});
});
test('Enter indents Python blocks, preserves levels and splits bracket pairs',()=>{
    assert.equal(run('if True:',8,'Enter').code,'if True:\n    ');
    assert.equal(run('    for x in xs: # loop',23,'Enter').code,'    for x in xs: # loop\n        ');
    assert.equal(run('    print(x)',12,'Enter').code,'    print(x)\n    ');
    assert.deepEqual(run('items = []',9,'Enter'),{code:'items = [\n    \n]',caret:14,end:14});
    assert.equal(run('text = "hello:"',15,'Enter').code,'text = "hello:"\n');
});
test('Tab and Shift+Tab indent selections; Backspace removes one indent level',()=>{
    assert.equal(run('x\ny',0,'Tab',3).code,'    x\n    y');
    assert.equal(run('    x\n    y',0,'Tab',11,true).code,'x\ny');
    assert.equal(run('    x',4,'Tab',4,true).code,'x');
    assert.equal(run('      ',6,'Backspace').code,'    ');
});
test('highlighting distinguishes Python tokens without interpreting markup',()=>{
    const ts=tokens('def greet():\n    print("<b>hello</b>", 42) # note');
    assert.equal(ts.find(t=>t.text==='def').kind,'keyword');
    assert.equal(ts.find(t=>t.text==='greet').kind,'definition');
    assert.equal(ts.find(t=>t.text==='print').kind,'builtin');
    assert.equal(ts.find(t=>t.text==='42').kind,'number');
    assert.equal(ts.find(t=>t.text==='# note').kind,'comment');
    assert.equal(ts.find(t=>t.text==='"<b>hello</b>"').kind,'string');
    assert.equal(tokens('"""hello\nworld"""')[0].kind,'string');
});

