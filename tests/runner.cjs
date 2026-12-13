const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const test = require('node:test');

test('workers are reused, jobs are serialized and failures recover', async () => {
    const instances = [];
    class Worker {
        constructor(url) { this.url=url; instances.push(this); queueMicrotask(()=>this.onmessage({data:{ready:true}})); }
        terminate() { this.terminated=true; }
        postMessage(payload) {
            assert.equal(this.busy,undefined);
            this.busy=true;
            queueMicrotask(()=>{delete this.busy; this.onmessage({data:payload.fail?{error:'test failure'}:{results:[payload.value]}});});
        }
    }
    const context = {window:{},Worker,setTimeout,clearTimeout};
    vm.runInNewContext(fs.readFileSync('src/python-runner.js','utf8'),context);
    const runner=context.window.pygroundRunner;
    assert.equal(instances.length,1,'ordinary Python starts before the first Run');
    assert.equal(runner.isReady,false);
    assert.deepEqual(await Promise.all([runner.run({value:1}),runner.run({value:2})]),[[1],[2]]);
    assert.equal(instances.length,1);
    assert.equal(runner.isReady,true);
    await assert.rejects(runner.run({fail:true}),/test failure/);
    assert.equal(instances[0].terminated,true);
    assert.equal(runner.isReady,false);
    assert.deepEqual(await runner.run({value:3}),[3]);
    assert.equal(instances.length,2);
});

test('cloud save failures propagate but pending writes do not block execution', async () => {
    let rejectSave;
    let mode='pending';
    const account={save:()=>mode==='pending'?new Promise(()=>{}):Promise.reject(Error('sync denied'))};
    const context={window:{addEventListener() {},pygroundRunner:{warm(){},run:async()=>[{passed:true}]}},
        location:{hash:''},localStorage:{getItem(){return null;}},
        performance,pygroundAccount:{openProgress:async()=>account},
        fetch:async url=>({ok:true,json:async()=>url.endsWith('lessons.json')?[{id:1,cases:[{args:[],expected:''}]}]:[]})};
    vm.runInNewContext(fs.readFileSync('src/extra-questions.js','utf8'),context);
    vm.runInNewContext(fs.readFileSync('src/browser.js','utf8'),context);
    const studio=context.window.offlineStudio;
    await studio.data;
    const result=await Promise.race([studio.post('run',1,'print(1)'),new Promise((_,reject)=>{
        rejectSave=setTimeout(()=>reject(Error('Execution waited for cloud sync')),500);
    })]);
    clearTimeout(rejectSave);
    assert.equal(result.results[0].passed,true);
    mode='reject';
    await assert.rejects(studio.save(1,'print(2)'),/sync denied/);
});
