// Moving the input redraws the computed values. Every chart has an equivalent text table.
const mathLabs = [
[42,'Mean and influence','Last reading',0,30,1,12,'For [2, 4, x], the mean is (6 + x) / 3. Increase x by three. Only one of three contributions changes, so the mean rises by one.','The mean minimizes the sum of squared distances. Moving a proposed center by h away from the mean adds 3h² to that sum. The cross term vanishes because the signed deviations from the mean add to zero.','Find x that makes the mean six.', 'Set x to 12. The total must be 18.',x=>({Total:6+x,Mean:(6+x)/3,Median:[2,4,x].sort((a,b)=>a-b)[1]})],
[46,'Variance and standard deviation','Third reading',-10,20,1,8,'Center [2, 5, x] by subtracting its mean m. Sum the squared deviations, then divide by three. Square root returns the result to the original units.','For a population, E[(X − m)²] expands to E[X²] − m². Directly subtracting two large nearby quantities can lose precision. Centering first avoids that cancellation. Estimating population variance from a random sample uses n − 1 instead.','Which x minimizes variance?', 'The midpoint 3.5 minimizes it. With whole numbers 3 and 4 tie.',x=>{const m=(7+x)/3,v=((2-m)**2+(5-m)**2+(x-m)**2)/3;return {Mean:m,Variance:v,'Standard deviation':Math.sqrt(v)}}],
[47,'Feature scaling','Measurement',-5,15,1,6,'Use reference bounds 0 and 10. Subtract the lower endpoint and divide by the width. Standardization instead subtracts the training mean of 5 and divides by its standard deviation of 2.','A new point can lie beyond the training bounds. Scaling is an affine transformation, so every difference is multiplied by the same factor. Fitting bounds again on the test set changes the coordinate system and leaks information.','Does min-max scaling always produce a number between zero and one?', 'No. A held-out reading of 15 maps to 1.5.',x=>({'Min-max':x/10,'Standard score':(x-5)/2,'Clipped min-max':Math.min(1,Math.max(0,x/10))})],
[48,'Rolling windows','Window width',1,6,1,3,'Readings are [2, 2, 10, 2, 2, 2]. Average the last w values at each complete window. Increase the width to see how a short spike spreads over several windows.','An efficient rolling sum adds the new item and removes the oldest. Each shift costs constant time. The trailing window uses no future observations, unlike a centered average.','At which width is the peak ten?', 'Only width one leaves the spike unchanged.',x=>{const a=[2,2,10,2,2,2];return Object.fromEntries(a.slice(x-1).map((_,i)=>['End '+(i+x),a.slice(i,i+x).reduce((p,q)=>p+q)/x]))}],
[53,'Linear predictions','Slope',-3,4,0.25,1,'The model predicts y = wx + 1. A unit increase in x changes the prediction by w. The intercept stays fixed as w moves.','Differences between predictions equal w times the difference in inputs. If input units change from meters to centimeters, divide w by 100 to preserve predictions.','Which slope gives the same prediction everywhere?', 'Zero leaves only the intercept.',w=>({'Input −2':-2*w+1,'Input 0':1,'Input 2':2*w+1,'Input 4':4*w+1})],
[54,'Absolute and squared loss','Prediction',-5,15,0.5,9,'The observed value is 5. Subtract it from the prediction. Absolute loss removes the sign and squared loss multiplies the residual by itself.','For an error e, changing the prediction by h changes squared loss by 2eh + h². Its slope grows with error. Absolute loss has slope of magnitude one away from zero, so an extreme point has less influence.','Where are the two losses equal?', 'At residuals of zero or plus or minus one.',x=>({Residual:x-5,Absolute:Math.abs(x-5),Squared:(x-5)**2})],
[55,'Least squares','Candidate slope',-1,5,0.1,1,'Fit a line through the origin to (1,2), (2,4), (3,6). The errors are w−2, 2(w−2) and 3(w−2). Their squared sum is 14(w−2)².','Differentiate the squared sum to obtain 28(w−2). Setting it to zero gives w=2. The second derivative is 28, so this solution is a minimum. When fitting an intercept as well, center both variables before applying this reasoning.','Which slope gives zero gradient?', 'At w = 2 every residual is zero.',x=>({'Squared error':14*(x-2)**2,Gradient:28*(x-2),'Prediction at 3':3*x})],
[56,'Decision thresholds','Cutoff',0,1,0.05,0.5,'Scores [0.1, 0.4, 0.6, 0.9] have true labels [0, 1, 0, 1]. Predict positive at or above the cutoff. Count false alarms and missed cases separately.','A threshold is a policy choice. Suppose each missed positive costs four units and each false alarm costs one. For a perfectly calibrated probability p, predicting positive costs 1−p in expectation and predicting negative costs 4p. The break-even cutoff is 0.2.','Which cutoff gets both positives with just one false alarm?', 'Any cutoff greater than 0.1 and at most 0.4.',x=>{const fp=Number(.1>=x)+Number(.6>=x),fn=Number(.4<x)+Number(.9<x);return {'False alarms':fp,Misses:fn,Cost:fp+4*fn}}],
[58,'Precision, recall and F1','True positives',0,12,1,7,'There are 12 actual positives and 3 false alarms. Precision divides correct positives by the number predicted positive. Recall divides them by the number of actual positives.','F1 is the harmonic mean 2PR/(P+R). Substituting the count formulas gives 2TP/(2TP+FP+FN). This form also handles zero true positives when the denominator is positive.','When are nonzero precision and recall equal?', 'At nine true positives the false alarm and missed counts are both three.',x=>({Precision:x/(x+3),Recall:x/12,F1:2*x/(x+15)})],
[59,'Nearest neighbors','Query coordinate',0,10,0.25,4,'Compare a query at (x, 2) to A at (2, 1) and B at (8, 1). Each squared distance adds a horizontal square to a vertical square of one.','Both distances contain x². Subtracting them cancels that term, so the equal-distance boundary is a straight line. Changing the scale of one feature can change the boundary when both coordinates differ.','Find the tie.', 'At x = 5 each squared distance is ten.',x=>({'A squared':(x-2)**2+1,'B squared':(x-8)**2+1})],
[61,'Projection and dot products','Second component',-5,5,.25,2,'Multiply corresponding coordinates of [2, x] and [3, −2]. Add the products to get 6 − 2x. The sign tells whether the vectors point broadly together or apart.','The signed projection length along the second vector divides the dot product by its length √13. A zero dot product between nonzero vectors means they meet at a right angle.','Find perpendicular vectors.', 'Set x to three. The products cancel.',x=>({'First term':6,'Second term':-2*x,Dot:6-2*x,Projection:(6-2*x)/Math.sqrt(13)})],
[62,'Cosine geometry','Angle in degrees',0,180,5,60,'Compare [1, 0] with a vector of length two at the chosen angle. Its horizontal component is twice the cosine of the angle. Divide the dot product by both lengths.','The Cauchy–Schwarz inequality bounds the absolute dot product by the product of the lengths, keeping cosine in [−1, 1]. Multiplying by a positive scale leaves cosine unchanged. A zero vector requires a separate policy.','Why does the sign change at 90 degrees?', 'The horizontal component changes direction as the angle crosses 90 degrees.',x=>({Dot:2*Math.cos(x*Math.PI/180),Cosine:Math.cos(x*Math.PI/180)})],
[63,'Activation and gradient flow','Preactivation',-6,6,.25,-2,'ReLU returns max(0, x). A leaky ReLU keeps one tenth of a negative input. A sigmoid maps values into the open interval from zero to one.','A ReLU has derivative zero on the negative side and one on the positive side. At zero software chooses a convention. The sigmoid derivative s(1−s) shrinks near either extreme. Repeatedly multiplying small derivatives attenuates gradients.','How large can the sigmoid derivative become?', 'At x = 0, s = 0.5 so its derivative reaches 0.25.',x=>{const s=1/(1+Math.exp(-x));return {ReLU:Math.max(0,x),Leaky:Math.max(x*.1,x),Sigmoid:s,'Sigmoid slope':s*(1-s)}}],
[64,'Softmax and temperature','Temperature',.1,4,.1,1,'For logits [3, 2, 0], subtract three, divide each shifted score by temperature T and exponentiate. Divide by their sum. Smaller temperatures sharpen the leading choice.','Subtracting a common constant multiplies every exponential by the same factor, which cancels. The ratio of probabilities for the first two options is exp(1/T). As T grows that ratio approaches one.','What happens as temperature approaches zero from above?', 'Nearly all probability goes to the unique highest logit.',x=>{const a=Math.exp(-1/x),b=Math.exp(-3/x),s=1+a+b;return {'First probability':1/s,Second:a/s,Third:b/s}}],
[65,'Gradient descent stability','Learning rate',0,1.5,.05,.25,'Loss is (w−3)². Start at w=1 with gradient −4. The next weight is 1 + 4 times the learning rate. Compare the old and new losses.','After each step the distance from the optimum is multiplied by |1−2r|. Convergence requires this factor to be below one, so 0 < r < 1. A rate of one oscillates forever unless the starting point is already optimal.','Which rate reaches the minimum in one step?', 'With r = 0.5 the new weight is three.',r=>({'Old loss':4,'New weight':1+4*r,'New loss':(4*r-2)**2})],
[66,'Perceptron update','Weight',-4,4,.5,-2,'For a positive example with feature 2, the score is 2w. If the margin is zero or negative, add the feature times the positive label. Otherwise leave the weight alone.','The margin is y(w·x). One update adds yx to w, increasing the margin for that example by the squared length of x because y²=1. Improvement on this example can still reduce the margin for another example.','How much does the margin increase on a mistake?', 'Four, since the feature is two.',w=>({'Old margin':2*w,'New margin':2*(w<=0?w+2:w)})],
[68,'K-means update','Current center',0,10,.5,8,'Suppose a cluster currently owns the points 1, 2 and 6. Compare its total squared distance at the selected center with the distance at the mean.','Writing each value as its mean plus a deviation lets the squared distances split into a constant and three times the squared distance from the mean. Updating a center cannot increase loss for fixed assignments. Different starting centers can still yield different final groups.','Where does the loss reach its minimum?', 'At three, with a sum of squares of fourteen.',x=>({'Current loss':14+3*(x-3)**2,'Updated loss':14})],
[70,'Discounted rewards','Discount factor',0,1,.05,.9,'An action earns two immediately and its best future value is eight. Discount that estimate by γ. Move halfway from a current value of four toward the target.','The update adds α times the temporal difference, reward + γ max Q(next) − Q(current). Terminal transitions have no future term. For a constant reward r and γ below one, the infinite geometric sum is r/(1−γ).','When is the estimate unchanged?', 'At γ = 0.25 the target is four.',g=>({'Immediate reward':2,Target:2+8*g,'Updated estimate':3+4*g})],
[75,'Token smoothing','Pseudocount',0,5,.25,1,'Three candidate tokens were observed 6, 2 and 0 times. Add the same pseudocount to each before normalizing. This gives an unseen candidate some probability.','The denominator increases by three times the pseudocount. Additive smoothing prevents infinite negative log loss on unseen tokens, at the cost of reducing the probability of frequent ones. Large pseudocounts push the distribution toward uniform.','Which candidate gains the most probability?', 'The unseen token gains the most.',a=>({Frequent:(6+a)/(8+3*a),Rare:(2+a)/(8+3*a),Unseen:a/(8+3*a)})],
[78,'Pooling embeddings','Copies of first token',1,8,1,2,'Average several copies of [3, 0] with a single [0, 3]. Count repeated tokens in the denominator. Watch which coordinate becomes dominant.','A mean of vectors is a convex combination. Its coordinates remain within the input ranges. Pooling in this way ignores word order, so reversing a sentence leaves its mean unchanged even when its meaning changes.','Where are the coordinates equal?', 'One copy of each gives [1.5, 1.5].',x=>({'First coordinate':3*x/(x+1),'Second coordinate':3/(x+1)})],
[79,'Scaled dot-product attention','Query strength',-5,5,.25,1,'Two keys have scores q and −q. Divide by √2 for a two-dimensional key, apply softmax, then combine value vectors [1,0] and [0,1]. The output coordinates are the two weights.','For independent unit-variance coordinates, a d-term dot product has variance d. Dividing by √d stabilizes that scale before softmax. The ratio of weights here is exp(√2 q). A mask can exclude a location before normalization.','How do you give both locations equal weight?', 'Set the query strength to zero.',x=>{const a=1/(1+Math.exp(-Math.SQRT2*x));return {'First coordinate':a,'Second coordinate':1-a}}],
[81,'TF-IDF weighting','Documents containing term',1,100,1,10,'Among 100 documents, a term appears in df of them. Its smoothed inverse document frequency is 1 + ln(101/(1+df)). Multiply by a within-document frequency of 0.3.','Logarithms compress large ratios. Increasing document frequency lowers the score without making it negative. Use only the training corpus to fit these weights, then reuse them for incoming queries.','What is IDF when every document contains the term?', 'One. The logarithm of one is zero.',x=>{const idf=1+Math.log(101/(1+x));return {IDF:idf,'TF-IDF':.3*idf}}], 
[84,'Ranking quality','Rank of sole relevant hit',1,10,1,3,'With only one relevant document at rank r, reciprocal rank is 1/r. A top-three hit counts only whether the document appears in the first three.','Discounted gain values early results more. With one binary relevant item the ideal gain is one and normalized gain is 1/log₂(r+1). Reciprocal rank ignores every relevant item after the first. Choose the metric to match the search task.','At what rank does a top-three hit become zero?', 'Rank four, even though reciprocal rank remains 0.25.',r=>({'Reciprocal rank':1/r,'Hit at 3':Number(r<=3),'Discounted gain':1/Math.log2(r+1)})]
];
const datasetLabs=[
    ['digits','Handwritten digit reader','Train a classifier on 1,797 real handwritten digit images. Each 8 × 8 image is represented by 64 pixel intensities. Hold out 20% with a fixed seed. Inspect the predicted digit, then compare accuracy with always guessing zero.','Change the number of neighbors from 3 to 7 and compare held-out accuracy. Keep the split fixed so only one variable changes.',`from sklearn.datasets import load_digits
from sklearn.neighbors import KNeighborsClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, confusion_matrix

X,y = load_digits(return_X_y=True)
train,test,labels,truth = train_test_split(X,y,test_size=0.2,random_state=8,stratify=y)
model = KNeighborsClassifier(n_neighbors=3)
model.fit(train, labels)
pred = model.predict(test)
print("Pixels from one test image")
for row in test[0].reshape(8,8):
    print("".join(" .:-=+*#%@"[round(x*9/16)] for x in row))
print("Predicted", int(pred[0]), "actual", int(truth[0]))
print("Accuracy", round(accuracy_score(truth,pred),3))
print("Zero baseline", round(float((truth==0).mean()),3))
print("Rows are true digits, columns are predictions")
print(confusion_matrix(truth,pred))`],
    ['wine','Wine chemistry clusters','Use 13 measured chemical properties of 178 wine samples. StandardScaler centers and scales each property. K-means assigns each sample to the nearest center, then updates the centers. We reserve the known classes for comparison.','Compare two, three and four clusters. The adjusted Rand index compares pairs of assignments while correcting for chance. One indicates perfect agreement even if cluster names are swapped.',`from sklearn.datasets import load_wine
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans
from sklearn.metrics import adjusted_rand_score, silhouette_score
import pandas as pd

data = load_wine(as_frame=True)
frame = data.data.dropna()
print(frame.describe().loc[["mean","std"]].iloc[:, :3])
X = StandardScaler().fit_transform(frame)
km = KMeans(n_clusters=3,random_state=7,n_init=5)
groups = km.fit_predict(X)
truth = data.target.loc[frame.index]
print(pd.crosstab(truth, groups))
print("Silhouette", round(silhouette_score(X,groups),3))
print("Adjusted Rand", round(adjusted_rand_score(truth,groups),3))`],
    ['iris','Flower model comparison','Train two classifiers on the same Iris features. Cross-validation rotates the validation fold so each training observation is evaluated once. Select by mean validation accuracy before using the test set.','Remove the petal features by slicing X[:, :2]. Compare validation scores. Do not select the model by looking at the held-out scores.',`from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.tree import DecisionTreeClassifier
from sklearn.neighbors import KNeighborsClassifier

X,y = load_iris(return_X_y=True)
train,test,labels,truth = train_test_split(X,y,random_state=9,stratify=y)
models = {"Tree": DecisionTreeClassifier(max_depth=3,random_state=1),
          "Neighbors": KNeighborsClassifier(n_neighbors=5)}
scores = {}
for name, model in models.items():
    scores[name] = float(cross_val_score(model,train,labels,cv=4).mean())
    print(name,"validation",round(scores[name],3))
best = max(scores,key=scores.get)
model = models[best].fit(train,labels)
print("Selected",best)
print("Final test",round(model.score(test,truth),3))`],
    ['search','Search a Python handbook','Build a search engine over the Python documentation bundled with the interpreter. TfidfVectorizer weights terms by rarity. Cosine similarity ranks paragraphs by direction instead of raw length. Return the best evidence only when a query overlaps the corpus.','Try a query about inserting an element. Then search for a term outside the vocabulary. Inspect the score before supplying evidence to a language model.',`from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

methods = [list.append, list.insert, list.pop, list.reverse,
           str.split, str.join, str.replace, dict.get, dict.update]
docs = [m.__doc__ for m in methods]
index = TfidfVectorizer(stop_words="english")
matrix = index.fit_transform(docs)
question = "remove item index"
query = index.transform([question])
scores = cosine_similarity(query,matrix)[0]
if scores.max() == 0:
    print("No evidence")
else:
    for i in scores.argsort()[::-1][:3]:
        if scores[i] > 0:
            print(methods[i].__qualname__,round(float(scores[i]),3),docs[i])`]
];
const labShell=body=>toolbar()+'<section class="library box reader"><div class="body"><div class="studyLinks"><a href="#labs">All labs</a><a href="#path">Daily path</a><a href="#assessment">Assessments</a></div>'+body+'</div></section>';
function labsView(id){
    const visual=mathLabs.find(r=>String(r[0])===id);
    const data=datasetLabs.find(r=>r[0]===id);
    if(visual)return mathView(visual);
    if(data)return datasetView(data);
    if(id==='model')return modelView();
    app.innerHTML=labShell('<h1>Math &amp; AI labs</h1><p>Change one variable at a time. Predict the outcome, then compare it with the calculation.</p>'+
        '<h2>Data projects</h2>'+datasetLabs.map(([key,title,about])=>'<article class="worked"><h3><a href="#labs/'+key+'">'+esc(title)+' →</a></h3><p>'+esc(about)+'</p></article>').join('')+
        '<p><a class="button" href="#labs/model">Build a local AI tutor →</a></p><h2>Interactive mathematics</h2>'+
        mathLabs.map(([day,title])=>'<p><a href="#labs/'+day+'">Day '+day+' · '+esc(title)+'</a></p>').join(''));
    window.scrollTo(0,0);
}
function mathView([day,title,label,min,max,step,initial,lesson,advanced,question,answer,compute]){
    app.innerHTML=labShell('<h1>'+esc(title)+'</h1><a href="#day/'+day+'">Day '+day+' lesson</a><p>'+esc(lesson)+'</p><section class="worked"><h2>Try it</h2><label for="parameter">'+esc(label)+'</label> <output for="parameter" id="reading"></output><input id="parameter" type="range" style="display:block;width:100%;accent-color:#1865bf" min="'+min+'" max="'+max+'" step="'+step+'" value="'+initial+'"><div id="mathPlot" aria-live="polite"></div><button id="resetMath">Reset value</button></section><h2>Why it works</h2><p>'+esc(advanced)+'</p><h2>Check yourself</h2><p>'+esc(question)+'</p><details><summary>Show reasoning</summary><p>'+esc(answer)+'</p></details>');
    const control=$('#parameter');
    const range=Array.from({length:Math.round((max-min)/step)+1},(_,i)=>Object.values(compute(Number((min+i*step).toFixed(6))))).flat();
    const lower=Math.min(...range,0),upper=Math.max(...range,0.001),span=upper-lower;
    const pos=x=>100*(x-lower)/span;
    const render=()=>{
        $('#reading').textContent=control.value;
        $('#mathPlot').innerHTML=Object.entries(compute(Number(control.value))).map(([key,value],i)=>
            '<div style="margin:16px 0"><strong>'+esc(key)+'</strong> · '+Number(value.toFixed(4))+'<div aria-hidden="true" style="position:relative;margin-top:6px;height:16px;background:#edf1f6;border-radius:4px;overflow:hidden"><i style="position:absolute;left:'+Math.min(pos(0),pos(value))+'%;width:'+Math.abs(pos(value)-pos(0))+'%;height:100%;background:'+['#1769ad','#047c69','#a24e16','#7543b2'][i%4]+'"></i><i style="position:absolute;left:'+pos(0)+'%;height:100%;border-left:1px solid #172342"></i></div></div>').join('');
    };
    control.oninput=render;
    $('#resetMath').onclick=()=>{control.value=initial;render()};
    render();window.scrollTo(0,0);
}
function datasetView([id,title,about,task,code]){
    app.innerHTML=labShell('<h1>'+esc(title)+'</h1><p>'+esc(about)+'</p><p>'+esc(task)+'</p><section class="experiment"><p>The science runtime loads on the first run. Edits stay on this device.</p><label>Project code<textarea spellcheck="false" id="dataCode" rows="19" maxlength="24000"></textarea></label><div class="studyLinks"><button id="dataRun">Run project</button><button id="dataReset">Restore starter</button></div><pre role="status" id="dataResult">Shift + Enter runs your program.</pre></section>');
    const editor=$('#dataCode'),button=$('#dataRun'),status=$('#dataResult'),key='pyground-dataset-'+(window.offlineStudio.account?.uid||'guest')+'-'+id;
    editor.value=code;
    try{editor.value=localStorage.getItem(key)??code}catch{}
    editor.oninput=()=>{try{localStorage.setItem(key,editor.value)}catch{status.textContent='Could not save the draft. Copy it before leaving.'}};
    window.pygroundAutocomplete?.attach(editor);
    window.pygroundEditor?.attach(editor);
    $('#dataReset').onclick=()=>{if(confirm('Replace this draft with the supplied example?')){editor.value=code;window.pygroundEditor?.refresh(editor);editor.oninput()}};
    editor.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.shiftKey){e.preventDefault();button.click()}});
    button.onclick=async()=>{
        button.disabled=true;
        status.textContent='Preparing science packages and running your project…';
        try{
            const [row]=await window.pygroundScienceRunner.run({day:1,cases:[],code:editor.value});
            status.textContent=row.output||row.error||'No output. Try print().';
        }catch(err){status.textContent=err.message}finally{button.disabled=false}
    };
    window.scrollTo(0,0);
}
function modelView(){
    app.innerHTML=labShell(`<h1>Build a local AI tutor</h1><p>Download one Python script. Start with keyword retrieval, add a local language model, then let the model select a tightly limited tool. Review its answer against the retrieved passages.</p>
    <a class="button" download="pyground_ai.py" href="./src/pyground_ai.py">Download pyground_ai.py</a>
    <h2>1. Test retrieval without a model</h2><p>Use Python 3.10 or newer. Open a terminal in the download folder. Run the checks and search the included notes. Each document is a single passage.</p><pre>python pyground_ai.py --self-test
python pyground_ai.py --mode search --question "gradient descent"</pre>
    <h2>2. Connect a model</h2><p>Install <a href="https://ollama.com/download" target="_blank" rel="noopener">Ollama</a> on your computer. Start it, then download the model once if needed. The download is several gigabytes. To use another installed model, add --model followed by its name.</p><pre>ollama list
ollama pull phi3
python pyground_ai.py --mode chat --question "Explain a Python set"</pre>
    <h2>3. Ground the answer in evidence</h2><p>The script ranks notes using TF-IDF and cosine similarity. The top matches become context. It displays the actual retrieved passages below the generated answer. Compare the same question in chat and retrieval modes. Models can produce incorrect answers.</p>
    <pre>python pyground_ai.py --mode rag --question "Why does softmax subtract the largest logit?"</pre>
    <p>To use your own study notes, save one passage per line in a UTF-8 text file and add --notes notes.txt. Use a local model and practice data. Only the selected passages and question go to the local Ollama endpoint.</p>
    <h2>4. Route to a tool</h2><p>The model chooses between a mean calculation, document search and review. Python validates numeric inputs and runs the calculation. Unknown operations stop for review. Try an unsupported action and check that the agent stops.</p>
    <pre>python pyground_ai.py --mode agent --question "mean 2 6"</pre><p>The expected arithmetic result is 4. Model routing can vary. Check the displayed inputs before accepting a result.</p>`);
    window.scrollTo(0,0);
}
