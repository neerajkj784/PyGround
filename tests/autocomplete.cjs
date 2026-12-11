const {test}=require('node:test');
const assert=require('node:assert/strict');
const {suggest}=require('../src/autocomplete.js');
test('Python suggestions cover builtins, names and imported module aliases',()=>{
    assert.ok(suggest('pri',3).items.some(x=>x.name==='print'));
    const code='customer_total = 4\ncustom';
    assert.equal(suggest(code,code.length).items[0].name,'customer_total');
    const alias='import numpy as np\nnp.ar';
    assert.ok(suggest(alias,alias.length).items.some(x=>x.name==='array'));
    assert.ok(suggest('values.ap',9).items.some(x=>x.name==='append'));
});
test('comments and quoted text do not trigger completions or leak words',()=>{
    for(const code of ['# pri','"pri',"'''hello\npri","'a\\\'pri"] )assert.equal(suggest(code,code.length,true),null);
    assert.equal(suggest('"secret_name"\nsecret',20),null);
    assert.equal(suggest('p',1),null);
    assert.ok(suggest('p',1,true));
});
test('completion replaces the full word when caret is in its middle',()=>{
    const result=suggest('print',3);
    assert.deepEqual([result.start,result.end],[0,5]);
    assert.ok(result.items.some(x=>x.name==='print'));
});
