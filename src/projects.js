function downloadFile(name,body,type='text/plain'){
    const a=document.createElement('a');
    const url=URL.createObjectURL(new Blob([body],{type}));
    a.href=url;a.download=name;a.click();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function guestSnapshot(){
    const entries={};
    for(let i=0;i<localStorage.length;i++){
        const key=localStorage.key(i);
        if(!/^(?:pyground-practice-date-\d+|pyground-reviews-guest|pyground-lab-guest-\d+-(?:predict|debug|program|blank|extra)|pyground-experiment-guest-#(?:theory|project)\/[\w/-]+|pyground-last-problem)$/.test(key))continue;
        entries[key]=localStorage.getItem(key);
    }
    for(const q of days){
        const key='pyground-v1-day-'+q.id;
        const value=localStorage.getItem(key)??localStorage.getItem('python-fieldwork-v1-day-'+q.id);
        if(value!==null)entries[key]=value;
    }
    return {format:'PyGround guest v1',entries};
}
function backupPlan(data,existing){
    if(data?.format!=='PyGround guest v1'||!data.entries||Object.getPrototypeOf(data.entries)!==Object.prototype)throw Error('Choose a PyGround guest backup.');
    const writes=[];
    const validId=x=>/^[1-9]\d*$/.test(x)&&Number(x)<=days.length;
    for(const [key,value] of Object.entries(data.entries)){
        if(typeof value!=='string')throw Error('Invalid backup value.');
        const day=key.match(/^pyground-v1-day-(\d+)$/);
        if(day&&validId(day[1])){
            const row=JSON.parse(value);
            if(typeof row?.code!=='string'||row.code.length>32000||typeof row.completed!=='boolean')throw Error('Invalid draft.');
            if(Object.hasOwn(existing,key)){
                const old=JSON.parse(existing[key]);
                if(row.completed&&!old.completed)writes.push([key,JSON.stringify({...old,completed:true})]);
                continue;
            }
        }else if(key==='pyground-reviews-guest'){
            const reviews=JSON.parse(value);
            if(!reviews||Object.getPrototypeOf(reviews)!==Object.prototype)throw Error('Invalid reviews.');
            for(const [id,r] of Object.entries(reviews)){
                if(!validId(id)||!Number.isSafeInteger(r?.due)||!Number.isInteger(r.interval)||r.interval<1||r.interval>30)throw Error('Invalid review.');
            }
            writes.push([key,JSON.stringify({...reviews,...JSON.parse(existing[key]||'{}')})]);
            continue;
        }else if(/^pyground-practice-date-\d{1,6}$/.test(key)&&value==='1'){
            if(Number(key.split('-').pop())>dayNumber()+1)throw Error('Invalid date.');
        }else if(key==='pyground-last-problem'&&validId(value)){
            // Resume location
        }else if(/^pyground-(lab-guest-([1-9]\d?|100)-(predict|debug|program|blank|extra)|experiment-guest-#(theory|project)\/[\w/-]+)$/.test(key)){
            if(value.length>100000)throw Error('Draft too large.');
        }else throw Error('Unknown entry in backup.');
        if(!Object.hasOwn(existing,key))writes.push([key,value]);
    }
    return writes;
}
function backupView(){
    if(window.offlineStudio.account){location.hash='#home';return}
    app.innerHTML=toolbar()+'<section class="library box reader"><div class="body"><h1>Guest backup</h1><p>Save drafts, completions, reviews, practice dates and lab work to a private file. Your code may contain personal information. Import files you created yourself. Existing drafts win conflicts, and earned completions are kept.</p><button id="exportGuest">Download backup</button><h2>Restore on this device</h2><input type="file" id="restoreGuest" accept=".json"><p role="status" id="backupStatus"></p></div></section>';
    $('#restoreGuest').style.maxWidth='100%';
    $('#exportGuest').onclick=async()=>{await flush();downloadFile('PyGround-guest.json',JSON.stringify(guestSnapshot()),'application/json')};
    $('#restoreGuest').onchange=async e=>{
        const file=e.target.files[0], status=$('#backupStatus');
        if(!file)return;
        try{
            if(file.size>25000000)throw Error('File is too large.');
            const data=JSON.parse(await file.text());
            await flush();
            const writes=backupPlan(data,guestSnapshot().entries);
            if(!writes.length){status.textContent='No new progress found.';return}
            if(!confirm('Merge '+writes.length+' entries into guest progress on this device?'))return;
            const previous=[];
            try{
                for(const [k,v] of writes){
                    previous.push([k,localStorage.getItem(k)]);
                    localStorage.setItem(k,v);
                }
            }catch(e){
                for(const [k,v] of previous.reverse())if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);
                throw e;
            }
            location.reload();
        }catch(error){status.textContent='Could not restore. '+error.message}
        finally{e.target.value=''}
    };
}

// Project day, name, assignment, optional dependencies, starter and independent checks.
const localProjects = [
[10,'Café checkout','Read two prices on separate lines. Print their total rounded to two decimal places. For 2.50 and 1.25 print 3.75.','',`first = float(input())
second = float(input())
# Replace zero with the rounded total.
print(0)
`,`import subprocess
import sys

for prices, expected in [("2.50\\n1.25\\n", "3.75"), ("1.111\\n2.222\\n", "3.33"), ("0\\n4\\n", "4.0")]:
    result = subprocess.run([sys.executable, "project.py"], input=prices, text=True, capture_output=True, check=True, timeout=5)
    assert result.stdout.strip() == expected
`],
[20,'Turtle pattern','Draw a regular polygon. Return the exterior angle for polygons with at least three sides.','',`def turn(sides):
    raise NotImplementedError

if __name__ == "__main__":
    import turtle
    sides = int(input("Sides (3 or more): "))
    for _ in range(sides):
        turtle.forward(70)
        turtle.left(turn(sides))
    turtle.done()
`,`assert turn(4) == 90
assert turn(6) == 60`],
[30,'Tkinter study timer','Convert a nonnegative number of seconds to mm:ss with padded fields. Then make the window count down.','',`def display(seconds):
    raise NotImplementedError

if __name__ == "__main__":
    import tkinter as tk
    window = tk.Tk()
    label = tk.Label(window, font=("Arial", 40))
    label.pack()
    def tick(left):
        label.config(text=display(left))
        if left:
            window.after(1000, tick, left-1)
    tick(90)
    window.mainloop()
`,`assert display(0) == "00:00"
assert display(65) == "01:05"`],
[40,'Local Flask API','Build an endpoint returning the number of words in a question. Visit /count?q=hello after starting the app.','flask',`def count(text):
    raise NotImplementedError

if __name__ == "__main__":
    from flask import Flask, request
    app = Flask(__name__)
    @app.get("/count")
    def answer():
        return {"words": count(request.args.get("q", ""))}
    app.run(host="127.0.0.1", port=5055)
`,`assert count("  one  two ") == 2
assert count("") == 0`],
[50,'CSV analysis','Load a CSV with pandas, remove missing readings and return the mean for each station.','pandas',`def report(frame):
    raise NotImplementedError

if __name__ == "__main__":
    import pandas as pd
    from io import StringIO
    print(report(pd.read_csv(StringIO("station,value\\nA,1\\nA,3\\nB,8"))))
`,`import pandas as pd
frame = pd.DataFrame({"station":["A","A","B","B"],"value":[1,3,8,None]})
assert report(frame) == {"A":2,"B":8}`],
[60,'Forecast with scikit-learn','Fit linear regression to the supplied single-feature examples. Predict one value for the requested input.','scikit-learn',`def forecast(rows, targets, x):
    from sklearn.linear_model import LinearRegression
    raise NotImplementedError

if __name__ == "__main__":
    print(forecast([[0],[1],[2]], [1,3,5], 3))
`,`assert abs(forecast([[0],[1],[2]], [1,3,5], 3)-7) < 1e-6
assert abs(forecast([[0],[1]], [3,3], 9)-3) < 1e-6`],
[70,'Plot training loss','Calculate a cumulative mean at each epoch and plot raw and smoothed losses together.','matplotlib',`def smooth(values):
    raise NotImplementedError

if __name__ == "__main__":
    import matplotlib.pyplot as plt
    losses = [9,6,7,4,3,1]
    plt.plot(losses, label="raw")
    plt.plot(smooth(losses), label="running mean")
    plt.xlabel("Epoch")
    plt.legend()
    plt.show()
`,`assert smooth([2,4,9]) == [2,3,5]
assert smooth([]) == []`],
[80,'Browser automation','Read the heading from a self-contained test page in Chrome. Normalize whitespace and lowercase the heading. Chrome and a compatible driver are required.','selenium',`def normalize(text):
    raise NotImplementedError

if __name__ == "__main__":
    from selenium import webdriver
    from selenium.webdriver.common.by import By
    with webdriver.Chrome() as driver:
        driver.get("data:text/html,<h1>Study%20%20Plan</h1>")
        print(normalize(driver.find_element(By.TAG_NAME,"h1").text))
`,`assert normalize("  Study   Plan ") == "study plan"
assert normalize("") == ""`],
[90,'Evidence digest','Build an email draft without sending it. Join nonblank notes with a newline, preserving their order.','',`def digest(notes):
    raise NotImplementedError

if __name__ == "__main__":
    from email.message import EmailMessage
    msg = EmailMessage()
    msg["Subject"] = "Weekly digest"
    msg.set_content(digest(["Review joins", "Try pandas"]))
    print(msg)
`,`assert digest(["a","","b"]) == "a\\nb"
assert digest(["  "]) == ""`],
[100,'Local research assistant','Return the first note containing the query, ignoring case, or Unknown. Try it first with a simulated response. Optionally start Ollama with an installed model and run python project.py MODEL to summarize the selected example on localhost.','',`def retrieve(query, notes):
    raise NotImplementedError

def summarize(text, model=None):
    if not model:
        return "Example evidence: " + text
    import json, urllib.request
    payload = json.dumps(dict(model=model, prompt="Summarize: " + text, stream=False)).encode()
    req = urllib.request.Request("http://127.0.0.1:11434/api/generate",data=payload,headers={"Content-Type":"application/json"})
    with urllib.request.urlopen(req,timeout=60) as response:
        return json.load(response)["response"]

if __name__ == "__main__":
    import sys
    print(summarize(retrieve("Paris", ["Paris is in France."]), *sys.argv[1:2]))
`,`assert retrieve("paris", ["Paris trip", "Paris"]) == "Paris trip"
assert retrieve("Tokyo", []) == "Unknown"
assert summarize("one") == "Example evidence: one"`]
];
const projectNotes = {
    10:'input() reads one line of text. float converts it into a decimal number. For example, float("1.25") gives 1.25. Add the prices before rounding with round(value, 2).',
    20:'A full turn is 360 degrees. Divide it equally among the sides. import turtle loads drawing tools. input can display a prompt. range(sides) repeats the loop once per side and _ holds an unused counter. forward draws a line, left turns by an angle and done keeps the window open.',
    30:'Get minutes with // 60 and remaining seconds with % 60. str(5).zfill(2) gives "05". Join fields with a colon. Tk opens a window. Label adds text, pack places it, config updates it and after schedules the next call in milliseconds. mainloop handles window events.',
    40:'An endpoint answers a request at a particular path. Flask creates a web app. The @app.get line connects a path to the function below it. request.args holds query fields. Flask turns the returned dictionary into a structured response. Use split and len to count words.',
    50:'StringIO lets read_csv read a table from text. A pandas DataFrame holds rows and columns. dropna removes rows with missing values. groupby("station") groups rows, ["value"] selects the numeric column, mean() averages each group and to_dict() produces a dictionary.',
    60:'LinearRegression().fit(rows, targets) fits a line. Each row is a list of features. predict([[x]]) estimates one observation. Select element zero to get the number. The tests allow an error below 1e-6, or one millionth.',
    70:'An epoch is a training pass. Keep a running total of losses and divide by the count so far at each step. In matplotlib, plot adds a line, xlabel names the horizontal axis, legend displays labels and show opens the chart.',
    80:'Use lower and split to clean text. " ".join(words) puts one space between words. Selenium controls a browser. A with block closes it automatically. get opens the supplied page. The h1 tag marks a heading. find_element selects it and .text reads its contents.',
    90:'EmailMessage builds a draft. Assign the subject with a dictionary-style key and set_content supplies the body. Check strip() to skip blank entries and use a newline as the join separator.',
    100:'Compare lowercase strings with in for a substring match. return stops the function on the first match. The optional model defaults to None. The star expands command-line arguments from sys.argv. json.dumps and encode turn a request into bytes. urlopen sends it to a local service, with closes the response and json.load reads it.'
};
function projectTest(p){
    if(p[0]===10)return 'def test_checkout():\n    '+p[5].trimEnd().split('\n').join('\n    ')+'\n';
    return 'from project import '+p[4].split('(')[0].slice(4)+(p[0]===100?', summarize':'')+'\n\ndef test_project():\n    '+p[5].split('\n').join('\n    ')+'\n';
}
function projectsView(){
    app.innerHTML=toolbar()+'<section class="library box reader"><div class="body"><h1>Build on your computer</h1><p>Use a separate folder for each project. Download both files into that folder. Open a terminal there, install the listed packages once, and edit project.py. The test file is an automatic checker. You only need to edit project.py. Run the tests until they pass, then run the full program.</p>'+
    localProjects.map(([day,name,task,pkg],i)=>'<article class="worked"><a href="#day/'+day+'">Day '+day+'</a><h2>'+esc(name)+'</h2><p>'+esc(projectNotes[day])+'</p>'+(day===10?'':'<p>Replace raise NotImplementedError with your function body. This placeholder stops unfinished code. The __name__ check runs the demo only when you start the file directly.</p>')+'<p>'+esc(task)+'</p><pre>python -m pip install pytest '+pkg+'\npython -m pytest -q\npython project.py</pre><div class="studyLinks"><button data-starter="'+i+'">Download project.py</button><button data-tests="'+i+'">Download test_project.py</button></div></article>').join('')+'</div></section>';
    app.querySelectorAll('[data-starter]').forEach(b=>b.onclick=()=>downloadFile('project.py',localProjects[b.dataset.starter][4]));
    app.querySelectorAll('[data-tests]').forEach(b=>b.onclick=()=>downloadFile('test_project.py',projectTest(localProjects[b.dataset.tests])));
}
