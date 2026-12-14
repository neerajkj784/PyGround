importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js');
(async () => {
    try {
        const py = await loadPyodide();
        await py.loadPackage(['pandas', 'scikit-learn']);
        // Charge first imports to interpreter startup, before the learner's timer starts.
        await py.runPythonAsync(`
def _prepare_science():
    import pandas
    import sklearn.datasets, sklearn.model_selection, sklearn.metrics
    import sklearn.neighbors, sklearn.linear_model, sklearn.cluster, sklearn.tree
_prepare_science()
del _prepare_science
`);
        self.onmessage = async ({data}) => {
            let output = '';
            py.setStdout({batched: text => { output = (output + text + '\n').slice(0, 1000000); }});
            try {
                const scope = py.toPy({});
                try { await py.runPythonAsync(data.code, {globals:scope}); }
                finally { scope.destroy(); }
                self.postMessage({results:[{output}]});
            } catch(error) { self.postMessage({error:String(error)}); }
        };
        self.postMessage({ready:true});
    } catch(error) { self.postMessage({error:String(error)}); }
})();
