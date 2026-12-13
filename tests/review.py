"""Recompute the published exercise packs without importing any generator code."""
from collections import Counter
from datetime import date, timedelta
from fractions import Fraction
from itertools import combinations, product, groupby
from pathlib import Path
from statistics import median_low, median, pvariance
from urllib.parse import urlparse, unquote, quote, parse_qsl
import binascii, calendar, csv, json, math, re, shlex, sys

def slices(a):
    return [a[i:j] for i in range(len(a)) for j in range(i+1,len(a)+1)]

def prefixes(a):
    return [a[:j] for j in range(1,len(a)+1)]

def unique(a):
    return [x for i,x in enumerate(a) if x not in a[:i]]

def pairs(a):
    return list(zip(a,a[1:]))

def measure(t,row,rows,i):
    if t in (14,15,18):
        a=row
    else:
        a,b=row
    if t==1:
        bits=list(zip(f'{a:05b}',f'{b:05b}'))
        return [math.ceil(a/b),math.ceil(a/b)*b-a,19*a-a//b*3,int(a/b*100+1e-9),
                max(x for x in range(1,31) if not(a%x or b%x)),a*b//math.gcd(a,b),
                sum(x!=y for x,y in bits),bits.count(('1','1')),len(bin(a*b))-2,
                int(math.hypot(a,b)),a+b+a+b,b**2*a,abs(a-round(a/b)*b),a*32+b,a**b%100]
    if t==2:
        l,h=sorted(row)
        primes=[2,3,5,7,11,13,17,19,23,29]
        k=l//2
        return [a-min(a,b),(b-a)*(1+(a>b)),sorted(row)[1-a%2],math.ceil(l/2),
                sum(range(1,a+1))-sum(range(b,a+1,b)),sum(math.gcd(a,b)%j==0 for j in range(1,l+1)),
                min(j for j in range(2,32) if min(a%j,b%j)>0),sorted([a,b,b*2])[1],
                max(0,math.ceil(math.log2(a/b))),h-l+1-h//3+(l-1)//3,
                b-a if b>=a else a*3,k*(k+1),sum(a-j for j in range(0,a,b)),
                b*((a+1)//2 if a%2 else -a//2),sum(l<=p<=h for p in primes)]
    if t==3:
        z=a+b
        return [len(a.strip()),len(a.split())+len(b.split()),sum(c in b for c in set(a)),
                len(set(filter(str.isalpha,z.casefold()))),sum(int(c) for c in b if c in '0123456789'),
                len(a.encode())+len(b.encode()),len(list(filter(str.isupper,z))),
                sum(flag for flag,_ in groupby(a,lambda c:c.isascii() and c.isalpha())),
                max(len(a),len(b))-sum(x==y for x,y in zip(a,b)),len(a.ljust(len(b)))-len(a),
                sum(ord(c)%97 for c in a)%97,max(map(len,re.split(r'\W+',a+' '+b))),
                sum(c in 'aeiouAEIOU' for c in z),len(a)-len(unique(a)),
                len(re.match(r'[^\W\d_]*',b).group())]
    if t==4:
        c=a+b
        match=sum(min(a.count(k),b.count(k)) for k in set(c))
        return [sum(x in b for x in set(a)),sum((x in a)!=(x in b) for x in set(c)),match,
                len(a)-match,sum(unique(c)),len(b)-len(unique(b)),sum(x==y for x,y in zip(a,b)),
                sorted(c)[-1]-sorted(c)[0],max(c.count(x) for x in c),len(unique(list(zip(a,b)))),
                sum(unique(c)[:3]),sum(x==y for x in a for y in b),
                sum(j for j,x in enumerate(a) if x not in a[j+1:]),len(set(a))*len(set(b)),
                sum(max(row,key=len)[min(len(a),len(b)):])]
    if t==5:
        return [a*b,a+(7 if b%2 else b),a**2-b,sum(int(c) for c in str(pow(a,b))),2*max(a,b),
                sum(math.comb(a-k,k) for k in range(a//2+1))%(b+1),
                len(bin(a*b))-len(bin(a*b).rstrip('0')),sum(x for x in range(1,b+1) if not a%x),
                [a+b,a*b,a-b][b%3],sum(abs(j-a) for j in range(1,b+1)),min(a,2*b),
                min(range(b+1),key=lambda j:(abs(a-j*j),j)),((a+1)*2**b-1)%101,a**3%b,(a+b+2)//3]
    if t==6:
        return [a-b if a>=b else a-b-5,min(a,int(b/3)),a-min(a,b),0 if b>a or b%2 else b,
                (a+b-1)//b,max(a+a,b+b+b),divmod(a,b)[1],min(a//2,b),a+(10 if b>10 else b),
                a-(b-b//5),(100*b+a-1)//a,a*(1 if b<10 else 2 if b<20 else 3),
                (a*b+99)//100,a if b>a-3 else a-b,a+b-int(min(row)/4)]
    if t==7:
        n=len(a)
        return [sum(a[:b]),a[b%n],sum(a[j]*a[j-1] for j in range(1,n)),
                sum(a[next((j for j,x in enumerate(a) if x>=b),n):]),
                sum(a[:next((j for j,x in enumerate(a) if x>b),n)]),
                sum(a[j]+a[k]<=b for j in range(n) for k in range(j)),sum(map(sum,prefixes(a))),
                sum(sum(p)<b for p in prefixes(a)),sum(a[::2]),sum((a*b)[:b]),
                sum(abs(x-b-j) for j,x in enumerate(a)),1+sum(x!=y for x,y in pairs(a)),
                len({(x,y) for j,x in enumerate(a) for k,y in enumerate(a) if j!=k}),
                sum(min(x,y)<b<=max(x,y) for x,y in pairs(a)),sum(a[::b])]
    if t==8:
        folder,_,file=a.rpartition('/')
        stem=file.rsplit('.',1)[0]
        return [1+a.count('/'),len(file)-len(file.split('.')[0]),len(stem),len(a.encode())+1+len(b.encode()),
                len(b.encode()),len(json.dumps(b))-len(b),len(folder or '.'),len(file),
                4*math.ceil(len(b.encode())/3),binascii.crc32(b.encode())%101,len(re.findall(r'\S+',b)),
                len(folder) if folder else -1,len(a)-len(file)+len(stem)+4,len(json.dumps([a,b]))-1,
                2*len(file.encode())]
    if t==9:
        revenues=[x*y for x,y in rows]
        price=[y for x,y in rows]
        return [a*b,rows[i-1][0] if i else 0,a*b-(revenues[i-1] if i else 0),
                sum(x for x,y in rows if y==b),sum(revenues[:i+1]),1+sum(x>a for x,y in rows),
                1+len({p for p in price if p<b}),sum(revenues[max(i-2,0):i+1]),min(x for x,y in rows[i:]),
                (price+[b])[i+1],b-price[0],a*b-10*(a>=12),
                1+sum(v<a*b for v in revenues)+revenues[:i].count(a*b),
                price[:i+1].count(b),max(price[:i+1])]
    if t==10:
        u=urlparse(a)
        return [len(a.encode()),len(u.query),len(u.path.strip('/').split('/')) if u.path.strip('/') else 0,
                int(str(b)[0]),len(a)*(b>=400),len(unquote(u.path)),len(a.split('#')[0]),
                len(u.hostname)*int(str(b)[0]),len(u.query.split('&')) if u.query else 0,
                len(u.path) if 300<=b<400 else b%100,int(str(b)[-2:]),len(quote(a,safe=''))+b,
                b if b>=500 or b in [408,429] else 0,sum(len(v) for _,v in parse_qsl(u.query)),
                a.index('#') if '#' in a else -1]
    if t==11:
        valid=a is not None and bool(re.fullmatch(r'[+-]?\d+',a.strip()))
        x=int(a) if valid else 0
        return [x if valid else b,sorted([0,x,b])[1],b*int(not valid),abs(b-x) if valid else -1,
                abs(x) if valid else -b,math.floor(b/x) if x else 0,abs(x)-min(b,abs(x)),len(a) if valid else -b,
                b if not valid or abs(x)>b else x,x*b,1 if a is None else 2 if not valid else 4+(x>0)-(x<0),
                b-int(not valid)-2*(x<0),(x-b)**2,x-b-int(not valid),divmod(x,b)[1] if valid else -1]
    if t==12:
        p=shlex.split(a)
        args=p[1:]
        x,y,z=map(int,b.split('.'))
        return [len(args),len(p[0]),len([s for s in p if s[:2]=='--']),z,x*100+y,
                len(' '.join(map(shlex.quote,p))),len(''.join(args).encode()),
                sum(len(s.split('=',1)[1]) for s in p if '=' in s),100*(x*100+y)+z,
                max((len(s) for s in p if s.startswith('-')),default=0),''.join(p).count(' '),
                len(p)*z,sum(ord(c) for c in p[-1])%127,abs(z-y),len(unique(args))]
    if t==13:
        finishes=[0]
        for arrival,cost in rows[:i+1]:
            finishes.append(max(arrival,finishes[-1])+cost)
        end=finishes[-1]
        start=end-b
        wait=start-a
        return [wait,end,b+wait,start-finishes[-2],b*wait,max(0,b+wait-18),start//5,
                sum(x>a for x in finishes[:-1]),b*(1+(wait>10)),sum(j%5==0 for j in range(start+1,end+1)),
                a-b-wait,b+max(0,a-finishes[-2]),int(100*b/(b+wait)),min(b,wait),b-wait]
    if t==14:
        n=len(a)
        sub=slices(a)
        masks=list(product([0,1],repeat=n))
        sums=[sum(x*y for x,y in zip(a,mask)) for mask in masks]
        h=sorted(a)
        fee=0
        while len(h)>1:
            combined=h.pop(0)+h.pop(0)
            fee+=combined
            h=sorted(h+[combined])
        return [max(s for mask,s in zip(masks,sums) if (1,1) not in pairs(mask)),
                max(len(c) for r in range(n+1) for c in combinations(a,r) if list(c)==sorted(set(c))),
                min(sum((j+1)*a[(j+k)%n] for j in range(n)) for k in range(n)),
                fee,min(abs(2*s-sum(a)) for s in sums),sum(x<a[0] for x in a[1:]),
                sum(sum(x<y<=min(max(a[:j+1]),max(a[j:])) for y in range(1,12)) for j,x in enumerate(a)),
                sum(a[j]>a[k] for k in range(n) for j in range(k)),
                min(s for mask,s in zip(masks,sums) if mask[0] and mask[-1] and (0,0) not in pairs(mask)),
                min(sum(abs(x-y) for x in a) for y in a),sum(not sum(v)%3 for v in sub),
                max(len(s) for s in slices(sorted(set(a))) if s[-1]-s[0]+1==len(s)),
                max(y*max(len(v) for v in sub if min(v)>=y) for y in a),
                1+sum(sum(p)*2<sum(a) for p in prefixes(a)),len({(a[j],a[k]) for k in range(n) for j in range(k)})]
    if t==15:
        n=len(a)
        m=Fraction(sum(a),n)
        lo,hi=sorted(a)[(n-1)//2],sorted(a)[n//2]
        return [lo+hi,sorted(a)[int(.75*(n-1))]-sorted(a)[int(.25*(n-1))],
                int(sum((x-m)**2 for x in a)*n),median_low(set(a)),sum(a)-min(a)-max(a) if n>=3 else 0,
                round(100*n/sum(Fraction(1,x) for x in a)),sum(abs(2*x-lo-hi)>6 for x in a),
                int(100*sum(x>5 for x in a)/n),len(unique(a))**2,int(sum(abs(x-m) for x in a)*n),
                sum(sum(a[j:]) for j in range(n)),sum(x<=a[0] for x in a),max(a.count(x) for x in a),
                sum(x for x in a if x>m),int(Fraction(100)*(1-Fraction(min(a),max(a))))]
    if t==16:
        r=a-b
        d=abs(r)
        return [r,d,r*r,int(100*d/a),d*(3 if r>0 else 1),min(3,d)**2+6*max(0,d-3),
                max(0,-a-r),int(b/5)-int(a/5),(b-15)*(1 if a>=15 else -1),
                d*(2 if r>0 else 5),b+r//4,(2*b+a)//3,d-min(d,2),int(200*d/(a+b)),len(bin(a)[2:])*b]
    if t==17:
        m=(a+b)/2
        return [max(0,a+a-b+1),a*10 if a>0 else a,sorted([-6,a+b,6])[1],
                int(2*((a-m)**2+(b-m)**2)),a+max(0,b-a),a*b if b>0 else 0,
                2*a*b-6*a*a,2*b*(a%2),abs((2*a+b)-(a-2*b)),a*b+b*a,
                max(row,key=abs),sum(x for x in row if x>0)//2,sum(x>0 for x in row),
                sum((x-y)**2 for x,y in zip(row,[2,-3])),max(abs(a),abs(b),abs(a-b))]
    if t==18:
        w=a.lower().split()
        n=len(w)
        z=''.join(w)
        return [len(set(pairs(w))),sum(len(x) for x in unique(w)),max(w.count(x) for x in w),
                sum(w.count(x)==1 for x in w),sum(all(x.startswith(s) for x in w) for s in prefixes(w[0])),
                sum(w[j]!=w[j-1] for j in range(1,n)),sum(len(t.encode()) for t in w[-3:])+min(n,3)-1,
                len({z[j:j+2] for j in range(len(z)-1)}),sum(math.ceil(len(t)/3) for t in w),
                int(len(unique(w))*100/n),sum(max(map(len,w))-len(t) for t in w),
                sum(x==w[0] for x in w),len({w[j] for j in range(1,n) if w[j-1]==w[0]}),
                len({tuple(w[j:j+3]) for j in range(n-2)}),max(j+1 for j,x in enumerate(w) if x not in w[:j])]
    if t==19:
        q,d=a.split(),b.split()
        hits=[j+1 for j,tok in enumerate(d) if tok in q]
        common=[x for x in unique(q) if x in d]
        nd,nq,nc=len(unique(d)),len(unique(q)),len(common)
        docs=slices(d)
        return [int(100*nc/nq),int(100*nc/nd),sum(x==y for x in q for y in d),nq-nc,
                sum(len(x) for x in d if x not in q),sum(x in d[:3] for x in common),
                int(100*nc/(nd+nq-nc)),max([0]+[len(z) for z in slices(q) if z in docs]),
                min(hits,default=0),len(d)-nd,len(a+'\n'+b),sum(x in pairs(q) for x in unique(pairs(d))),
                3*nc-nd,sum(d[:j].count(x)<2 for j,x in enumerate(d) if x in q),
                max(hits)-min(hits)+1 if hits else 0]
    if t==20:
        costs=[dict(write=5,rank=2,read=1,search=3)[x] for x in a]
        n=sum(sum(p)<=b for p in prefixes(costs))
        run=costs[:n]
        return [sum(run),b-sum(run),len(unique(run)),sum(x==y for x,y in pairs(run)),len(a)-n,
                sum(x for x in costs if x==5),int(300*run.count(3)/b),next((j+1 for j,x in enumerate(run) if x==5),0),
                max(0,sum(costs)-b),sum(x!=y for x,y in pairs(run)),
                sum(x==1 and 3 in run[:j] for j,x in enumerate(run)),max(run,default=0),
                sum({1:1,3:1,2:-1,5:0}[x] for x in run),(costs+[0])[n],n]
    if t==21:
        start=date.fromisoformat(a)
        days=[date.fromordinal(start.toordinal()+k) for k in range(b+1)]
        end=days[-1]
        month=calendar.Calendar(0).monthdayscalendar(start.year,start.month)
        return [end.isoweekday()-1,end.month,1+(end-date(end.year,1,1)).days,
                sum(d.isoweekday()<=5 for d in days[:-1]),max(map(max,month))-start.day,math.ceil(end.month/3),
                int(start.strftime('%V')),(date(end.year,12,31)-end).days+1,
                sum(d.weekday()>4 for d in days[1:]),end.day-start.day,
                date.fromisocalendar(*start.isocalendar()[:2],1).day,
                next(j for j in range(7) if (end+timedelta(j)).weekday()==4),
                start.toordinal()-date(2024,1,1).toordinal(),len(month),days[b//2].day]
    if t==22:
        margin=min(a,b,31-a,31-b)
        return [32*b+a,int(math.hypot(a-16,b-16)),4*int(b/8)+int(a/8),31-a,min(a+b,31),
                int(100*a/b),int(255*b/31),a*b,margin,32*a+31-b,b-(2*a-4),
                (31-a)**2+(31-b)**2,a-a%4,1+2*margin,max(abs(a-16),abs(b-16))]
    raise ValueError(t)

def reports(v):
    n=len(v)
    pos=range(n)
    a=sorted(v)
    first,last=v[0],v[-1]
    low,high=a[0],a[-1]
    freq=Counter(v)
    u=sorted(freq)
    order=sorted(u,key=lambda x:(-freq[x],x))
    pref=prefixes(v)
    adjacent=pairs(v)
    p=list(combinations(pos,2))
    triples=[v[i:i+3] for i in range(n-2)]
    def avg(x):return round(sum(x)/len(x),3)
    def span(x):return max(x)-min(x)
    def increasing(x):return all(i<j for i,j in pairs(x))
    deltas=[y-x for x,y in adjacent]
    runs=[]
    for x in v:
        if runs and runs[-1][0]==x:runs[-1][1]+=1
        else:runs.append([x,1])
    products=sorted(v[i]*v[j] for i,j in p)
    intervals=[(sum(v[i:j]),i,j) for i in pos for j in range(i+1,n+1)]
    return [
        sum(a),high,high-low,min(j for j in pos if v[j]==low),max(j for j in pos if v[j]==high),
        len(freq),[first,v[n//2],last],[last]+v[:-1],a[::-1][:3],unique(v),
        low,[v[j] for j in pos if j%2],list(reversed(v)),last-first,
        [sum(v[j] for j in pos if j%2==k) for k in [0,1]],avg(v),u,median_low(v),
        [x-first for x in v],[x for x in u if freq[x]>=2],[low,high,sum(a)],
        u[-2] if len(u)>=2 else None,freq[high],sum(x*(-1)**j for j,x in enumerate(v)),
        [x-low for x in v],sum(x**2 for x in a),sum(a[::-1][:2]),[j for j in pos if v[j]!=0],
        [sum(x<0 for x in a),freq[0],sum(x>0 for x in a)],[min(first,last),abs(last-first)],
        list(map(sum,triples)),list(map(sum,pref)),sorted(pos,key=v.__getitem__,reverse=True),
        [i for i,(x,y) in enumerate(adjacent,1) if x<=first<y],
        unique(list(map(max,pref))),deltas,sum(map(abs,deltas)),[a[::-1].index(x)+1 for x in v],
        [[x,freq[x]] for x in order],min((abs(2*sum(s)-sum(v)) for s in pref[:-1]),default=None),
        [j for j in pos if v[j]>Fraction(sum(a),n)],[1+sum(y<x for y in u) for x in v],order[0],
        sum(abs(v[j]-v[i]) for i,j in p),[i for i,(x,y,z) in enumerate(triples,1) if y>max(x,z)],
        avg([x for j,x in enumerate(v,1) for _ in range(j)]),[x for x in v if freq[x]==1],
        [max(s)-s[-1] for s in pref],list(map(min,pref)),list(map(max,adjacent)),
        list(map(median,triples)),[sum(v[j] for j in {i,n-1-i}) for i in range((n+1)//2)],runs,
        sum(a)-(low+high if n>=3 else 0),min(v,key=lambda x:abs(x-Fraction(sum(a),n))),
        [sum(v[j:j+3]) for j in range(0,n,3)],(v*2)[v.index(high):v.index(high)+n],
        [a[int(k*(n-1)/4)] for k in (1,3)],len(p)-sum(math.comb(c,2) for c in freq.values()),
        [avg(s[-3:]) for s in pref],
        [min((j-i for j in pos if j>i and v[j]>v[i]),default=0) for i in pos],
        max([0]+[max(s)-s[-1] for s in pref]),
        list(max(([v[j]-v[i],i,j] for i,j in p),key=lambda t:t[0],default=[])),
        sum(v[i]>v[j] for i,j in p),max(len(s) for s in slices(v) if increasing(s)),
        min(range(len(triples)),key=lambda j:span(triples[j]),default=None),
        [i-max((j for j in range(i) if v[j]==v[i]),default=i) for i in pos],
        list(max(intervals,key=lambda t:(t[0],t[1]-t[2],-t[1]))),
        order[0] if freq[order[0]]>n/2 else None,list(map(median_low,pref)),
        round(float(pvariance(v)),3),[abs(x-median_low(v)) for x in v],
        [min((j for j in pos if i!=j),key=lambda j:(abs(v[j]-v[i]),j),default=None) for i in pos],
        min((v*2)[j:j+n] for j in pos),[len(unique(s[-4:])) for s in pref[3:]],
        list(map(abs,deltas))+[abs(first-last)],sum(v[i]+v[j]==high+low for i,j in p),
        [i for i in pos if all(v[i]>x for x in v[i+1:])],
        max(len(s) for s in slices(v) if len(unique(s))==len(s)),
        [products[0],products[-1]] if p else [],[sorted(s,reverse=True).index(s[-1])+1 for s in pref],
        [[abs(v[i]-v[j]) for j in pos] for i in pos],min(([abs(v[i]-v[j]),i,j] for i,j in p),default=[]),
        [int(10*(x-low)/(high-low or 1)) for x in v],
        sum(increasing(s) for s in combinations(v,3)),[sum(x<v[i] for x in v[i+1:]) for i in pos],
        [y-x for x,y in pairs(deltas)],[sum(v)-sum(v[:j]) for j in pos],
        [min(y-x,y-z) for x,y,z in triples],[span(s) for s in pref]
    ]

METRICS=[
    ["Carton count","Unfilled slots","Bulk discount","Packing ratio","Common bundles","Synchronized runs","Barcode distance","Shared switches","Label width","Warehouse diagonal","Container face","Stack volume","Rounding credit","Mixed radix","Battery cycles"],
    ["Dispatch queue","Short shift","Team choice","Halfway gate","Inspection path","Synchronized breaks","Stop signal","Inventory clamp","Reserve shifts","Flexible shifts","Priority score","Even batches","Stepped bonus","Alternating crews","Prime shifts"],
    ["Clean label","Badge initials","Character overlap","Combined alphabet","Digit capture","Encoded storage","Case boundaries","Pattern groups","Visible difference","Display pad","Text checksum","Token width","Vowel burden","Repeated letters","Tag separator"],
    ["Basket overlap","Exclusive items","Matched units","Back orders","Catalogue value","Reorder deficit","Rack alignment","Basket spread","Frequency leader","Packing pairs","Priority total","Inventory signature","Reverse index","Warehouse bins","Unpaired inventory"],
    ["Bound multiplier","Default offset","Composed transform","Recursive digit charge","Argument spread","Memoized steps","Binary suffix","Predicate selector","Function registry","Mapped distance","Keyword quota","Key selection","Repeated application","Partial power","Callback tally"],
    ["Overdraft fee","Reward points","Wallet transfer","Card validation","Installment count","Credit ceiling","Subscription remainder","Refund cap","Ledger reset","Cashback policy","Risk band","Tier allowance","Monthly interest","Withdrawal gate","Account merge"],
    ["Stream prefix","Cycle sampler","Pair products","Skip warmup","Early stop","Combination quota","Running credits","Threshold index","Mask filter","Repeated window","Channel weaving","Run count","Unique pairs","Crossing pairs","Stride read"],
    ["Archive depth","Extension cost","Stem length","Metadata bytes","Text payload","Escaping overhead","Directory budget","File label","Encoded line","Checksum bucket","Text words","Path offset","Rename preview","Serialized pair","Hex preview"],
    ["Invoice line","Previous order","Revenue change","Tier subtotal","Running invoice","Volume rank","Price bands","Trailing spend","Volume floor","Next price","Opening delta","Bulk flag","Order position","Group visits","Cumulative peak"],
    ["Request size","Query footprint","Path depth","Response family","Error bytes","Decoded path","Cache key","Host weight","Query count","Redirect budget","Last status digits","Transport cost","Retry meter","Parameter value","Fragment location"],
    ["Recovery value","Sanity boundary","Error cost","Residual audit","Invalid sign","Guarded ratio","Boundary distance","Parser trace","Tolerance check","Partial credit","Diagnostic level","Fault budget","Repair cost","Warning margin","Clean remainder"],
    ["Argument width","Executable name","Option count","Package revision","Compatible release","Escaped size","Raw argument bytes","Named assignment","Version code","Longest flag","Quoted space","Install weight","Command signature","Release drift","Argument reuse"],
    ["Queue delay","Completion clock","Turnaround time","Idle period","Scheduling overhead","Deadline overrun","Start slot","Blocked arrivals","Priority boost","Clock ticks","Expiry margin","Worker wakeup","Service percentage","Overlap loss","Backlog allowance"],
    ["Robbery route","Increasing chain","Circular minimum","Huffman merge","Subset balance","Binary insertion","Water storage","Kendall count","Staircase fee","Median adjustment","Modular paths","Run expansion","Largest rectangle","Target coverage","Distinct subsequences"],
    ["Sample median","Quartile spread","Squared error budget","Robust center","Trimmed volume","Harmonic rate","Outlier screen","Survival share","Sample diversity","Mean deviation","Weighted observation","Empirical percentile","Peak frequency","Tail weight","Normalized range"],
    ["Forecast residual","Absolute miss","Quadratic penalty","Relative loss","Asymmetric cost","Huber penalty","Overfit alert","Calibration buckets","Decision boundary","Quantile penalty","Smoothed forecast","Bias update","Tolerance loss","Symmetric error","Log feature"],
    ["Rectified unit","Leaky unit","Hard saturation","Layer norm proxy","Residual block","Multiplicative gate","Gradient reversal","Dropout mask","Neuron margin","Attention energy","Winner selection","Pooling cell","Binary embedding","Prototype loss","Competitive layer"],
    ["Bigram variety","Vocabulary budget","Unigram peak","Rare vocabulary","Prefix encoding","Generation length","Context bytes","Character pairs","Subword budget","Lexical richness","Padding overhead","Seed frequency","Token transitions","Trigram inventory","First novelty"],
    ["Search coverage","Evidence precision","Lexical dot product","Unanswered concepts","Evidence burden","Lead relevance","Jaccard percent","Quote alignment","Search offset","Duplicate passages","Prompt cost","Bigram match","Reranking margin","Term saturation","Citation span"],
    ["Execution spend","Unused allowance","Tool diversity","Retry exposure","Blocked tasks","Approval load","Search share","First mutation","Plan shortfall","Tool switching","Read amplification","Peak call","Evidence balance","Next allocation","Execution depth"],
    ["Deadline weekday","Month rollover","Ordinal deadline","Business capacity","Month remainder","Quarter code","Week boundary","Year remainder","Weekend cost","Month movement","Start Monday","Payroll cycle","Epoch offset","Calendar grids","Midpoint date"],
    ["Raster address","Scatter radius","Heatmap bin","Mirrored axis","Stacked height","Aspect ratio","Opacity encoding","Bounding area","Plot margin","Point rotation","Line offset","Screen diagonal","Grid snap","Legend marker","Radial shell"],
]
GOALS=["total","peak","range","lowest point","record position","distinct levels","checkpoints","rotated log","leaderboard","first appearances","lower bound","odd positions","replay","net change","even split","average","low to high","middle level","deviations","doubles","envelope","second best","peak count","alternating balance","floor distances","energy","best pair","active rows","integer audit","folded edges","rolling totals","cumulative load","ordered positions","baseline crossings","new highs","step sizes","roughness","ranking ties","frequency table","pivot gap","above average","dense rank","mode","pair differences","local highs","weighted average","unique readings","regret","running floors","window leaders","smooth trace","mirrored sums","compression","trimmed center","closest to mean","time blocks","peak alignment","outer quartiles","unmatched pairs","recent window","future improvement","maximum drawdown","investment timing","reversal count","rising stretches","least volatile triple","first recurrence","best interval","majority vote","running medians","dispersion","robust distances","nearest neighbors","minimum rotation","distinct windows","circular jumps","complement audit","suffix leaders","contiguous diversity","pair extremes","rank changes","distance matrix","closest pair","stable deciles","strict triplets","pairwise wins","distance from trend","suffix sums","two-sided prominence","running ranges"]

def check(folder):
    index=json.loads((folder/'applied.json').read_text('utf8'))
    assert [q['id'] for q in index]==list(range(4501,8641))
    records=[]
    for t,items in groupby(index,key=lambda q:q['topic']):
        items=list(items)
        pack=json.loads((folder/items[0]['file']).read_text('utf8'))
        inputs=pack['inputs']
        assert len(inputs)==50 and len(set(map(repr,inputs)))==50
        assert set(map(len,inputs))==set(range(1,10))
        scores=[]
        for rows in inputs:
            scores.append(list(zip(*(measure(t,row,rows,i) for i,row in enumerate(rows)))))
        computed={}
        for head,q in zip(items,pack['questions'],strict=True):
            label,goal=q['title'].split(' — ')
            m=METRICS[t-1].index(label)
            g=GOALS.index(goal)
            if m not in computed:
                computed[m]=[reports(list(case[m])) for case in scores]
            assert head['title']==q['title'] and head['id']==q['id']
            assert q['difficulty']==head['difficulty'] and q['difficulty'] in ('Easy','Medium','Hard')
            intro,rule,output=q['task'].splitlines()
            assert q['args']=='rows' and 'rows' in intro and 'print' in output.lower() and 'integer score' in rule
            assert q['task'].endswith('.') and '  ' not in q['task']
            answers=[out[g] for out in computed[m]]
            for k,(x,y) in enumerate(zip(q['outputs'],answers,strict=True)):
                assert x==y,(q['id'],label,goal,k,inputs[k],x,y)
            k=q['example']
            v=list(scores[k][m])
            assert repr(inputs[k][0]) in q['trace'] and repr(v) in q['trace']
            assert f'Its score is {v[0]}.' in q['trace'] and len(q['lesson'])>30
            records.append([q['id'],t,label,goal,q['difficulty'],len(answers),len(set(map(repr,answers))),repr(v),repr(answers[k])])
    assert len(records)==4140
    with (folder/'review.csv').open('w',encoding='utf8',newline='') as f:
        writer=csv.writer(f)
        writer.writerow(['ID','Topic','Calculation','Report','Difficulty','Cases verified','Distinct outputs','Example scores','Example output'])
        writer.writerows(records)
    print('Independent checks passed:',len(records),'questions,',len(records)*50,'outputs',Counter(r[4] for r in records))

if __name__=='__main__':
    check(Path(sys.argv[1]))

