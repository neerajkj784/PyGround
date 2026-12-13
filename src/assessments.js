// Standalone, device-local practical assessments. Daily progress IDs stay stable.
const practicals = [
    {"id":"day7","title":"Parcel desk","task":"A parcel costs 4 up to 2 kg, 8 up to 5 kg and 12 above that. Print the charge for weight. Check both boundaries.","make":"weight = i","sample":"weight = 2","start":"print(0)","solution":"if weight <= 2:\n    print(4)\nelif weight <= 5:\n    print(8)\nelse:\n    print(12)","hint":"Use the first matching branch. Exactly 5 kg belongs to the middle band.","quiz":[["Which comparison includes 2?","weight <= 2","weight < 2","Equality belongs to the lower price."],["What does 7 % 3 give?","1","2","Two whole groups leave one."],["Which turns digit text into a number?","int","str","int reads a whole number."]]},
    {"id":"day14","title":"Reading tracker","task":"Print the total number of pages from the last three entries in pages. If there are fewer than three, use all entries. Empty input totals zero.","make":"pages = [j % 9 for j in range(i)]","sample":"pages = [9, 1, 2, 3]","start":"print(0)","solution":"print(sum(pages[-3:]))","hint":"Slice from the end before summing. A slice may be shorter than requested.","quiz":[["First position in a list?","0","1","Positions count from zero."],["Which keeps the final two entries?","pages[-2:]","pages[:2]","Negative starts count from the end."],["What does sum([]) give?","0","None","Addition begins at zero."]]},
    {"id":"day21","title":"Lost luggage","task":"Print the first position of tag in bags, or the text missing. Duplicate tags are possible.","make":"bags = [j % 5 for j in range(i % 13)]\ntag = i % 7","sample":"bags = [3, 4, 3]\ntag = 3","start":"answer = 'missing'\nprint(answer)","solution":"answer = 'missing'\nfor position, item in enumerate(bags):\n    if item == tag:\n        answer = position\n        break\nprint(answer)","hint":"Keep a fallback, then stop on the first match.","quiz":[["Which stops the nearest loop?","break","append","break exits the loop."],["What preserves repeated tags?","list","set","A set merges equal values."],["What sends a value to the caller?","return","print","Printing writes output."]]},
    {"id":"day28","title":"Warehouse inventory","task":"Print True when every requested item is stocked. Repeated requests require only one stock entry. Empty requests succeed.","make":"stock = list(range(i % 9))\nrequests = [j % 7 for j in range(i % 12)]","sample":"stock = [1, 2]\nrequests = [2, 2]","start":"print(False)","solution":"available = set(stock)\nok = True\nfor item in requests:\n    if item not in available:\n        ok = False\n        break\nprint(ok)","hint":"Prepare one set and check each requested identifier against it.","quiz":[["Which creates an empty set?","set()","{}","Empty braces create a dictionary."],["Which checks membership?","in","==","Equality compares whole values."],["When can you stop?","First missing item","First available item","One missing item disproves the condition."]]},
    {"id":"day35","title":"Event calendar","task":"Parse a CSV string body with a date column in ISO format. Print how many events fall on or after start. Count repeated events.","make":"body = 'date\\n' + ''.join('2025-01-%02d\\n' % (j%28+1) for j in range(i))\nstart = '2025-01-15'","sample":"body = 'date\\n2025-01-03\\n2025-01-04\\n'\nstart = '2025-01-04'","start":"import csv, io\nfrom datetime import date\nprint(0)","solution":"import csv, io\nfrom datetime import date\ncutoff = date.fromisoformat(start)\nprint(sum(date.fromisoformat(r['date']) >= cutoff for r in csv.DictReader(io.StringIO(body))))","hint":"Use StringIO to read the supplied text. Convert both sides to dates.","quiz":[["What supplies column names?","Header row","Last row","DictReader reads the header first."],["What does fromisoformat produce here?","date","list","Use calendar objects for comparison."],["Does equality count?","Yes","No","The cutoff is inclusive."]]},
    {"id":"day42","title":"Service monitor","task":"Read a list of dictionary records. Print the mean of latency values excluding None and absent keys. Print None if there are no readings.","make":"records = [{} if j%4==0 else {'latency':None if j%3==0 else j-1} for j in range(i)]","sample":"records = [{'latency':0}, {}, {'latency':4}]","start":"print(None)","solution":"valid = [r.get('latency') for r in records if r.get('latency') is not None]\nprint(sum(valid)/len(valid) if valid else None)","hint":"Read each key with get. Zero is a valid latency.","quiz":[["Which missing-key lookup is safe?","r.get('latency')","r['latency']","get supplies None by default."],["Keep a zero?","Yes","No","Zero represents a measurement."],["Mean of 0 and 4?","2","4","Divide the total by two."]]},
    {"id":"day49","title":"Station dashboard","task":"Use pandas to print a dictionary of average readings by station. Omit rows missing a value. pd.DataFrame(rows) creates the table. dropna removes incomplete rows. groupby('station')['value'].mean() averages each group. to_dict returns a dictionary.","make":"rows = [{'station':'AB'[j%2],'value':None if j%4==0 else j} for j in range(i+1)]","sample":"rows = [{'station':'A','value':4},{'station':'A','value':8}]","start":"import pandas as pd\nframe = pd.DataFrame(rows)\nprint({})","solution":"import pandas as pd\nframe = pd.DataFrame(rows).dropna()\nprint(frame.groupby('station')['value'].mean().to_dict())","hint":"Drop missing readings before grouping. A station with no readings should disappear.","quiz":[["Which operation separates stations?","groupby","rolling","Grouping uses a category."],["Which operation removes missing data?","dropna","mean","dropna filters the rows."],["Median of 1, 5, 90?","5","32","The middle sorted value is five."]]},
    {"id":"day56","title":"Flower measurements","task":"Use NumPy on the real Iris dataset. load_iris().data holds 150 flowers with four measurements per flower. The slice [:count, column] selects the first count rows of one feature. Print the mean rounded to three places as a Python number.","make":"count = 10 + i*2\ncolumn = i%4","sample":"count = 10\ncolumn = 0","start":"import numpy as np\nfrom sklearn.datasets import load_iris\ndata = load_iris().data\nprint(0)","solution":"import numpy as np\nfrom sklearn.datasets import load_iris\ndata = load_iris().data\nprint(round(float(np.mean(data[:count,column])),3))","hint":"Take a single column before reducing. Convert the NumPy scalar with float.","quiz":[["How many features per flower?","4","150","The table has four columns."],["Which rows should determine a fitted model?","Training rows","Test rows","Keep test data unseen."],["What is the absolute error of 4 against 7?","3","-3","Absolute errors cannot be negative."]]},
    {"id":"day63","title":"Iris classifier","task":"Fit a scikit-learn nearest-neighbor classifier on the training split. Print test accuracy rounded to three decimals. train_test_split shuffles rows with a fixed random_state and stratify=y preserves class proportions. fit learns from training rows. score returns the fraction correct.","make":"seed = i","sample":"seed = 4","start":"from sklearn.datasets import load_iris\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.neighbors import KNeighborsClassifier\nX,y = load_iris(return_X_y=True)\na,b,c,d = train_test_split(X,y,test_size=0.2,random_state=seed,stratify=y)\nmodel = KNeighborsClassifier(n_neighbors=3)\nprint(0)","solution":"from sklearn.datasets import load_iris\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.neighbors import KNeighborsClassifier\nX,y = load_iris(return_X_y=True)\na,b,c,d = train_test_split(X,y,test_size=0.2,random_state=seed,stratify=y)\nmodel = KNeighborsClassifier(n_neighbors=3)\nmodel.fit(a,c)\nprint(round(float(model.score(b,d)),3))","hint":"The split returns training features, test features, training labels and test labels in that order.","quiz":[["Which pair trains this model?","a and c","b and d","The first and third outputs belong together."],["How many test rows?","30","120","20 percent of 150 is 30."],["What does accuracy measure?","Fraction correct","Mean feature value","Each correct prediction counts once."]]},
    {"id":"day70","title":"Probability service","task":"Use NumPy to convert logits into stable softmax probabilities. Subtract the maximum before np.exp. Divide by the sum. Print a list rounded with np.round(values, 5).tolist().","make":"logits = [1000+i,1002,1001-i%3]","sample":"logits = [1000, 1000]","start":"import numpy as np\nx = np.array(logits)\nprint([])","solution":"import numpy as np\nx = np.array(logits)\nw = np.exp(x-x.max())\nprint(np.round(w/w.sum(),5).tolist())","hint":"Shift the entire array by a single constant. Equal inputs must have equal shares.","quiz":[["Why shift the scores?","Avoid overflow","Sort the scores","Exponentials of large positive inputs overflow."],["Two equal logits give what first share?","0.5","1","The two equal shares sum to one."],["Gradient descent moves which way?","Against the gradient","Along the gradient","The gradient points uphill."]]},
    {"id":"day77","title":"Search tokenizer","task":"Lowercase the text, extract word tokens with the regular expression \\w+ and print consecutive chunks of size width. Retain the final partial chunk.","make":"text = 'Go, SKY! ' * i\nwidth = 1+i%6","sample":"text = 'Look, BLUE sky!'\nwidth = 2","start":"import re\nprint([])","solution":"import re\ntokens = re.findall(r'\\w+',text.lower())\nprint([tokens[j:j+width] for j in range(0,len(tokens),width)])","hint":"Tokenize before slicing. Use width as the range step.","quiz":[["What does + mean in this pattern?","One or more","Exactly one","It groups consecutive word characters."],["Pairs in four tokens?","3","4","The last token has no successor."],["Three items in chunks of two give how many chunks?","2","1","Keep the last single item."]]},
    {"id":"day84","title":"Document ranking","task":"Rank document strings by their count of distinct lowercase whitespace-separated query words. Print up to two positive-scoring indices. Prefer earlier indices on ties.","make":"docs = ['red blue','green','blue red red','red'][:i%5]\nquery = ['RED','green blue','pink'][i%3]","sample":"docs = ['rain','blue sky','blue']\nquery = 'sky blue'","start":"print([])","solution":"terms = set(query.lower().split())\nscores = sorted((-len(terms & set(doc.lower().split())),j) for j,doc in enumerate(docs))\nprint([j for s,j in scores if s < 0][:2])","hint":"Count the intersection of sets. Sort negative counts with the original index.","quiz":[["How many distinct matches for red red against red?","1","2","A set keeps one copy."],["What resolves ties?","Earlier document","Longer document","Smaller positions come first."],["First relevant result at rank four scores what?","0.25","4","Reciprocal rank divides one by four."]]},
    {"id":"day91","title":"Grounded answers","task":"Implement a small retrieval-augmented generation pipeline. Select the first note containing the exact lowercase query word. Call the supplied llm with that note only and print [source ID, answer]. Print [] when absent. The model is deterministic and offline.","make":"notes = [[j,'code python' if j%3 else 'cloud rain'] for j in range(i)]\nquery = ['python','rain','lake'][i%3]","sample":"notes = [[1,'cloud rain'],[2,'code python']]\nquery = 'python'","start":"def llm(text):\n    return text.split()[0]\nprint([])","solution":"def llm(text):\n    return text.split()[0]\nanswer = []\nfor source,text in notes:\n    if query in text.split():\n        answer = [source,llm(text)]\n        break\nprint(answer)","hint":"Use break after the first match. Keep the original source ID with the answer.","quiz":[["Which text goes to the model?","One matched note","Every document","Only retrieved evidence is sent."],["What if nothing matches?","Abstain","Guess","No source supports a claim."],["What accompanies the answer?","Source ID","Document length","A citation identifies the source."]]},
    {"id":"day98","title":"Approval queue","task":"Print the number of completed calls. Inspect at most budget commands in order. A read completes one call. A retry uses one step without completing a call. Stop on any other command.","make":"commands = (['read','retry','read'] * (i%5)) + ['send','read']\nbudget = i%11","sample":"commands = ['read','retry','send','read']\nbudget = 4","start":"print(0)","solution":"count = 0\nfor cmd in commands[:budget]:\n    if cmd == 'read':\n        count += 1\n    elif cmd != 'retry':\n        break\nprint(count)","hint":"Slice the command list first. A retry spends budget even though the count stays the same.","quiz":[["What happens on send?","Stop","Continue","Unknown commands require review."],["Does retry spend budget?","Yes","No","Every inspected step counts."],["Should True be accepted as a strict integer?","No","Yes","Its exact type is bool."]]},
    {"id":"day100","title":"Research assistant final","task":"Process at most budget steps. A find adds a known source ID once, in order. A finish ends with done. Any other action stops with review. Exhaustion gives paused. Print [status, collected IDs].","make":"notes = {1:'red',2:'blue'}\nsteps = [('find',1),('find',i%4),('find',2),('finish' if i%2 else 'send',0),('find',1)]\nbudget = i%7","sample":"notes = {1:'red'}\nsteps = [('find',1),('finish',0)]\nbudget = 2","start":"status = 'paused'\nids = []\nprint([status,ids])","solution":"status = 'paused'\nids = []\nfor action,key in steps[:budget]:\n    if action == 'finish':\n        status = 'done'\n        break\n    if action != 'find':\n        status = 'review'\n        break\n    if key in notes and key not in ids:\n        ids.append(key)\nprint([status,ids])","hint":"Keep state and evidence separate. Check for stop instructions before collecting evidence.","quiz":[["When is status done?","On finish","On exhaustion","Only an explicit finish completes work."],["Which sources count?","Known IDs","All IDs","Unknown IDs have no evidence."],["How often should a source appear?","Once","Every lookup","Keep the first occurrence."]]},
    {"id":"topic1","title":"Packaging waste","task":"Each carton holds capacity jars. Print the number of unused spaces after packing jars in the fewest cartons.","make":"jars = i*7\ncapacity = 3+i%8","sample":"jars = 17\ncapacity = 6","start":"print(0)","solution":"print((-jars) % capacity)","hint":"An exact multiple wastes nothing. Try subtracting the jar count from the next multiple.","quiz":[]},
    {"id":"topic2","title":"Power outage","task":"Print the longest consecutive run of zeros in readings. A nonzero reading resets the run.","make":"readings = ([0]*(i%8)+[1,0,0])*2 + [0]*(i//6)","sample":"readings = [0,1,0,0]","start":"print(0)","solution":"best = current = 0\nfor x in readings:\n    current = current+1 if x == 0 else 0\n    best = max(best,current)\nprint(best)","hint":"Maintain both the ongoing run and the longest one reached. A run can end with the data.","quiz":[]},
    {"id":"topic3","title":"Unicode address book","task":"Print how many distinct names remain after trimming, Unicode NFC normalization and case folding. NFC combines equivalent accented forms.","make":"names = ['Éva','E\\u0301VA ','AL'] + [str(j) for j in range(i)]","sample":"names = ['Éva','E\\u0301VA ','Al']","start":"import unicodedata\nprint(0)","solution":"import unicodedata\nprint(len({unicodedata.normalize('NFC',s.strip()).casefold() for s in names}))","hint":"Apply the same three transformations before creating a set.","quiz":[]},
    {"id":"topic4","title":"Reserved seats","task":"Print the first missing positive seat number from 1 up to capacity, or zero for a full room. Ignore duplicate bookings.","make":"capacity = i+1\nbooked = [j for j in range(1,capacity+1) if j != i%9]+[0]","sample":"capacity = 5\nbooked = [1,1,3]","start":"print(0)","solution":"used = set(booked)\nprint(next((j for j in range(1,capacity+1) if j not in used),0))","hint":"A set speeds up membership checks. Walk only the valid seat numbers.","quiz":[]},
    {"id":"topic5","title":"Nested invoice","task":"Print the sum of integers in an arbitrarily nested list. Empty lists contribute zero. Use a recursive helper.","make":"invoice = [i,[[],[i%4,3]],-1]","sample":"invoice = [3, [2, [1]]]","start":"def total(x):\n    pass\nprint(total(invoice))","solution":"def total(x):\n    return x if isinstance(x,int) else sum(total(v) for v in x)\nprint(total(invoice))","hint":"An integer is the base case. Apply the same function to each child list.","quiz":[]},
    {"id":"topic6","title":"Gift card ledger","task":"Create a Card with balance credit. Process charges in sequence. Decline charges above the remaining balance. Print [remaining, declined count].","make":"credit = i\ncharges = [4,8,i%7,2,6]","sample":"credit = 10\ncharges = [11,4,7]","start":"class Card:\n    pass\nprint([])","solution":"class Card:\n    def __init__(self,value):\n        self.value = value\n        self.declined = 0\n    def charge(self,n):\n        if n <= self.value:\n            self.value -= n\n        else:\n            self.declined += 1\nc = Card(credit)\nfor n in charges:\n    c.charge(n)\nprint([c.value,c.declined])","hint":"Store both counters on the same instance. A declined charge leaves its balance unchanged.","quiz":[]},
    {"id":"topic7","title":"Sensor transitions","task":"Use itertools.groupby to print consecutive [state, length] pairs. Identical states separated by another state are different groups.","make":"states = 'A'*(i%6)+'BB'+'A'*i","sample":"states = 'AAABA'","start":"from itertools import groupby\nprint([])","solution":"from itertools import groupby\nprint([[k,len(list(g))] for k,g in groupby(states)])","hint":"Consume the group iterator before advancing to the next key.","quiz":[]},
    {"id":"topic8","title":"Archive index","task":"For each path, remove every suffix from its last component. Preserve leading dots of hidden names. Print the resulting list of names.","make":"paths = ['a/.notes','x/'+str(i)+'.csv.gz','draft.txt']","sample":"paths = ['out/report.csv.gz','.env']","start":"from pathlib import PurePosixPath\nprint([])","solution":"from pathlib import PurePosixPath\nout = []\nfor path in paths:\n    p = PurePosixPath(path)\n    while p.suffix:\n        p = p.with_suffix('')\n    out.append(p.name)\nprint(out)","hint":"Repeatedly remove the last extension with with_suffix. A hidden name alone has no suffix.","quiz":[]},
    {"id":"topic9","title":"Duplicate ticket audit","task":"Using SQLite, print the sorted IDs appearing more than once. The tickets table is supplied by the starter.","make":"tickets = [j%7 for j in range(i)]","sample":"tickets = [2,3,2,3,1]","start":"import sqlite3\ndb = sqlite3.connect(':memory:')\ndb.execute('CREATE TABLE tickets(id INTEGER)')\ndb.executemany('INSERT INTO tickets VALUES (?)',[(x,) for x in tickets])\nprint([])","solution":"import sqlite3\ndb = sqlite3.connect(':memory:')\ndb.execute('CREATE TABLE tickets(id INTEGER)')\ndb.executemany('INSERT INTO tickets VALUES (?)',[(x,) for x in tickets])\nprint([r[0] for r in db.execute('SELECT id FROM tickets GROUP BY id HAVING COUNT(*) > 1 ORDER BY id')])\ndb.close()","hint":"GROUP BY assembles rows. HAVING filters grouped counts.","quiz":[]},
    {"id":"topic10","title":"Campaign cleaner","task":"Remove query parameters whose names start with utm_ from url. Keep the order of others, repeated fields, blank values and fragments. Re-encode with urlencode.","make":"url = 'https://example.org/?utm_x=ad&q='+str(i)+'&q=&lang=en#about'","sample":"url = 'https://example.org/?utm_x=a&q=hi#top'","start":"from urllib.parse import urlsplit, parse_qsl, urlencode\nprint('')","solution":"from urllib.parse import urlsplit, parse_qsl, urlencode\np = urlsplit(url)\nfields = parse_qsl(p.query,keep_blank_values=True)\nprint(p._replace(query=urlencode([(k,v) for k,v in fields if not k.startswith('utm_')])).geturl())","hint":"Use a list of pairs to avoid losing repeated fields. Replace only the query component.","quiz":[]},
    {"id":"topic11","title":"Bad record report","task":"Try int on each value. Print the zero-based positions where TypeError or ValueError occurs. Zero is valid.","make":"values = [None if j%4==0 else 'bad' if j%3==0 else str(j) for j in range(i)]","sample":"values = ['0',None,'?',4]","start":"print([])","solution":"bad = []\nfor j,v in enumerate(values):\n    try:\n        int(v)\n    except (TypeError,ValueError):\n        bad.append(j)\nprint(bad)","hint":"Catch only expected conversion errors inside the loop.","quiz":[]},
    {"id":"topic12","title":"Command builder","task":"Use shlex.join to print one POSIX command string from the supplied arguments. Preserve spaces and literal quotes without executing anything.","make":"args = ['report','--title','Day '+str(i),\"O'Brien\"]","sample":"args = ['report','my file']","start":"import shlex\nprint('')","solution":"import shlex\nprint(shlex.join(args))","hint":"Pass separate arguments to the quoting utility. Ordinary joining loses argument boundaries.","quiz":[]},
    {"id":"topic13","title":"Worker availability","task":"Jobs arrive together and run in input order. Assign each to the earliest available worker, preferring smaller indices on ties. Print final finish times per worker.","make":"workers = 1+i%4\njobs = [(j*3)%8+1 for j in range(i)]","sample":"workers = 2\njobs = [4,2,3]","start":"print([])","solution":"finish = [0]*workers\nfor duration in jobs:\n    j = min(range(workers),key=finish.__getitem__)\n    finish[j] += duration\nprint(finish)","hint":"A worker becomes available at the sum of the durations already assigned to it.","quiz":[]},
    {"id":"topic14","title":"Platform occupancy","task":"Each trip is [arrival, departure]. Print the greatest simultaneous occupancy. A departing train frees its platform before another arrives at the same instant.","make":"trips = [[j,j+1+i%5] for j in range(i)]","sample":"trips = [[1,3],[3,4],[2,5]]","start":"print(0)","solution":"events = sorted([(a,1) for a,b in trips]+[(b,-1) for a,b in trips])\nactive = peak = 0\nfor time,delta in events:\n    active += delta\n    peak = max(peak,active)\nprint(peak)","hint":"Sort entry and exit events. At equal times handle negative changes first.","quiz":[]},
    {"id":"topic15","title":"Robust sensor spread","task":"Print the median absolute deviation from the median of nonempty readings. Round to two decimals.","make":"readings = [j%7 for j in range(i)]+[500]","sample":"readings = [1,2,3,100]","start":"from statistics import median\nprint(0)","solution":"from statistics import median\nm = median(readings)\nprint(round(median(abs(x-m) for x in readings),2))","hint":"Compute a center first. Take a second median over the absolute distances.","quiz":[]},
    {"id":"topic16","title":"Classifier calibration","task":"Print the Brier score, the mean of squared differences between predicted probabilities and observed binary outcomes. Round to four places.","make":"pairs = [[j%2,(j%10)/10] for j in range(i+1)]","sample":"pairs = [[1,0.9],[0,0.3]]","start":"print(0)","solution":"print(round(sum((p-y)**2 for y,p in pairs)/len(pairs),4))","hint":"Keep the probabilities continuous. Thresholding first destroys confidence information.","quiz":[]},
    {"id":"topic17","title":"Gradient clipping","task":"Scale a vector so its Euclidean norm is at most limit. Keep shorter vectors unchanged. Print a list rounded to four decimals.","make":"v = [i,-2*i,i%5]\nlimit = i%9+1","sample":"v = [3,4]\nlimit = 2","start":"print([])","solution":"length = sum(x*x for x in v)**0.5\nfactor = limit/length if length > limit else 1\nprint([round(x*factor,4) for x in v])","hint":"Use one common scale so the direction stays the same. Guard the zero vector.","quiz":[]},
    {"id":"topic18","title":"Language model surprise","task":"Given positive token probabilities, print perplexity rounded to three places. Perplexity is exp of the negative mean natural logarithm.","make":"probs = [(j%9+1)/10 for j in range(i+1)]","sample":"probs = [0.5,0.5]","start":"from math import log,exp\nprint(0)","solution":"from math import log,exp\nprint(round(exp(-sum(map(log,probs))/len(probs)),3))","hint":"Average the logarithms before exponentiating to avoid multiplying tiny probabilities.","quiz":[]},
    {"id":"topic19","title":"Diversified retrieval","task":"Results are already ranked. Print the first k chunk IDs from distinct sources, skipping repeated sources. Each row is [source, chunk].","make":"rows = [[j%5,j] for j in range(i)]\nk = i%7","sample":"rows = [['A',2],['A',5],['B',1]]\nk = 2","start":"print([])","solution":"seen = set()\nout = []\nfor source,chunk in rows:\n    if source not in seen:\n        seen.add(source)\n        out.append(chunk)\nprint(out[:k])","hint":"Track source IDs separately from chunk IDs. Preserve rank by scanning in order.","quiz":[]},
    {"id":"topic20","title":"Agent spend guard","task":"Run an ordered list of [tool, cost] pairs until an unknown tool or unaffordable step. Only read and rank are allowed. Print [completed, remaining budget].","make":"steps = [['read',2],['rank',i%8],['write',1]]\nbudget = i","sample":"steps = [['read',3],['rank',2]]\nbudget = 4","start":"print([])","solution":"done = 0\nfor name,cost in steps:\n    if name not in ('read','rank') or cost > budget:\n        break\n    budget -= cost\n    done += 1\nprint([done,budget])","hint":"Check permissions and money before changing either counter.","quiz":[]},
    {"id":"topic21","title":"Business deadline","task":"Advance the ISO date start by n working days, excluding the starting date and skipping Saturdays and Sundays. For zero return start. Print the ISO date.","make":"start = '2024-02-23'\nn = i","sample":"start = '2024-02-23'\nn = 4","start":"from datetime import date,timedelta\nprint('')","solution":"from datetime import date,timedelta\nd = date.fromisoformat(start)\nleft = n\nwhile left:\n    d += timedelta(days=1)\n    if d.weekday() < 5:\n        left -= 1\nprint(d.isoformat())","hint":"Move one calendar day at a time and decrement the remaining work only on weekdays.","quiz":[]},
    {"id":"topic22","title":"Diverging bar chart","task":"Print [start,end] for each value in a stacked chart. Accumulate positive values to the right of zero and negative values independently to the left. Zero uses the positive side.","make":"values = [j%7-3 for j in range(i)]","sample":"values = [2,-1,3,-4]","start":"print([])","solution":"base = [0,0]\nout = []\nfor v in values:\n    side = int(v<0)\n    out.append([base[side],base[side]+v])\n    base[side] += v\nprint(out)","hint":"Track two running bases. Record each initial position before adding its value.","quiz":[]},
];
const examFor = id => practicals.find(q=>q.id===id);
const scienceExams = new Set(['day49','day56','day63','day70']);
const examKey = id => 'pyground-practical-v1-'+(window.offlineStudio.account?.uid||'guest')+'-'+id;
// IDs 9001..9100 and 9201..9222 are outside both question banks.
// Reuse the owner-scoped, monotonic completion records used for daily work.
const examNumber = id => (id.startsWith('day')?9000:9200)+Number(id.replace(/\D/g,''));
const assessmentQueue=new Map();
let activeAssessment=null;
function localExam(id){
    try{return JSON.parse(localStorage.getItem(examKey(id)))||{}}catch{return {}}
}
function examState(id){
    const local=localExam(id);
    if(!window.offlineStudio?.account)return local;
    const cloud=progress[examNumber(id)];
    return {code:local.pending?local.code:(cloud?.code??local.code),passed:!!(cloud?.completed||local.passed)};
}
function storeExam(id,row){
    try{localStorage.setItem(examKey(id),JSON.stringify(row));return true}catch{return false}
}
function flushAssessments(){
    for(const send of [...assessmentQueue.values()])send();
}
function saveExam(id,state,notice,immediate=false){
    const account=window.offlineStudio.account;
    const key=examKey(id), number=examNumber(id);
    const code=state.code,passed=!!(state.passed||examState(id).passed);
    const saved=storeExam(id,{code,passed,pending:!!account});
    if(notice)notice.textContent=account?'Waiting to sync…':saved?'Saved in this browser.':'Storage unavailable. Copy your program before leaving.';
    if(!account)return;
    const send=()=>{
        if(assessmentQueue.get(key)!==send)return;
        assessmentQueue.delete(key);
        const done=()=>{
            const current=localExam(id);
            if(assessmentQueue.has(key)||current.pending&&current.code!==code)return;
            const row=progress[number];
            storeExam(id,{code:row?.code??code,passed:!!(row?.completed||passed),migrated:true});
            if(notice)notice.textContent='Synced to PyGround.';
        };
        const fail=()=>{
            if(notice)notice.textContent=saved?'Saved locally. Edit or reconnect to retry sync.':'Sync failed. Copy your code before leaving.';
        };
        try{Promise.resolve(account.save(number,code,passed)).then(done,fail)}catch{fail()}
    };
    assessmentQueue.set(key,send);
    if(immediate)send();else setTimeout(send,650);
}
function migrateAssessments(){
    const account=window.offlineStudio?.account;
    if(!account||!account.serverReady)return;
    for(const q of practicals){
        const old=localExam(q.id), remote=progress[examNumber(q.id)];
        if(typeof old.code!=='string'||assessmentQueue.has(examKey(q.id)))continue;
        if(!remote||old.pending||old.passed&&!remote.completed||(!old.migrated&&remote.code!==old.code)){
            // Preserve both drafts when an older device reconnects after a remote edit.
            if(remote&&remote.code!==old.code){
                try{localStorage.setItem(examKey(q.id)+'-recovery',old.code)}catch{continue}
            }
            if(remote&&remote.code!==old.code&&(!old.passed||remote.completed)){
                storeExam(q.id,{code:remote.code,passed:!!remote.completed,migrated:true});
                continue;
            }
            saveExam(q.id,{code:remote?.code??old.code,passed:old.passed||remote?.completed},null,true);
        }
    }
}
function refreshAssessment(){
    if(!window.offlineStudio.account)return;
    if(location.hash==='#assessment'){examIndex();return}
    if(!activeAssessment)return;
    const {id,editor,notice,status}=activeAssessment;
    const row=progress[examNumber(id)];
    if(!row||!document.contains(editor)||assessmentQueue.has(examKey(id)))return;
    if(localExam(id).pending&&localExam(id).code!==row.code)return;
    if(row.code!==editor.value){
        if(document.activeElement===editor){
            notice.textContent='A newer draft is available. Leave the editor to load it, or edit to keep this version.';
            return;
        }
        editor.value=row.code;
        window.pygroundEditor?.refresh(editor);
    }
    if(row.completed && status.textContent==='Shift + Enter runs the sample.')status.textContent='✓ Previously passed';
    notice.textContent=window.offlineStudio.account.status;
}
function examLink(q){
    const label=q.id.startsWith('topic')?'Applied challenge':q.id==='day100'?'Final exam':'Week '+Number(q.id.slice(3))/7+' review';
    return '<a class="button" href="#assessment/'+q.id+'">'+(examState(q.id).passed?'✓ ':'')+label+' · '+esc(q.title)+'</a>';
}
function examIndex(){
    const exams=practicals.filter(q=>q.quiz.length);
    const passed=exams.filter(q=>examState(q.id).passed).length;
    const solved=days.slice(0,100).filter(q=>complete(q.id)).length;
    const list=items=>items.map(q=>'<p>'+examLink(q)+'</p>').join('');
    app.innerHTML=toolbar()+'<section class="library box reader"><div class="body"><a href="#path">← 100-day path</a><h1>Assessments</h1>'+
        '<p>Finish each week with a review session. Answer three questions and pass the practical before continuing. Revisit any week without resetting your daily work.</p>'+
        '<h2>'+(passed===15 && solved===100?'Course mastered':'Course progress')+'</h2><p>'+solved+' / 100 daily problems · '+passed+' / 15 assessments</p>'+
        '<progress aria-label="Course progress" max="115" value="'+(solved+passed)+'"></progress>'+
        '<p>Mastery requires all daily problems, all 14 reviews and the final exam, including four library assessments. '+(window.offlineStudio.account?'Drafts and passes sync to your PyGround account.':'Guest work stays in this browser. Use Backup before clearing your data.')+' This is a self-study record.</p>'+
        '<h2>Weekly reviews and final</h2>'+list(exams)+'<h2>Applied topic challenges</h2>'+list(practicals.filter(q=>!q.quiz.length))+'</div></section>';
}
function practicalProgram(q,code,sample=false){
    const count=sample?1:q.id==='day63'?6:q.id==='day56'?12:50;
    return `import contextlib, io, json, copy, traceback, ast
def _matches(expected, actual):
    if expected == actual:
        return True
    if len(actual) > 16000:
        return False
    try:
        a,b = ast.literal_eval(expected), ast.literal_eval(actual)
    except (SyntaxError, ValueError, RecursionError):
        return False
    def same(x,y):
        if type(x) in (float,int):
            return type(y) in (float,int) and x == y
        if type(x) != type(y):
            return False
        if isinstance(x,list):
            return len(x)==len(y) and all(same(u,v) for u,v in zip(x,y))
        if isinstance(x,dict):
            return x.keys()==y.keys() and all(same(x[k],y[k]) for k in x)
        return x == y
    return same(a,b)
def _attempt(program, inputs):
    output = io.StringIO()
    with contextlib.redirect_stdout(output):
        exec(program, copy.deepcopy(inputs))
    return output.getvalue().rstrip("\\n")
def _grade():
    reference = compile(${JSON.stringify(q.solution)}, "reference.py", "exec")
    try:
        submission = compile(${JSON.stringify(code)}, "answer.py", "exec")
    except SyntaxError as error:
        return {"error":str(error)}
    for i in range(${count}):
        scope = {"i":i}
        exec(${JSON.stringify(sample?q.sample:q.make)}, scope)
        inputs = {k:v for k,v in scope.items() if k not in ("i","__builtins__")}
        expected = _attempt(reference, inputs)
        try:
            actual = _attempt(submission, inputs)
        except Exception as error:
            frames = [f for f in traceback.extract_tb(error.__traceback__) if f.filename == "answer.py"]
            return {"error":type(error).__name__ + ": " + str(error)[:250] + (" at line " + str(frames[-1].lineno) if frames else ""), "inputs":repr(inputs)[:400]}
        if not _matches(expected, actual):
            return {"inputs":repr(inputs)[:400],"expected":expected[:500],"actual":actual[:500],"index":i}
    return {"passed":${count},"actual":actual[:500]}
print(json.dumps(_grade(),ensure_ascii=False))`;
}
function practicalView(id){
    const q=examFor(id);
    if(!q)return examIndex();
    const weekly=q.quiz.length>0, day=Number(id.replace(/\D/g,'')), science=scienceExams.has(id);
    const state=examState(id),key=examKey(id);
    const source=weekly?'#day/'+day:'#topic/'+day;
    const review=weekly?days.slice(day===100?98:day-7,day).map(d=>'<a href="#day/'+d.id+'">'+esc(d.title)+'</a>').join(' · '):'<a href="#theory/'+day+'">Review theory</a>';
    const questions=q.quiz.map(([ask,a,b],i)=>{
        const choices=(i+day)%2?[b,a]:[a,b];
        return '<fieldset class="prior"><legend>'+esc(ask)+'</legend>'+choices.map(t=>'<label style="display:block;padding:6px"><input type="radio" name="q'+i+'" value="'+esc(t)+'"> '+esc(t)+'</label>').join('')+'<p data-feedback></p></fieldset>';
    }).join('');
    app.innerHTML=toolbar()+'<section class="library box reader"><div class="body"><div class="studyLinks"><a href="'+source+'">← Back to '+(weekly?'day ':'topic ')+day+'</a><a href="#assessment">All assessments</a></div>'+
        '<h1>'+esc(q.title)+'</h1><p>'+review+'</p>'+questions+
        '<section class="experiment"><h2>Practical</h2><p>'+esc(q.task)+'</p>'+
        (science?'<p>Uses real scientific packages. First launch may take a minute. For offline study use the local science pack.</p>':'')+
        '<p>Sample input · supplied automatically</p><pre>'+esc(q.sample)+'</pre><p>Write a program using these names. Print exactly the requested result. The sample and graded inputs differ.</p>'+
        '<label>Python program<textarea id="practicalCode" rows="12" maxlength="24000" spellcheck="false"></textarea></label>'+
        '<div class="studyLinks"><button id="tryPractical">Run sample</button><button class="submit" id="gradePractical">Submit assessment</button></div>'+
        '<pre role="status" id="practicalResult"></pre><small id="practicalSaved"></small><details><summary>Hint</summary><p>'+esc(q.hint)+'</p></details>'+
        '<details><summary>Reveal reference program</summary><pre>'+esc(q.solution)+'</pre></details></section>'+
        (weekly&&day<100?'<p><a href="#day/'+(day+1)+'">Continue to day '+(day+1)+' →</a></p>':'')+'</div></section>';
    const editor=$('#practicalCode'),status=$('#practicalResult'),notice=$('#practicalSaved');
    const radios=Array.from(app.querySelectorAll('input[type=radio]'));
    const feedback=Array.from(app.querySelectorAll('[data-feedback]'));
    const buttons=[$('#tryPractical'),$('#gradePractical')];
    editor.value=state.code??q.start;
    const save=(immediate=false)=>{
        state.code=editor.value;
        saveExam(id,state,notice,immediate===true);
    };
    status.textContent=state.passed?'✓ Previously passed':'Shift + Enter runs the sample.';
    activeAssessment={id,editor,notice,status};
    editor.oninput=save;
    editor.onblur=()=>{if(assessmentQueue.has(key))flushAssessments();else if(window.offlineStudio.account)refreshAssessment()};
    if(window.offlineStudio.account){
        notice.textContent=window.offlineStudio.account.status;
        let recovery;
        try{recovery=localStorage.getItem(key+'-recovery')}catch{}
        if(recovery&&recovery!==editor.value){
            const b=document.createElement('button');
            b.textContent='Restore earlier device draft';
            b.onclick=()=>{if(confirm('Replace this editor with the earlier draft?')){editor.value=recovery;window.pygroundEditor?.refresh(editor);save();b.remove()}};
            notice.after(b);
        }
    }
    window.pygroundAutocomplete?.attach(editor);
    window.pygroundEditor?.attach(editor);
    async function run(sample){
        if(buttons[0].disabled)return;
        const score=q.quiz.reduce((total,[ask,answer,b,why],i)=>{
            const checked=radios.find(r=>r.name==='q'+i&&r.checked);
            const correct=checked?.value===answer;
            if(!sample)feedback[i].textContent=checked?(correct?'Correct. ':'Review. ')+why:'Choose an answer.';
            return total+Number(correct);
        },0);
        const submitted=editor.value;
        const intro=!sample&&weekly?'Quiz '+score+' / 3\n':'';
        buttons.forEach(b=>b.disabled=true);
        status.textContent=intro+(science?'Loading packages and checking your program…':'Checking…');
        try{
            const runner=science?window.pygroundScienceRunner:window.pygroundRunner;
            const [row]=await runner.run({day:1,code:practicalProgram(q,editor.value,sample),cases:[{args:[],expected:''}]});
            if(row.error)throw Error(row.error);
            if(editor.value!==submitted){status.textContent='The draft changed during grading. Run the current version again.';return}
            const report=JSON.parse(row.output);
            if(report.passed){
                const success=!sample&&score===q.quiz.length;
                status.textContent=intro+(sample?'Sample passed\n'+report.actual:report.passed+' practical checks passed. '+(success?'✓ Assessment passed':'Complete the quiz and submit again.'));
                if(success&&document.contains(editor)){state.passed=true;save(true)}
            }else status.textContent=intro+(report.inputs?'Input '+report.inputs+'\n':'')+(report.error||'Expected '+report.expected+'\nReceived '+report.actual);
        }catch(error){status.textContent=intro+error.message}
        finally{buttons.forEach(b=>b.disabled=false)}
    }
    buttons[0].onclick=()=>run(true);
    buttons[1].onclick=()=>run(false);
    editor.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.shiftKey){e.preventDefault();run(true)}});
    window.scrollTo(0,0);
}
