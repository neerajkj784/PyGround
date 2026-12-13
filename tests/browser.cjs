const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
(async () => {
    const root = path.resolve(__dirname, '..');
    const generated=fs.mkdtempSync(path.join(require('os').tmpdir(),'pyground-test-'));
    require('child_process').execFileSync(process.env.PYGROUND_PYTHON||'python',['tools/applied.py',generated]);
    require('child_process').execFileSync(process.env.PYGROUND_PYTHON||'python',['tests/applied.py',generated]);
    require('child_process').execFileSync(process.env.PYGROUND_PYTHON||'python',['tests/review.py',generated],{stdio:'inherit'});
    require('child_process').execFileSync(process.env.PYGROUND_PYTHON||'python',['src/pyground_ai.py','--self-test']);
    const server = http.createServer((request, response) => {
        const urlPath=new URL(request.url,'http://localhost').pathname;
        const applied=/^\/curriculum\/applied(?:-\d+-[0-9a-f]+)?\.json$/.test(urlPath);
        const filename = applied ? path.join(generated,path.basename(urlPath)) : path.resolve(root, '.' + new URL(request.url, 'http://localhost').pathname.replace(/\/$/, '/index.html'));
        if (!applied && !filename.startsWith(root + path.sep) || !fs.existsSync(filename)) return response.writeHead(404).end();
        response.setHeader('Content-Type', {'.wasm':'application/wasm','.js':'text/javascript','.html':'text/html','.json':'application/json','.css':'text/css'}[path.extname(filename)] || 'application/octet-stream');
        fs.createReadStream(filename).pipe(response);
    });
    await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
    const browser = await chromium.launch();
    try {
        const page = await browser.newPage();
        page.setDefaultTimeout(60000);
        const base = 'http://127.0.0.1:' + server.address().port + '/';
        const startupBegan = Date.now();
        await page.goto(base + '#home');
        await page.waitForFunction(() => window.pygroundRunner?.isReady === true);
        console.log('Python background startup: ' + (Date.now()-startupBegan) + ' ms');
        await page.goto(base+'#assessment/day7');
        await page.locator('#gradePractical').click();
        await page.getByText(/Quiz 0 \/ 3/).waitFor();
        await page.locator('#gradePractical:enabled').waitFor();
        for (const label of ['weight <= 2','1','int']) await page.getByLabel(label,{exact:true}).check();
        await page.locator('#practicalCode').fill('print(4 if weight <= 2 else 8 if weight <= 5 else 12)');
        await page.locator('#gradePractical').click();
        await page.getByText(/Assessment passed/).waitFor();
        await page.reload();
        await page.getByText(/Previously passed/).waitFor();
        await page.goto(base+'#topic/1');
        await page.getByText('200 problems',{exact:false}).first().waitFor();
        assert.equal(await page.locator('#rows .problem').count(),200);
        await page.goto(base+'#practice/4501');
        await page.getByRole('heading',{name:/12\. /}).first().waitFor();
        await page.getByRole('heading',{name:'Worked example'}).waitFor();
        assert.match(await page.locator('#brief').innerText(),/scores in input order/);
        await page.getByRole('button',{name:'Solution',exact:true}).click();
        await page.getByRole('button',{name:'Reveal full solution'}).click();
        await page.getByRole('textbox',{name:'Python code editor',exact:true}).fill(await page.locator('#brief pre').innerText());
        await page.locator('#submit').click();
        await page.getByText('Accepted · 50 / 50 passed',{exact:true}).waitFor();
        await page.goto(base+'#labs/65');
        await page.locator('#parameter').fill('0.5');
        assert.match(await page.locator('#mathPlot').innerText(),/New loss · 0/);
        await page.goto(base+'#archive/1');
        await page.locator('details.prior summary').first().waitFor();
        await page.locator('#search').fill('branching revision history');
        assert.ok(await page.locator('#rows .problem').count()>0);
        await page.goto(base+'#day/64');
        await page.locator('[data-demo]').click();
        await page.locator('[data-demo-result]').filter({hasText:'[0.5, 0.5]'}).waitFor();
        await page.goto(base+'#lab/1/debug');
        const labEditor=page.getByRole('textbox',{name:'Python program'});
        await labEditor.waitFor();
        await page.getByRole('button',{name:'Check 50 inputs'}).click();
        await page.getByText(/0 \/ 50 passed Input|0 \/ 50 passed\s+Input/).waitFor();
        await labEditor.fill('n = int(input())\nprint("Day", n)');
        await labEditor.press('Shift+Enter');
        await page.getByText(/50 \/ 50 passed/).waitFor();
        await page.goto(base+'#day/64');
        await page.getByRole('button',{name:'Hint',exact:true}).click();
        await page.getByRole('button',{name:'Show outline'}).click();
        await page.getByRole('button',{name:'Show near solution'}).click();
        await page.getByText(/Hint 3 · Near solution/).waitFor();
        await page.getByRole('button',{name:'Solution',exact:true}).click();
        await page.getByRole('button',{name:'Reveal full solution'}).click();
        await page.getByRole('heading',{name:'Python solution'}).waitFor();
        await page.goto(base+'#projects');
        await page.getByRole('heading',{name:'Build on your computer'}).waitFor();
        assert.equal(await page.getByRole('button',{name:'Download project.py',exact:true}).count(),15);
        await page.goto(base+'#backup');
        await page.getByRole('button',{name:'Download backup'}).waitFor();
        const file = await Promise.all([
            page.waitForEvent('download'),
            page.getByRole('button',{name:'Download backup'}).click()
        ]).then(([download])=>download.path());
        const backup=JSON.parse(fs.readFileSync(file,'utf8'));
        assert.equal(JSON.parse(backup.entries['pyground-practical-v1-guest-day7']).passed,true);
        assert.ok(backup.entries['pyground-lab-guest-1-debug'].includes('Day'));
        backup.entries['pyground-v1-day-10']=JSON.stringify({completed:false,code:'# restored locally'});
        page.once('dialog',dialog=>dialog.accept());
        const reload=page.waitForEvent('load');
        await page.locator('#restoreGuest').setInputFiles({name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))});
        await reload;
        await page.goto(base+'#day/10');
        assert.equal(await page.getByRole('textbox',{name:'Python code editor'}).inputValue(),'# restored locally');
        await page.goto(base+'#topics');
        await page.getByText('22 topics · 4,400 practice questions',{exact:true}).waitFor();
        const videos = page.getByRole('link',{name:'Video tutorial',exact:true});
        assert.equal(await videos.count(),22);
        const ids = new Set();
        await page.route('https://www.youtube-nocookie.com/**', route => route.fulfill({body:'',contentType:'text/html'}));
        for (let topic = 1; topic <= 22; topic++) {
            await page.setViewportSize({width:topic%2 ? 375 : 1024,height:850});
            await page.locator('a[href="#video/'+topic+'"]').click();
            const steps = page.getByRole('navigation',{name:'Video levels'}).getByRole('link');
            await steps.first().waitFor();
            assert.equal(await steps.count(),4);
            for (const [i,level] of ['beginner','intermediate','advanced','expert'].entries()) {
                assert.equal(await steps.nth(i).getAttribute('href'),'#video/'+topic+'/'+level);
                if (i) await steps.nth(i).click();
                await page.locator('a[aria-current="step"][href="#video/'+topic+'/'+level+'"]').waitFor();
                const player = page.locator('iframe');
                assert.equal(await player.count(),1);
                const src = await player.getAttribute('src');
                assert.match(src,/^https:\/\/www\.youtube-nocookie\.com\/embed\/[\w-]{11}$/);
                const id = src.split('/').pop();
                ids.add(id);
                assert.equal(await page.getByRole('link',{name:/Watch on YouTube/}).getAttribute('href'),'https://www.youtube.com/watch?v='+id);
                assert.ok(await player.evaluate(el=>el.getBoundingClientRect().right<=innerWidth));
                assert.equal(await page.getByRole('link',{name:/^Next ·/}).count(), i===3 ? 0 : 1);
            }
            await page.getByRole('link',{name:'← Topic index',exact:true}).click();
        }
        assert.equal(ids.size,88);
        await page.setViewportSize({width:1280,height:720});
        await page.goto(base+'#practice/321');
        await page.waitForURL(base+'#day/2');
        await page.getByRole('heading',{name:'2. A named greeting'}).waitFor();
        const greeting=page.getByRole('textbox',{name:'Python code editor',exact:true});
        assert.doesNotMatch(await greeting.inputValue(),/def |solve\(/);
        assert.doesNotMatch(await page.locator('#brief').innerText(),/solve\(|def solve/);
        assert.equal(await page.locator('#args').inputValue(),"'Ada'");
        await greeting.fill('print("Hello, " + name + "!")');
        await greeting.press('Shift+Enter');
        await page.getByText('Run · 1 / 1 passed',{exact:true}).waitFor();
        await page.locator('#case').click();
        await page.locator('#args').fill("'Sam'");
        await page.locator('#expected').fill("'Hello, Sam!'");
        await greeting.press('Shift+Enter');
        await page.getByText('Run · 1 / 1 passed',{exact:true}).waitFor();
        await page.locator('#submit').click();
        await page.getByText('Accepted · 50 / 50 passed',{exact:true}).waitFor();
        await page.locator('#solution').click();
        await page.getByRole('button',{name:'Reveal full solution'}).click();
        assert.doesNotMatch(await page.locator('#brief').innerText(),/def |solve\(|return /);
        await page.goto(base+'#day/19');
        await page.getByRole('heading',{name:'19. Reusable converter'}).waitFor();
        assert.match(await greeting.inputValue(),/def fahrenheit/);
        await page.goto(base+'#day/20');
        await page.getByRole('heading',{name:/20\. Project/}).waitFor();
        assert.doesNotMatch(await greeting.inputValue(),/def |solve\(/);
        await page.goto(base + '#day/1');
        const codeEditor=page.getByRole('textbox',{name:'Python code editor',exact:true});
        assert.equal(await page.getByRole('button',{name:'Indent',exact:true}).count(),0);
        await codeEditor.fill('');
        await codeEditor.press('(');
        assert.equal(await codeEditor.inputValue(),'()');
        await codeEditor.press('Enter');
        assert.equal(await codeEditor.inputValue(),'(\n    \n)');
        await codeEditor.fill('if True:');
        await codeEditor.press('Enter');
        assert.equal(await codeEditor.inputValue(),'if True:\n    ');
        await codeEditor.press('Shift+Tab');
        assert.equal(await codeEditor.inputValue(),'if True:\n');
        await codeEditor.fill('');
        await codeEditor.press('"');
        assert.equal(await codeEditor.inputValue(),'""');
        await codeEditor.press('"');
        assert.equal(await codeEditor.inputValue(),'""');
        await codeEditor.fill('print("hello", 42) # note');
        assert.equal(await page.locator('.pythonHighlight .py-string').innerText(),'"hello"');
        assert.equal(await page.locator('.pythonHighlight .py-number').innerText(),'42');
        assert.equal(await page.locator('.pythonHighlight .py-comment').innerText(),'# note');
        assert.equal(await codeEditor.evaluate(el=>getComputedStyle(el).font),await page.locator('.pythonHighlight').evaluate(el=>getComputedStyle(el).font));
        await codeEditor.fill('pri');
        await page.getByRole('option',{name:'print built-in',exact:true}).waitFor();
        await codeEditor.press('Tab');
        assert.equal(await codeEditor.inputValue(),'print');
        await codeEditor.fill('pri');
        await codeEditor.press('Escape');
        assert.equal(await page.getByRole('listbox',{name:'Python suggestions'}).isVisible(),false);
        await codeEditor.fill('pr');
        await codeEditor.press('ArrowDown');
        await codeEditor.press('ArrowUp');
        await codeEditor.press('Enter');
        assert.equal(await codeEditor.inputValue(),'print');
        await codeEditor.fill('p');
        await codeEditor.press('Control+Space');
        await page.getByRole('listbox',{name:'Python suggestions'}).waitFor();
        await codeEditor.press('Escape');
        await page.getByRole('textbox',{name:'Python code editor',exact:true}).fill('print("Hello, Python!")');
        await page.getByRole('textbox',{name:'Python code editor',exact:true}).press('Shift+Enter');
        await page.getByText('Run · 1 / 1 passed',{exact:true}).waitFor();
        await page.reload();
        assert.match(await page.getByRole('textbox',{name:'Python code editor',exact:true}).inputValue(),/Hello, Python/);
        await page.goto(base+'#practice/2381');
        await page.getByRole('heading',{name:/Branching revision history/}).waitFor();
        const sampleCall = page.getByRole('textbox',{name:'Input · revisions, queries =',exact:true});
        assert.equal(await sampleCall.inputValue(),'[[0, [17, 5]], [1, [-3, -2]], [1, [-6, -6]]], [3, 0, 2, 3]');
        assert.notEqual(await page.getByRole('textbox',{name:'Expected output',exact:true}).inputValue(),'[]');
        await codeEditor.fill('def solve(revisions, queries):\n    return []');
        await codeEditor.press('Shift+Enter');
        await page.getByText('Run · 0 / 1 passed',{exact:true}).waitFor();
        await codeEditor.fill([
            'def solve(revisions, queries):',
            '    histories = [[]]',
            '    for parent, (n, divisor) in revisions:',
            '        histories.append(histories[parent] + [list(divmod(n, divisor))])',
            '    return [histories[version] for version in queries]',
        ].join('\n'));
        await codeEditor.press('Shift+Enter');
        await page.getByText('Run · 1 / 1 passed',{exact:true}).waitFor();
        await page.goto(base+'#project/0');
        const experimentEditor=page.getByRole('textbox',{name:'Experiment code',exact:true});
        await experimentEditor.fill('for item in []:');
        await experimentEditor.press('Enter');
        assert.equal(await experimentEditor.inputValue(),'for item in []:\n    ');
        await experimentEditor.press('[');
        assert.equal(await experimentEditor.inputValue(),'for item in []:\n    []');
        await experimentEditor.press('Backspace');
        assert.equal(await experimentEditor.inputValue(),'for item in []:\n    ');
        await experimentEditor.fill('pri');
        await page.getByRole('button',{name:'Show Python suggestions',exact:true}).click();
        await page.getByRole('option',{name:'print built-in',exact:true}).click();
        assert.equal(await experimentEditor.inputValue(),'print');
        await page.getByRole('textbox',{name:'Experiment code',exact:true}).fill('print("saved draft")');
        await page.reload();
        assert.equal(await page.getByRole('textbox',{name:'Experiment code',exact:true}).inputValue(),'print("saved draft")');
        await page.getByRole('textbox',{name:'Experiment code',exact:true}).fill('x = 1\nx += 2\n1 / 0');
        await page.getByRole('button',{name:'Step through code',exact:true}).click();
        await page.getByRole('button',{name:'Next step',exact:true}).waitFor();
        await page.getByRole('button',{name:'Next step',exact:true}).click();
        assert.match(await page.locator('#experimentOutput').innerText(),/ZeroDivisionError/);
        assert.equal(await page.locator('#experimentOutput mark').count(),2);
        for (const width of [320,768,1024]) {
            await page.setViewportSize({width,height:900});
            for (const route of ['#home','#labs','#labs/79','#labs/model','#labs/digits','#assessment','#assessment/day7','#assessment/topic4','#day/1','#topics','#theory/1','#project/0','#lab/55/extra','#backup','#projects','#day/100']) {
                await page.goto(base+route);
                await page.getByRole('heading').first().waitFor();
                assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,route);
            }
        }
        await page.goto(base+'account.html');
        await page.getByRole('textbox',{name:'Email address',exact:true}).waitFor();
        await page.getByRole('button',{name:'Continue with Google',exact:true}).waitFor();
        await page.getByRole('button',{name:'Reset password',exact:true}).click();
        await page.waitForURL(base+'reset-password.html');
        await page.getByRole('textbox',{name:'Email address',exact:true}).waitFor();
        assert.equal(await page.locator('input').count(),1);
        assert.equal(await page.locator('input[type="password"]').count(),0);
        await page.getByRole('button',{name:'Send reset link',exact:true}).waitFor();
        await page.getByRole('link',{name:'Back to sign in',exact:true}).click();
        await page.waitForURL(base+'account.html');
        // Exercise signed-in profile UI without changing a real learner account.
        await page.route('**/src/auth/cloud.js', route => route.fulfill({
            contentType:'text/javascript',
            body:`localStorage.setItem('pyground-account-enabled','1');
            const profileUser={email:'learner@example.com',displayName:localStorage.getItem('test-name')||'',providerData:[]};
            window.pygroundAccount={marker:'pyground-account-enabled',connect:async()=>({
                auth:{currentUser:profileUser},authSdk:{reload:async()=>{},updateProfile:async(user,patch)=>{
                    if(patch.displayName==='Network failure') throw {code:'auth/network-request-failed'};
                    user.displayName=patch.displayName;localStorage.setItem('test-name',patch.displayName);
                }}
            })};`
        }));
        await page.reload();
        await page.getByRole('textbox',{name:'Your name',exact:true}).fill('  Ada Lovelace  ');
        await page.getByRole('button',{name:'Save name',exact:true}).click();
        await page.getByText('Your name has been saved.',{exact:true}).waitFor();
        assert.equal(await page.locator('#profileName').innerText(),'Ada Lovelace');
        await page.reload();
        assert.equal(await page.getByRole('textbox',{name:'Your name',exact:true}).inputValue(),'Ada Lovelace');
        await page.getByRole('textbox',{name:'Your name',exact:true}).fill('Network failure');
        await page.getByRole('button',{name:'Save name',exact:true}).click();
        await page.getByText('Could not reach the account service. Check your connection.',{exact:true}).waitFor();
        assert.equal(await page.locator('#profileName').innerText(),'Ada Lovelace');
        console.log('Passed execution, Shift+Enter, drafts, responsive layouts and sign-in form checks');
    } finally { await browser.close(); server.close(); for(const item of fs.readdirSync(generated))fs.unlinkSync(path.join(generated,item)); fs.rmdirSync(generated); }
})().catch(error=>{console.error(error);process.exitCode=1;});
