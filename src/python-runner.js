(() => {
// Download only fixed distribution files. Never proxy requests from learner code.
async function runtimeBundle(url,signal){
    const base=new URL('./src/workers/runtime-v0.27.7/',location.href);
    const science=url.includes('science-worker');
    const read=async path=>{
        const response=await fetch(path,{signal,credentials:'omit'});
        if(!response.ok)throw Error('Python package unavailable. Check your connection and retry.');
        return response;
    };
    const getText=async path=>(await read(path)).text();
    const assets=Object.create(null);
    const asset=async (name,entry)=>{
        if(!/^[\w.+-]+$/.test(name))throw Error('Invalid runtime file');
        const local=new URL(name,base);
        let response=await fetch(local,{signal,credentials:'omit'});
        if(!response.ok && science && entry){
            response=await read('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'+name);
        }
        if(!response.ok)throw Error('Could not download the Python runtime.');
        const bytes=await response.arrayBuffer();
        if(entry){
            const digest=await crypto.subtle.digest('SHA-256',bytes);
            const hex=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
            if(hex!==entry.sha256)throw Error('The Python package integrity check failed.');
        }
        assets[name]=bytes;
    };
    const packages=async()=>{
        await asset('pyodide-lock.json');
        const lock=JSON.parse(new TextDecoder().decode(assets['pyodide-lock.json'])).packages;
        const needed=new Set();
        function add(name){
            if(needed.has(name))return;
            needed.add(name);
            lock[name].depends.forEach(add);
        }
        (science?['scikit-learn','pandas']:['sqlite3']).forEach(add);
        await Promise.all([...needed].map(key=>asset(lock[key].file_name,lock[key])));
    };
    let [source]=await Promise.all([getText(url),packages(),asset('python_stdlib.zip'),asset('pyodide.asm.wasm')]);
    if(science && source.startsWith('importScripts(')){
        const core=await getText('./src/workers/python-worker.js');
        source=core.slice(0,core.lastIndexOf('(async () => {'))+source.slice(source.indexOf('\n'))
            .replace('loadPyodide()', 'loadPyodide({indexURL:"https://runtime.invalid/"})');
    }
    source=source.replace('new URL("./runtime-v0.27.7/",self.location.href).href','"https://runtime.invalid/"');
    const bootstrap=String.raw`
const runtimeFiles=new Promise(resolve=>{
    self.onmessage=({data})=>{self.onmessage=null;resolve(data)};
});
self.fetch=async input=>{
        const files=await runtimeFiles;
        const name=new URL(input.url||input).pathname.slice(1);
        if(!Object.hasOwn(files,name))throw Error('Only bundled Python packages are available.');
        return new Response(files[name],{headers:{'Content-Type':name.endsWith('.wasm')?'application/wasm':'application/octet-stream'}});
    };
`;
    return {source:bootstrap+source,assets};
}
function isolatedWorker(url){
    const frame=document.createElement('iframe');
    frame.hidden=true;
    frame.title='Isolated Python interpreter';
    frame.setAttribute('sandbox','allow-scripts');
    frame.setAttribute('referrerpolicy','no-referrer');
    const channel=new MessageChannel();
    const controller=new AbortController();
    const client={
        postMessage:data=>channel.port1.postMessage(data),
        terminate(){
            controller.abort();
            channel.port1.close();
            frame.remove();
        }
    };
    channel.port1.onmessage=e=>client.onmessage?.(e);
    channel.port1.onmessageerror=()=>client.onerror?.({message:'Unreadable Python result.'});
    const loaded=new Promise(resolve=>frame.addEventListener('load',resolve,{once:true}));
    frame.src='./src/runtime.html';
    document.body.append(frame);
    Promise.all([loaded,runtimeBundle(url,controller.signal)]).then(([,bundle])=>{
        if(controller.signal.aborted)return;
        frame.contentWindow.postMessage('pyground-runtime','*',[channel.port2]);
        channel.port1.postMessage(bundle,Object.values(bundle.assets));
    }).catch(error=>{
        if(!controller.signal.aborted)client.onerror?.(error);
    });
    return client;
}
function createRunner(url, startupLimit, executionLimit) {
    let worker;
    let ready;
    let isReady = false;
    let queue = Promise.resolve();
    function reset() {
        worker?.terminate();
        worker = undefined;
        ready = undefined;
        isReady = false;
    }
    function start() {
        if (ready) return ready;
        ready = new Promise((resolve, reject) => {
            const instance = typeof document==="undefined" ? new Worker(url) : isolatedWorker(url);
            worker = instance;
            const timer = setTimeout(() => {
                reset();
                reject(Error('Python could not start within ' + startupLimit / 1000 + ' seconds. Check your connection and retry.'));
            }, startupLimit);
            const fail = message => {
                clearTimeout(timer);
                reset();
                reject(Error(message));
            };
            instance.onerror = event => fail(event.message || 'Python could not start.');
            instance.onmessage = ({data}) => {
                if (!data || data.error) return fail(String(data?.error || 'Unexpected interpreter response.'));
                if (data.ready) {
                    clearTimeout(timer);
                    isReady = true;
                    resolve(instance);
                }
            };
        });
        const starting=ready;
        starting.catch(()=>{if(ready===starting)reset()});
        return starting;
    }
    function run(payload) {
        const result = queue.then(async () => {
            const instance = await start();
            return new Promise((resolve, reject) => {
                const fail = message => {
                    clearTimeout(timer);
                    reset();
                    reject(Error(message));
                };
                const timer = setTimeout(() => fail('The execution time limit was reached. Check whether a loop can finish.'), executionLimit);
                instance.onerror = event => fail(event.message || 'Python stopped unexpectedly.');
                instance.onmessage = ({data}) => {
                    if (!data || data.error) return fail(String(data?.error || 'Unexpected interpreter response.'));
                    clearTimeout(timer);
                    if(!Array.isArray(data?.results))return fail('Unexpected Python response. Run again.');
                    resolve(data.results);
                };
                try { instance.postMessage(payload); }
                catch (error) { fail(error.message); }
            });
        });
        queue = result.catch(() => {});
        return result;
    }
    return {run, warm: () => start().catch(() => {}), get isReady() { return isReady; }};
}
window.pygroundRunner = createRunner("./src/workers/python-worker.js?v=startup-3",45000,5000);
window.pygroundScienceRunner = createRunner("./src/workers/science-worker.js?v=audit-1",120000,20000);
// Browser routes with editors prewarm on entry. A run always starts a cold interpreter.
if(typeof document==='undefined') window.pygroundRunner.warm();
})();
