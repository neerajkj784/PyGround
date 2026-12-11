(() => {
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
            const instance = new Worker(url);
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
                if (data.error) return fail(data.error);
                if (data.ready) {
                    clearTimeout(timer);
                    isReady = true;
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
                const timer = setTimeout(() => fail('The execution time limit was reached. Check whether a loop can finish.'), executionLimit);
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
    return {run, warm: () => start().catch(() => {}), get isReady() { return isReady; }};
}
window.pygroundRunner = createRunner("./src/workers/python-worker.js?v=startup-3",45000,5000);
window.pygroundScienceRunner = createRunner("./src/workers/science-worker.js?v=audit-1",120000,20000);
// Begin while the learner reads the landing page or chooses a topic. Science
// packages remain on demand; ordinary Python does not need those downloads.
window.pygroundRunner.warm();
})();
