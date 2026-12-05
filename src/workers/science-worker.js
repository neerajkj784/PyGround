importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js');
(async () => {
    try {
        const py = await loadPyodide();
        await py.loadPackage(['pandas', 'scikit-learn']);
        self.onmessage = async ({data}) => {
            let output = '';
            py.setStdout({batched: text => { output = (output + text + '\n').slice(0, 1000000); }});
            try {
                await py.runPythonAsync(data.code);
                self.postMessage({results:[{output}]});
            } catch(error) { self.postMessage({error:String(error)}); }
        };
        self.postMessage({ready:true});
    } catch(error) { self.postMessage({error:String(error)}); }
})();
