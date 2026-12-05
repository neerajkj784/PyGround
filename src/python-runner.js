(() => {
    let worker;
    let ready;
    let queue = Promise.resolve();
    function reset() {
        worker?.terminate();
        worker = undefined;
        ready = undefined;
    }
    function start() {
        if (ready) return ready;
        ready = new Promise((resolve, reject) => {
            const instance = new Worker('./src/workers/python-worker.js');
            worker = instance;
            const timer = setTimeout(() => {
                reset();
                reject(Error('Python could not start within 45 seconds. Check your connection and retry.'));
            }, 45000);
            const fail = message => {
                clearTimeout(timer);
                reset();
                reject(Error(message));
            };
            instance.onerror = event => fail(event.message || 'Python could not start.');
            instance.onmessage = ({data}) => {
                if (data.error) return fail(data.error);
                if (data.ready) {
                    clearTimeout(timer);
                    resolve(instance);
                }
            };
        });
        return ready;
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
                const timer = setTimeout(() => fail('The five-second run limit was reached. Check whether a loop can finish.'), 5000);
                instance.onerror = event => fail(event.message || 'Python stopped unexpectedly.');
                instance.onmessage = ({data}) => {
                    if (data.error) return fail(data.error);
                    clearTimeout(timer);
                    resolve(data.results);
                };
                try { instance.postMessage(payload); }
                catch (error) { fail(error.message); }
            });
        });
        queue = result.catch(() => {});
        return result;
    }
    window.pygroundRunner = {run, warm: () => start().catch(() => {})};
})();
