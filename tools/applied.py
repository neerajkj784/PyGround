"""Compile applied Python challenges from explicit domain rules and result contracts.
Stable IDs above 4500 preserve all historical links. Runtime needs no network service.
"""
from pathlib import Path
import hashlib, json, random, sys
from datetime import date, timedelta

DOMAINS = r"""@1|Each row contains [units, pack size]. Both are positive integers.|[a,b]
Carton count|whole cartons needed to fit all units, including a partial carton|(a+b-1)//b
Unfilled slots|unused space in the final carton, zero on an exact fit|(-a)%b
Bulk discount|price in cents at 19 cents per unit with 3 cents off every complete pack|19*a-3*(a//b)
Packing ratio|units as a whole percentage of one pack, rounded down|100*a//b
Common bundles|largest bundle size dividing both quantities|math.gcd(a,b)
Synchronized runs|least positive quantity divisible by both numbers|math.lcm(a,b)
Barcode distance|number of binary positions in which the two quantities differ|(a^b).bit_count()
Shared switches|number of one bits common to both quantities|(a&b).bit_count()
Label width|binary digits required to encode the product|(a*b).bit_length()
Warehouse diagonal|whole part of the length of the diagonal of a rectangle with these sides|math.isqrt(a*a+b*b)
Container face|perimeter of the rectangle|2*(a+b)
Stack volume|volume with square base of side pack size and height units|a*b*b
Rounding credit|distance from units to the nearest multiple of pack size|min(a%b,(-a)%b)
Mixed radix|value of the two-field code in base 32, units first|32*a+b
Battery cycles|last two decimal digits of units raised to pack size|pow(a,b,100)
@2|Each row contains [work required, work available], both positive integers.|[a,b]
Dispatch queue|work remaining after using the available time|max(0,a-b)
Short shift|unused time if finishing early, otherwise a penalty of twice the overrun|b-a if b>=a else 2*(b-a)
Team choice|the larger number when the requirement is even and the smaller otherwise|max(a,b) if a%2==0 else min(a,b)
Halfway gate|number of odd integers from one through the smaller quantity|sum(j%2 for j in range(1,min(a,b)+1))
Inspection path|sum of integers from one through required except multiples of available|sum(j for j in range(1,a+1) if j%b)
Synchronized breaks|count of positive common divisors|sum(a%j==b%j==0 for j in range(1,min(a,b)+1))
Stop signal|first positive integer greater than one dividing neither field|next(j for j in range(2,32) if a%j and b%j)
Inventory clamp|required limited to the closed interval from available to twice available|max(b,min(a,2*b))
Reserve shifts|smallest number of doublings needed for available to meet required|next(j for j in range(6) if b*2**j>=a)
Flexible shifts|number of available shifts in the inclusive range between the two fields that are not multiples of three|sum(j%3!=0 for j in range(min(a,b),max(a,b)+1))
Priority score|three times required if required exceeds available, zero for equality, otherwise available minus required|3*a if a>b else 0 if a==b else b-a
Even batches|sum of even integers from one through required that also fit in available|sum(range(2,min(a,b)+1,2))
Stepped bonus|sum of the countdown from required to above zero by steps of available|sum(range(a,0,-b))
Alternating crews|sum of numbers 1 through required with alternating signs starting positive, multiplied by available|sum(j if j%2 else -j for j in range(1,a+1))*b
Prime shifts|number of primes between the smaller and larger field inclusive|sum(j>1 and all(j%d for d in range(2,j)) for j in range(min(a,b),max(a,b)+1))
@3|Each row contains two text labels. Count Unicode characters, including spaces unless specified.|[words[a-1],words[b-1]]
Clean label|length of the first label after trimming both ends|len(a.strip())
Badge initials|number of whitespace-separated words in the two labels combined|len((a+' '+b).split())
Character overlap|count of distinct shared case-sensitive characters|len(set(a)&set(b))
Combined alphabet|number of distinct alphabetic characters after case folding both labels|len({c for c in (a+b).casefold() if c.isalpha()})
Digit capture|sum of individual ASCII digits in the second label|sum(map(int,re.findall('[0-9]',b)))
Encoded storage|length in bytes of the UTF-8 encoding of the concatenated labels|len((a+b).encode())
Case boundaries|count of uppercase letters in both labels|sum(c.isupper() for c in a+b)
Pattern groups|number of maximal runs of ASCII letters in the first label|len(re.findall('[a-zA-Z]+',a))
Visible difference|count of unequal corresponding positions, plus extra characters from the longer label|sum(x!=y for x,y in zip_longest(a,b))
Display pad|spaces needed to right-pad the first label to at least the length of the second|max(0,len(b)-len(a))
Text checksum|sum of Unicode code points of the first label modulo 97|sum(map(ord,a))%97
Token width|length of the longest alphanumeric or underscore token across both labels, zero if none|max(map(len,re.findall(r'\w+',a+' '+b)),default=0)
Vowel burden|count of ASCII vowels ignoring case in both labels|sum(c in 'aeiou' for c in (a+b).lower())
Repeated letters|number of characters beyond their first occurrence in the first label|len(a)-len(set(a))
Tag separator|index of the first nonletter in the second label or its length if all letters|next((j for j,c in enumerate(b) if not c.isalpha()),len(b))
@4|Each row contains two lists of integers representing ordered baskets. Repetitions are significant unless the task says distinct.|[seq(a),seq(b)]
Basket overlap|size of the intersection of the distinct items|len(set(a)&set(b))
Exclusive items|number of distinct items appearing in exactly one basket|len(set(a)^set(b))
Matched units|sum of the smaller multiplicity for every item|sum((Counter(a)&Counter(b)).values())
Back orders|number of units in the first basket left unmatched by the second, respecting repeats|sum((Counter(a)-Counter(b)).values())
Catalogue value|sum of the distinct items in the combined baskets|sum(set(a+b))
Reorder deficit|number of duplicates in the second basket beyond first occurrences|len(b)-len(set(b))
Rack alignment|number of equal entries at the same position in both baskets|sum(x==y for x,y in zip(a,b))
Basket spread|range of all item numbers in the two baskets|max(a+b)-min(a+b)
Frequency leader|largest item frequency across both baskets|max(Counter(a+b).values())
Packing pairs|number of distinct position-aligned pairs, ignoring any unpaired tail|len(set(zip(a,b)))
Priority total|sum of the first three distinct items from the combined list in encounter order|sum(list(dict.fromkeys(a+b))[:3])
Inventory signature|inner product of the two item frequency tables|sum(n*Counter(b)[k] for k,n in Counter(a).items())
Reverse index|sum of last zero-based positions of distinct items in the first basket|sum({x:j for j,x in enumerate(a)}.values())
Warehouse bins|count of distinct ordered pairs in the Cartesian product of the two baskets|len(set(product(a,b)))
Unpaired inventory|sum of all entries in the longer basket past the end of the shorter one|sum(a[len(b):])+sum(b[len(a):])
@5|Each row contains [value, parameter], positive integers. Define a reusable function for the per-row rule.|[a,b]
Bound multiplier|value multiplied by a captured parameter|(lambda factor:lambda x:x*factor)(b)(a)
Default offset|value plus the default offset of seven if parameter is odd, otherwise value plus parameter|(lambda x,offset=7:x+offset)(a) if b%2 else (lambda x,offset=7:x+offset)(a,b)
Composed transform|square the value then subtract the parameter|(lambda f,g,x:g(f(x)))(lambda x:x*x,lambda x:x-b,a)
Recursive digit charge|sum of decimal digits of the value raised to the parameter|sum(map(int,str(a**b)))
Argument spread|sum of value, parameter and their absolute difference via variadic arguments|(lambda *xs:sum(xs))(a,b,abs(a-b))
Memoized steps|number of ordered ways to reach value using steps of one and two, modulo parameter plus one|fib(a+1)%(b+1)
Binary suffix|number of trailing zero bits of the product|((a*b)&-(a*b)).bit_length()-1
Predicate selector|sum of positive divisors of value that do not exceed parameter|sum(filter(lambda j:a%j==0,range(1,b+1)))
Function registry|apply addition when parameter is divisible by three, multiplication for remainder one, subtraction otherwise|[operator.add,operator.mul,operator.sub][b%3](a,b)
Mapped distance|sum of distances from value to every integer from one to parameter|sum(map(lambda j:abs(a-j),range(1,b+1)))
Keyword quota|value capped by a keyword-only limit equal to twice parameter|(lambda x,*,limit:min(x,limit))(a,limit=2*b)
Key selection|integer from zero to parameter whose square is closest to value, preferring smaller on ties|min(range(b+1),key=lambda j:abs(j*j-a))
Repeated application|value after parameter iterations of doubling and adding one, reduced modulo 101|reduce(lambda x,_:(2*x+1)%101,range(b),a)
Partial power|value raised to the third power modulo parameter|partial(pow,a,3)(b)
Callback tally|number of multiples of three strictly below value plus parameter|len(list(filter(lambda j:j%3==0,range(a+b))))
@6|Each row contains [balance, charge]. Model an account with these two integer attributes and a method computing the score.|[a,b]
Overdraft fee|balance after paying the charge and a fee of five on overdraft|a-b-5*(a<b)
Reward points|whole points earned at one point per three units spent, capped at balance|min(a,b//3)
Wallet transfer|remaining balance after paying as much of the charge as possible|max(0,a-b)
Card validation|amount payable when charge fits the balance and is even, otherwise zero|b if b<=a and b%2==0 else 0
Installment count|minimum number of charges of this size to exhaust the balance|math.ceil(a/b)
Credit ceiling|larger of double balance and triple charge|max(2*a,3*b)
Subscription remainder|balance after as many full charges as possible|a%b
Refund cap|smaller of charge and half balance rounded down|min(b,a//2)
Ledger reset|balance plus refund equal to charge capped at ten|a+min(10,b)
Cashback policy|balance after charge plus one whole unit per five units charged|a-b+b//5
Risk band|integer percentage of balance consumed by charge, rounded up|math.ceil(b*100/a)
Tier allowance|balance times a tier of one for charge below ten, two below twenty and three otherwise|a*(1+b//10)
Monthly interest|whole interest from balance at charge percent, rounded up|math.ceil(a*b/100)
Withdrawal gate|balance after rejecting a charge that would leave less than three|a-b if a-b>=3 else a
Account merge|combined value minus a consolidation fee of the smaller field divided by four rounded down|a+b-min(a,b)//4
@7|Each row contains [items, limit]. Items is a nonempty integer list. Use iterator operations without mutating it.|[seq(a),b]
Stream prefix|sum of the first limit entries or the whole stream if shorter|sum(islice(a,b))
Cycle sampler|entry at zero-based position limit in the endlessly repeated stream|next(islice(cycle(a),b,None))
Pair products|sum of products of adjacent entries|sum(x*y for x,y in pairwise(a))
Skip warmup|sum after dropping the leading run of entries below limit|sum(dropwhile(lambda x:x<b,a))
Early stop|sum up to but excluding the first entry above limit|sum(takewhile(lambda x:x<=b,a))
Combination quota|number of unordered pairs of positions whose sum is at most limit|sum(x+y<=b for x,y in combinations(a,2))
Running credits|sum of all prefix totals including the final one|sum(accumulate(a))
Threshold index|first zero-based index whose running sum reaches limit or stream length if never reached|next((j for j,x in enumerate(accumulate(a)) if x>=b),len(a))
Mask filter|sum of entries at positions with odd one-based position number|sum(compress(a,cycle([1,0])))
Repeated window|sum of the first limit terms of a repeated stream|sum(islice(cycle(a),b))
Channel weaving|sum of absolute differences between items and integers starting at limit, aligned by position|sum(abs(x-y) for x,y in zip(a,count(b)))
Run count|number of consecutive groups of equal entries|sum(1 for _ in groupby(a))
Unique pairs|count of distinct ordered permutations of two different positions|len(set(permutations(a,2)))
Crossing pairs|number of neighboring pairs on opposite sides of limit where equality is on the upper side|sum((x<b)!=(y<b) for x,y in pairwise(a))
Stride read|sum of entries at zero-based positions divisible by limit|sum(islice(a,0,None,b))
@8|Each row contains [POSIX path, text body]. Treat both as supplied strings without opening any files.|[path(a),words[b-1]]
Archive depth|number of components including the filename|len(PurePosixPath(a).parts)
Extension cost|total characters of all suffixes including dots|sum(map(len,PurePosixPath(a).suffixes))
Stem length|length of the final filename without the last suffix|len(PurePosixPath(a).stem)
Metadata bytes|UTF-8 byte length of the path and body joined by one newline|len((a+'\n'+b).encode())
Text payload|bytes needed for the body encoded as UTF-8|len(b.encode())
Escaping overhead|extra characters in json.dumps(body, ensure_ascii=True) compared with raw body|len(json.dumps(b,ensure_ascii=True))-len(b)
Directory budget|length of the parent path as POSIX text|len(str(PurePosixPath(a).parent))
File label|length of the file name including all suffixes|len(PurePosixPath(a).name)
Encoded line|number of Base64 bytes needed to store the body in UTF-8|len(base64.b64encode(b.encode()))
Checksum bucket|CRC32 of the UTF-8 body modulo 101|zlib.crc32(b.encode())%101
Text words|number of whitespace-separated words in the body|len(b.split())
Path offset|position of the final slash, or minus one if absent|a.rfind('/')
Rename preview|length of the full path after replacing the final suffix with .bak|len(str(PurePosixPath(a).with_suffix('.bak')))
Serialized pair|length of the compact ASCII-escaped JSON list containing path and body in order|len(json.dumps([a,b],separators=(',',':')))
Hex preview|length of the hexadecimal representation of the filename encoded as UTF-8|len(PurePosixPath(a).name.encode().hex())
@9|Use an in-memory SQLite table sales(pos, units, price) populated in input order from [units, price] rows. pos starts at zero. Query one integer per row ordered by pos.|[a,b]
Invoice line|line revenue|units*price
Previous order|units on the immediately preceding row or zero for the first|lag(units,1,0) OVER (ORDER BY pos)
Revenue change|current line revenue minus previous line revenue with zero before the first|units*price-lag(units*price,1,0) OVER (ORDER BY pos)
Tier subtotal|total units across all rows with this price|sum(units) OVER (PARTITION BY price)
Running invoice|total revenue through this row|sum(units*price) OVER (ORDER BY pos)
Volume rank|rank by units descending, ties share rank with gaps|rank() OVER (ORDER BY units DESC)
Price bands|dense one-based rank of price in ascending order|dense_rank() OVER (ORDER BY price)
Trailing spend|total revenue in the current and previous two rows when present|sum(units*price) OVER (ORDER BY pos ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)
Volume floor|lowest units from this row to the last inclusive|min(units) OVER (ORDER BY pos ROWS BETWEEN CURRENT ROW AND UNBOUNDED FOLLOWING)
Next price|next price or current price for the last row|lead(price,1,price) OVER (ORDER BY pos)
Opening delta|price minus the opening price|price-first_value(price) OVER (ORDER BY pos)
Bulk flag|line revenue after a flat ten-unit rebate when units reach twelve|units*price-CASE WHEN units>=12 THEN 10 ELSE 0 END
Order position|one-based position in increasing revenue order breaking ties by earlier position|row_number() OVER (ORDER BY units*price,pos)
Group visits|number of rows at this price up to and including this row|count(*) OVER (PARTITION BY price ORDER BY pos)
Cumulative peak|maximum unit price up to and including this row|max(price) OVER (ORDER BY pos)
@10|Each row contains [URL, HTTP status]. Work offline with the supplied strings and integer status codes.|[url(a),[200,201,204,301,304,400,403,404,408,429,500,502,503,504][b%14]]
Request size|byte length of this UTF-8 URL|len(a.encode())
Query footprint|number of query characters excluding the question mark|len(urlsplit(a).query)
Path depth|number of nonempty path segments|len([x for x in urlsplit(a).path.split('/') if x])
Response family|hundreds digit of status|b//100
Error bytes|URL length in characters for status at least 400, zero otherwise|len(a) if b>=400 else 0
Decoded path|length of the percent-decoded path|len(unquote(urlsplit(a).path))
Cache key|length of URL without its fragment or fragment delimiter|len(urldefrag(a)[0])
Host weight|length of the hostname multiplied by status family|len(urlsplit(a).hostname)*(b//100)
Query count|number of parsed query pairs including blanks and duplicates|len(parse_qsl(urlsplit(a).query,keep_blank_values=True))
Redirect budget|path length for a 3xx response or status modulo 100 otherwise|len(urlsplit(a).path) if b//100==3 else b%100
Last status digits|last two decimal digits of status as an integer|b%100
Transport cost|status plus length of the percent-encoded full URL using no safe characters|b+len(quote(a,safe=''))
Retry meter|status for 408, 429 or any 5xx, zero otherwise|b if b in (408,429) or b>=500 else 0
Parameter value|sum of decoded query value lengths|sum(len(y) for x,y in parse_qsl(urlsplit(a).query))
Fragment location|zero-based index of the fragment mark, or minus one when absent|a.find('#')
@11|Each row contains [raw value, fallback]. The raw value can be a decimal integer string, invalid text, or None. Convert with int, catching TypeError and ValueError. The fallback is a positive integer.|[str(a-12) if a%4 else None if a%8 else 'bad',b]
Recovery value|parsed number, or fallback on failure|x if x is not None else b
Sanity boundary|parsed number limited to the interval from zero through fallback, or zero on failure|min(b,max(0,x or 0))
Error cost|fallback when conversion fails, otherwise zero|b if x is None else 0
Residual audit|absolute difference between the valid value and fallback, or minus one on failure|abs(x-b) if x is not None else -1
Invalid sign|negative fallback on error, otherwise absolute parsed number|-b if x is None else abs(x)
Guarded ratio|floor of fallback divided by the parsed number, or zero for missing or zero values|b//x if x else 0
Boundary distance|distance outside the symmetric interval from negative fallback through positive fallback, zero on failure|max(0,abs(x or 0)-b)
Parser trace|raw string length on success, negative fallback on failure|len(a) if x is not None else -b
Tolerance check|parsed number when its absolute value fits fallback, otherwise fallback, including errors|x if x is not None and abs(x)<=b else b
Partial credit|product of fallback and parsed value, treating invalid inputs as zero|b*(x or 0)
Diagnostic level|one for None, two for bad text, three for negative, four for zero and five for positive|1 if a is None else 2 if x is None else 3 if x<0 else 4 if x==0 else 5
Fault budget|fallback decreased by one for an invalid conversion or by two for a negative number|b-(1 if x is None else 2 if x<0 else 0)
Repair cost|squared difference after replacing invalid data with zero and comparing with fallback|((x or 0)-b)**2
Warning margin|parsed number minus fallback, treating invalid data as minus one|(x if x is not None else -1)-b
Clean remainder|parsed number modulo fallback, or minus one on failure|x%b if x is not None else -1
@12|Each row contains [command, version]. Parse command into POSIX shell tokens using shlex.split without executing it. version is a dotted major.minor.patch string.|[command(a),str(b%5)+'.'+str(b//3)+'.'+str(b)]
Argument width|number of tokens excluding the executable|len(parts)-1
Executable name|length of the executable token|len(parts[0])
Option count|number of tokens beginning with two dashes|sum(p.startswith('--') for p in parts)
Package revision|patch number from the version string|ver[2]
Compatible release|major times one hundred plus minor|100*ver[0]+ver[1]
Escaped size|length of the normalized command produced by shlex.join|len(shlex.join(parts))
Raw argument bytes|total length of tokens excluding executable and separators|sum(map(len,parts[1:]))
Named assignment|combined length of values after the first equals sign in each token, zero when absent|sum(len(p.partition('=')[2]) for p in parts)
Version code|encode major, minor and patch as base-100 digits|10000*ver[0]+100*ver[1]+ver[2]
Longest flag|width of the longest token starting with a dash or zero if none|max([len(p) for p in parts if p.startswith('-')]+[0])
Quoted space|number of space characters inside parsed tokens|sum(p.count(' ') for p in parts)
Install weight|number of tokens multiplied by the patch number|len(parts)*ver[2]
Command signature|sum of Unicode code points of the parsed final argument modulo 127|sum(map(ord,parts[-1]))%127
Release drift|absolute difference between minor and patch|abs(ver[1]-ver[2])
Argument reuse|number of distinct argument tokens ignoring executable|len(set(parts[1:]))
@13|Each row describes a queued job as [arrival time, duration]. Jobs use one worker in input order, even when arrivals are unsorted. The worker is available at zero. Each start is the later of arrival and previous finish.|[a,b]
Queue delay|start minus arrival|start-a
Completion clock|finish time|end
Turnaround time|finish minus arrival|end-a
Idle period|gap from previous finish until start|start-previous
Scheduling overhead|delay times duration|(start-a)*b
Deadline overrun|amount by which the finish exceeds arrival plus 18, floored at zero|max(0,end-a-18)
Start slot|zero-based five-unit block containing start|start//5
Blocked arrivals|number of earlier jobs not finished at this arrival|sum(t>a for t in finishes)
Priority boost|duration doubled when waiting exceeds ten units, unchanged otherwise|b*2 if start-a>10 else b
Clock ticks|number of multiples of five strictly after start and at or before finish|end//5-start//5
Expiry margin|signed difference between a deadline of twice arrival and completion|2*a-end
Worker wakeup|time elapsed from previous finish to current finish|end-previous
Service percentage|whole percent of turnaround spent running, rounded down|100*b//(end-a)
Overlap loss|amount of the intended interval from arrival to arrival plus duration blocked by previous work|min(start-a,b)
Backlog allowance|signed difference between duration and waiting time|b-(start-a)
@14|Each row is a nonempty list of positive integers. Compute an independent algorithmic score for each sequence.|seq(a+b*31)
Robbery route|maximum sum attainable by selecting nonadjacent positions, allowing none|independent(a)
Increasing chain|length of the longest strictly increasing subsequence, gaps allowed|lis(a)
Circular minimum|minimum weighted position sum over all rotations, using positions starting at one|min(sum(j*x for j,x in enumerate(a[i:]+a[:i],1)) for i in range(len(a)))
Huffman merge|minimum total cost to combine entries two at a time, paying the sum and replacing the pair by that sum|merge_cost(a)
Subset balance|minimum absolute difference of sums after partitioning into two groups, allowing empty groups|min(abs(sum(a)-2*sum(c)) for n in range(len(a)+1) for c in combinations(a,n))
Binary insertion|index where the first value would be inserted before equal values in the sorted remaining list|bisect_left(sorted(a[1:]),a[0])
Water storage|units of water trapped between bars of these heights|sum(min(max(a[:i+1]),max(a[i:]))-x for i,x in enumerate(a))
Kendall count|number of inverted pairs of positions|sum(x>y for x,y in combinations(a,2))
Staircase fee|minimum paid cost to reach the last entry starting on the first, moving one or two positions and paying every visited value|stairs(a)
Median adjustment|minimum total absolute changes required to make all entries equal|sum(abs(x-sorted(a)[len(a)//2]) for x in a)
Modular paths|number of nonempty contiguous slices with sum divisible by three|sum(sum(a[i:j])%3==0 for i in range(len(a)) for j in range(i+1,len(a)+1))
Run expansion|length of longest block of consecutive integers represented in the set of values|longest(a)
Largest rectangle|maximum width times minimum height of any contiguous slice|minrect(a)
Target coverage|smallest number of leading entries whose sum reaches at least half the total|next(i for i,x in enumerate(accumulate(a),1) if x*2>=sum(a))
Distinct subsequences|count of different two-element subsequences preserving order|len(set(combinations(a,2)))
@15|Each row is a nonempty sample of positive measurements. Treat rows as separate populations.|seq(a+b*31)
Sample median|twice the median, as an integer|int(2*median(a))
Quartile spread|sorted entry at index floor(3(n-1)/4) minus entry at index floor((n-1)/4)|sorted(a)[3*(len(a)-1)//4]-sorted(a)[(len(a)-1)//4]
Squared error budget|sum of squared deviations from the mean multiplied by sample size|len(a)*sum(x*x for x in a)-sum(a)**2
Robust center|lower median after removing repeated values|sorted(set(a))[(len(set(a))-1)//2]
Trimmed volume|sum after removing a smallest and a largest value, zero with fewer than three entries|sum(sorted(a)[1:-1])
Harmonic rate|harmonic mean times 100 rounded to nearest integer|round(100*harmonic_mean(a))
Outlier screen|number of observations strictly more than three units from the median|sum(abs(x-median(a))>3 for x in a)
Survival share|percentage of entries at least six, rounded down|100*sum(x>=6 for x in a)//len(a)
Sample diversity|number of distinct observations squared|len(set(a))**2
Mean deviation|sum of absolute distances from the mean multiplied by sample size|sum(abs(len(a)*x-sum(a)) for x in a)
Weighted observation|sum of entries weighted by one-based time|sum(i*x for i,x in enumerate(a,1))
Empirical percentile|number of observations at or below the first reading|sum(x<=a[0] for x in a)
Peak frequency|frequency of the most common measurement|max(Counter(a).values())
Tail weight|sum of readings strictly above the sample mean|sum(x for x in a if x*len(a)>sum(a))
Normalized range|difference between max and min as whole percent of maximum, rounded down|100*(max(a)-min(a))//max(a)
@16|Each row contains [observed, predicted], positive integer measurements. Compute the model diagnostic for each row.|[a,b]
Forecast residual|observed minus predicted|a-b
Absolute miss|unsigned prediction error|abs(a-b)
Quadratic penalty|squared prediction error|(a-b)**2
Relative loss|absolute error as whole percent of observed, rounded down|100*abs(a-b)//a
Asymmetric cost|undercount charged at three per unit and overcount at one|max(a-b,0)*3+max(b-a,0)
Huber penalty|squared absolute error through three units and six times absolute error minus nine above that|(a-b)**2 if abs(a-b)<=3 else 6*abs(a-b)-9
Overfit alert|positive part of predicted minus twice observed|max(0,b-2*a)
Calibration buckets|predicted divided by five rounded down, minus observed divided by five rounded down|b//5-a//5
Decision boundary|predicted minus fifteen when observed reaches fifteen and fifteen minus predicted otherwise|b-15 if a>=15 else 15-b
Quantile penalty|twice underprediction or five times overprediction|max(2*(a-b),5*(b-a))
Smoothed forecast|prediction blended with observation in ratio three to one rounded down|(3*b+a)//4
Bias update|new prediction after adding one quarter of the residual rounded toward negative infinity|b+(a-b)//4
Tolerance loss|absolute error beyond a two-unit tolerance, zero inside|max(0,abs(a-b)-2)
Symmetric error|two hundred times the absolute error divided by the sum of both fields rounded down|200*abs(a-b)//(a+b)
Log feature|binary digit count of observed times predicted|a.bit_length()*b
@17|Each row is a two-feature input [x, y] with integer coordinates. The following operation produces one activation score per row.|[a-15,b-15]
Rectified unit|ReLU of two times x minus y plus one, where ReLU keeps positive values and replaces others with zero|max(0,2*a-b+1)
Leaky unit|ten times x for nonnegative x, otherwise x itself|10*a if a>=0 else a
Hard saturation|x plus y clipped to the interval from minus six to six|max(-6,min(6,a+b))
Layer norm proxy|sum of squared centered features multiplied by two|(a-b)**2
Residual block|x plus the positive part of y minus x|max(a,b)
Multiplicative gate|x times y when y is positive, zero otherwise|a*max(0,b)
Gradient reversal|negative of twice x times the prediction error for prediction 3x and target y|-2*a*(3*a-b)
Dropout mask|twice y if x is odd, zero otherwise|2*b if a%2 else 0
Neuron margin|absolute difference between activations 2x plus y and x minus 2y|abs(a+3*b)
Attention energy|dot product of [x,y] with [y,x]|2*a*b
Winner selection|coordinate with the larger absolute magnitude, preferring x on ties|a if abs(a)>=abs(b) else b
Pooling cell|floor of the average of positive parts of the two coordinates|(max(0,a)+max(0,b))//2
Binary embedding|count of strictly positive coordinates|int(a>0)+int(b>0)
Prototype loss|squared distance from [2,-3]|(a-2)**2+(b+3)**2
Competitive layer|difference between largest and smallest among x, y and zero|max(a,b,0)-min(a,b,0)
@18|Each row is a sentence. Lowercase it and split on whitespace. The resulting token list is nonempty. Preserve punctuation.|sentence(a,b)
Bigram variety|number of distinct consecutive token pairs|len(set(pairwise(tokens)))
Vocabulary budget|sum of lengths of distinct tokens|sum(map(len,set(tokens)))
Unigram peak|largest frequency among tokens|max(Counter(tokens).values())
Rare vocabulary|count of tokens occurring exactly once|sum(n==1 for n in Counter(tokens).values())
Prefix encoding|length of the longest character prefix shared by all tokens|len(commonprefix(tokens))
Generation length|number of adjacent pairs of unequal tokens|sum(x!=y for x,y in pairwise(tokens))
Context bytes|UTF-8 byte count of the last three tokens joined with one space|len(' '.join(tokens[-3:]).encode())
Character pairs|distinct two-character substrings after removing all whitespace|len(set(pairwise(''.join(tokens))))
Subword budget|total chunks when splitting each token separately into pieces of up to three characters|sum((len(t)+2)//3 for t in tokens)
Lexical richness|number of distinct tokens as whole percent of token count rounded down|100*len(set(tokens))//len(tokens)
Padding overhead|number of extra characters needed to right-pad every token to the longest token length|max(map(len,tokens))*len(tokens)-sum(map(len,tokens))
Seed frequency|number of occurrences of the first token|tokens.count(tokens[0])
Token transitions|number of different tokens immediately following the first token anywhere in the sentence|len({y for x,y in pairwise(tokens) if x==tokens[0]})
Trigram inventory|number of distinct contiguous three-token sequences|len(set(zip(tokens,tokens[1:],tokens[2:])))
First novelty|one-based position of the last newly encountered token|max(tokens.index(t)+1 for t in set(tokens))
@19|Each row contains [query, document]. Split both strings on whitespace. They are already lowercase and nonempty. Treat matching words as exact tokens.|[sentence(a,b),sentence(b,a+2)]
Search coverage|whole percentage of distinct query words found in the document, rounded down|100*len(set(q)&set(d))//len(set(q))
Evidence precision|whole percentage of distinct document words appearing in the query, rounded down|100*len(set(q)&set(d))//len(set(d))
Lexical dot product|sum of products of token counts for each distinct query word|sum(q.count(t)*d.count(t) for t in set(q))
Unanswered concepts|number of distinct query words absent from document|len(set(q)-set(d))
Evidence burden|total length of document tokens that do not occur in the query|sum(len(t) for t in d if t not in q)
Lead relevance|number of distinct query words among the first three document tokens|len(set(q)&set(d[:3]))
Jaccard percent|intersection size multiplied by 100 divided by union size rounded down, using sets|100*len(set(q)&set(d))//len(set(q).union(d))
Quote alignment|length of the longest matching contiguous token block, zero without a match|SequenceMatcher(None,q,d).find_longest_match().size
Search offset|one-based position of the first document token present in query, zero if absent|next((i for i,t in enumerate(d,1) if t in q),0)
Duplicate passages|number of document tokens after the first occurrence of each term|len(d)-len(set(d))
Prompt cost|total character count of the two original strings plus a newline|len(a)+len(b)+1
Bigram match|size of the intersection of distinct word bigrams|len(set(pairwise(q))&set(pairwise(d)))
Reranking margin|twice the number of distinct matches minus the count of distinct unmatched document terms|2*len(set(q)&set(d))-len(set(d)-set(q))
Term saturation|number of matched document occurrences with each query word capped at two|sum(min(2,d.count(t)) for t in set(q))
Citation span|inclusive distance between first and last matching document token or zero with no match|span(q,d)
@20|Each row contains [plan, budget]. A plan is an ordered list of tool names. Costs are read 1, search 3, rank 2, write 5. Process a prefix stopping before the first unaffordable action. A plan here is data only.|[plan(a,b),b]
Execution spend|cost of the processed prefix|b-left
Unused allowance|budget remaining after processing|left
Tool diversity|number of distinct executed tools|len(set(run))
Retry exposure|number of adjacent equal pairs in the processed prefix|sum(x==y for x,y in pairwise(run))
Blocked tasks|number of commands left unprocessed|len(a)-len(run)
Approval load|cost of all write actions in the original plan|5*a.count('write')
Search share|whole percent of the starting budget spent on search, rounded down|300*run.count('search')//b
First mutation|one-based index of the first executed write, zero when absent|run.index('write')+1 if 'write' in run else 0
Plan shortfall|additional budget required to run the original plan, minimum zero|max(0,sum(cost[t] for t in a)-b)
Tool switching|number of transitions between different tools in the processed prefix|sum(x!=y for x,y in pairwise(run))
Read amplification|number of reads executed after the first search, zero without search|run[run.index('search')+1:].count('read') if 'search' in run else 0
Peak call|maximum cost among executed tools, zero with none|max([0]+[cost[t] for t in run])
Evidence balance|executed reads plus searches minus ranks|run.count('read')+run.count('search')-run.count('rank')
Next allocation|cost of the first blocked command or zero when finished|cost[a[len(run)]] if len(run)<len(a) else 0
Execution depth|number of processed tools|len(run)
@21|Each row contains [ISO date, duration in days]. The start counts as day zero. Use calendar arithmetic including leap years.|[(date(2023,1,1)+timedelta(days=31*a+b)).isoformat(),b]
Deadline weekday|weekday of the end date, Monday zero through Sunday six|end.weekday()
Month rollover|month number of the end date|end.month
Ordinal deadline|day of year of the end date starting at one|end.timetuple().tm_yday
Business capacity|number of weekdays from start inclusive to end exclusive|sum((start+timedelta(days=j)).weekday()<5 for j in range(b))
Month remainder|days after the start before its month ends|monthrange(start.year,start.month)[1]-start.day
Quarter code|calendar quarter of the end as one through four|(end.month-1)//3+1
Week boundary|ISO week number of the start|start.isocalendar().week
Year remainder|days between end and next January first|(date(end.year+1,1,1)-end).days
Weekend cost|number of Saturdays and Sundays after start through end inclusive|sum((start+timedelta(days=j+1)).weekday()>=5 for j in range(b))
Month movement|end day of month minus start day of month|end.day-start.day
Start Monday|day of month of the Monday on or before start|(start-timedelta(days=start.weekday())).day
Payroll cycle|days from end until the next Friday including zero when already Friday|(4-end.weekday())%7
Epoch offset|days from January 1 2024 to start, retaining sign|(start-date(2024,1,1)).days
Calendar grids|number of Monday-based calendar rows needed to show the month of start|(sum(monthrange(start.year,start.month))+6)//7
Midpoint date|day of month after half of the duration rounded down|(start+timedelta(days=b//2)).day
@22|Each row contains [horizontal, vertical] pixel coordinates on a 32 by 32 grid. Both coordinates are integers between 1 and 30.|[a,b]
Raster address|zero-based row-major pixel index with stride 32|b*32+a
Scatter radius|distance from grid point [16,16] rounded down|math.isqrt((a-16)**2+(b-16)**2)
Heatmap bin|zero-based row-major index of the containing eight-pixel square, four cells per row|(b//8)*4+a//8
Mirrored axis|horizontal coordinate after reflection around x=15.5|31-a
Stacked height|combined height clipped at 31|min(31,a+b)
Aspect ratio|whole percentage of horizontal relative to vertical rounded down|100*a//b
Opacity encoding|vertical scaled linearly from 0 through 31 onto 0 through 255 rounded down|b*255//31
Bounding area|area of the axis-aligned box from origin to this point|a*b
Plot margin|minimum distance to any of the four borders numbered 0 and 31|min(a,b,31-a,31-b)
Point rotation|row-major index after mapping the point to [31-y,x]|a*32+(31-b)
Line offset|signed vertical distance from the line y=2x-4|b-2*a+4
Screen diagonal|squared distance to the lower right point [31,31]|(31-a)**2+(31-b)**2
Grid snap|horizontal coordinate snapped down to the nearest multiple of four|a//4*4
Legend marker|size of the largest centered square of odd side length contained in the grid|2*min(a,b,31-a,31-b)+1
Radial shell|larger absolute coordinate distance from [16,16]|max(abs(a-16),abs(b-16))"""
REPORTS = r"""E|total|Print the sum of the scores.|sum(v)
E|peak|Print the highest score.|max(v)
E|range|Print the highest minus the lowest score.|max(v)-min(v)
E|lowest point|Print the first zero-based index of the lowest score.|v.index(min(v))
E|record position|Print the last zero-based index of the highest score.|len(v)-1-v[::-1].index(max(v))
E|distinct levels|Print the number of distinct scores.|len(set(v))
E|checkpoints|Print just the first, middle and last scores. Use index length // 2 for the middle and allow repeated indices.|[v[0],v[len(v)//2],v[-1]]
E|rotated log|Print all scores with the last moved to the front.|v[-1:]+v[:-1]
E|leaderboard|Print up to three largest scores, including repeats, highest first.|sorted(v,reverse=True)[:3]
E|first appearances|Print each distinct score once in encounter order.|list(dict.fromkeys(v))
E|lower bound|Print the smallest score.|min(v)
E|odd positions|Print scores at odd zero-based indices in their original order.|v[1::2]
E|replay|Print the scores in reverse order.|v[::-1]
E|net change|Print the last score minus the first.|v[-1]-v[0]
E|even split|Print the sums at even and odd zero-based positions as a pair in a list.|[sum(v[::2]),sum(v[1::2])]
E|average|Print the arithmetic mean of the scores rounded to three decimal places.|round(sum(v)/len(v),3)
E|low to high|Print the sorted scores with duplicates removed.|sorted(set(v))
E|middle level|Print the lower median, at sorted index (length - 1) // 2.|sorted(v)[(len(v)-1)//2]
E|deviations|Print the signed changes from the first score, including an initial zero.|[s-v[0] for s in v]
E|doubles|Print the scores repeated at least twice, once each in ascending order.|sorted(k for k in set(v) if v.count(k)>1)
E|envelope|Print [minimum, maximum, total] in that order.|[min(v),max(v),sum(v)]
E|second best|Print the second largest distinct value or None if absent.|sorted(set(v))[-2] if len(set(v))>1 else None
E|peak count|Print how often the highest score occurs.|v.count(max(v))
E|alternating balance|Print the sum at even positions minus the sum at odd positions, counting from zero.|sum(v[::2])-sum(v[1::2])
E|floor distances|Print each score minus the minimum.|[s-min(v) for s in v]
E|energy|Print the sum of the squares of the scores.|sum(s*s for s in v)
E|best pair|Print the sum of the two largest scores at distinct positions. For one score use just that score.|sum(sorted(v)[-2:])
E|active rows|Print the zero-based positions of nonzero scores.|[i for i,s in enumerate(v) if s]
E|integer audit|Print counts of negative, zero and positive scores in that order.|[sum(s<0 for s in v),v.count(0),sum(s>0 for s in v)]
E|folded edges|Print the smaller of the first and last scores followed by their absolute difference as a list.|[min(v[0],v[-1]),abs(v[0]-v[-1])]
M|rolling totals|Print sums for all complete windows of three scores.|[sum(v[i:i+3]) for i in range(len(v)-2)]
M|cumulative load|Print running totals including the current score.|list(accumulate(v))
M|ordered positions|Print zero-based indices in order of descending score, preserving ties.|sorted(range(len(v)),key=lambda i:-v[i])
M|baseline crossings|Print the indices where the score rises strictly above the first score from at or below it.|[i for i in range(1,len(v)) if v[i-1]<=v[0]<v[i]]
M|new highs|Print each score that beats every preceding score. Include the first.|[s for i,s in enumerate(v) if i==0 or s>max(v[:i])]
M|step sizes|Print the differences between neighboring scores, later minus earlier.|[b-a for a,b in zip(v,v[1:])]
M|roughness|Print the sum of absolute differences between consecutive scores.|sum(abs(b-a) for a,b in zip(v,v[1:]))
M|ranking ties|Print competition ranks in original order. Rank one is highest and rank equals one plus the count of strictly higher scores.|[1+sum(x>s for x in v) for s in v]
M|frequency table|Print [score, count] rows ordered by decreasing count and then increasing score.|[[s,v.count(s)] for s in sorted(set(v),key=lambda x:(-v.count(x),x))]
M|pivot gap|Print the minimum absolute difference between sums on either side of a split. Both pieces must be nonempty. Print None for one entry.|min((abs(sum(v[:i])-sum(v[i:])) for i in range(1,len(v))),default=None)
M|above average|Print the zero-based indices of scores strictly above their mean.|[i for i,s in enumerate(v) if s*len(v)>sum(v)]
M|dense rank|Print one-based ranks in ascending order of value, with ties sharing the same rank and no gaps. Keep input order.|[sorted(set(v)).index(x)+1 for x in v]
M|mode|Print the most frequent score, choosing the smallest on ties.|min(set(v),key=lambda x:(-v.count(x),x))
M|pair differences|Print the sum of absolute differences over every unordered pair of distinct positions.|sum(abs(x-y) for x,y in combinations(v,2))
M|local highs|Print zero-based positions strictly greater than both neighbors. Skip endpoints.|[i for i in range(1,len(v)-1) if v[i-1]<v[i]>v[i+1]]
M|weighted average|Use weights 1, 2, 3 and so on in encounter order. Print the weighted mean rounded to three places.|round(sum(i*s for i,s in enumerate(v,1))/sum(range(1,len(v)+1)),3)
M|unique readings|Print only scores occurring once, in input order.|[x for x in v if v.count(x)==1]
M|regret|Print the gap between the highest score so far and each current score.|[max(v[:i+1])-x for i,x in enumerate(v)]
M|running floors|Print the smallest score seen so far after each record.|list(accumulate(v,min))
M|window leaders|Print the maximum of each complete neighboring pair.|[max(a,b) for a,b in zip(v,v[1:])]
M|smooth trace|Print the median of each complete group of three consecutive scores.|[sorted(v[i:i+3])[1] for i in range(len(v)-2)]
M|mirrored sums|Print pair sums from the two ends moving inward. Count a lone middle entry once.|[v[i]+v[-1-i] for i in range(len(v)//2)]+([v[len(v)//2]] if len(v)%2 else [])
M|compression|Print [score, consecutive length] for each run in order.|[[k,len(list(g))] for k,g in groupby(v)]
M|trimmed center|For at least three scores remove one lowest and one highest, otherwise keep all. Print the sum left.|sum(sorted(v)[1:-1] if len(v)>2 else v)
M|closest to mean|Print the score nearest the mean, taking the first on ties.|min(v,key=lambda s:abs(s*len(v)-sum(v)))
M|time blocks|Print sums of successive non-overlapping groups of three, including an incomplete last group.|[sum(v[i:i+3]) for i in range(0,len(v),3)]
M|peak alignment|Rotate the list so its first highest score becomes the first entry.|v[v.index(max(v)):]+v[:v.index(max(v))]
M|outer quartiles|Print the scores at sorted positions floor((n-1)/4) and floor(3(n-1)/4) as a list.|[sorted(v)[(len(v)-1)//4],sorted(v)[3*(len(v)-1)//4]]
M|unmatched pairs|Print the count of unordered pairs of positions holding distinct scores.|sum(a!=b for a,b in combinations(v,2))
M|recent window|Print a running mean using at most the most recent three scores including the current one. Round each result to three places.|[round(sum(v[max(0,i-2):i+1])/min(i+1,3),3) for i in range(len(v))]
H|future improvement|For each score print how many steps until the next strictly higher score, or zero if none exists.|[next((j-i for j in range(i+1,len(v)) if v[j]>s),0) for i,s in enumerate(v)]
H|maximum drawdown|Print the greatest loss from an earlier score to a later score. Allow zero if no decline occurs.|max([0]+[a-b for a,b in combinations(v,2)])
H|investment timing|Print the best later minus earlier score and both zero-based indices as [gain, start, end]. Require distinct positions. Prefer earlier starts then earlier ends. Print [] for one entry.|list(min(([v[j]-v[i],i,j] for i,j in combinations(range(len(v)),2)),key=lambda p:(-p[0],p[1],p[2]),default=[]))
H|reversal count|Print how many earlier-later pairs are in strictly descending order.|sum(a>b for a,b in combinations(v,2))
H|rising stretches|Print the length of the longest strictly increasing consecutive segment.|max(j-i for i in range(len(v)) for j in range(i+1,len(v)+1) if all(v[k]<v[k+1] for k in range(i,j-1)))
H|least volatile triple|Print the first zero-based starting index of a three-score window with the smallest range. Print None when absent.|min(range(len(v)-2),key=lambda i:max(v[i:i+3])-min(v[i:i+3]),default=None)
H|first recurrence|For each index print the number of steps since the same score last occurred, or zero if new.|[next((i-j for j in range(i-1,-1,-1) if v[j]==s),0) for i,s in enumerate(v)]
H|best interval|Print [sum, start, stop] for a maximum-sum nonempty contiguous slice. Prefer shortest length, then earliest start. Stop is exclusive.|min(([sum(v[i:j]),i,j] for i in range(len(v)) for j in range(i+1,len(v)+1)),key=lambda p:(-p[0],p[2]-p[1],p[1]))
H|majority vote|Print the score occupying strictly over half the entries, or None if absent.|next((s for s in v if 2*v.count(s)>len(v)),None)
H|running medians|Print the lower median of each growing prefix, including the first score.|[sorted(v[:i])[(i-1)//2] for i in range(1,len(v)+1)]
H|dispersion|Print the population variance rounded to three decimal places. Divide the sum of squared deviations by the full count.|round(sum((x-sum(v)/len(v))**2 for x in v)/len(v),3)
H|robust distances|Use the lower median as center. Print absolute distances from that center for every score in order.|[abs(x-sorted(v)[(len(v)-1)//2]) for x in v]
H|nearest neighbors|For each score print the index of the closest other score by absolute difference. Prefer the lower index. Use None with no neighbor.|[min((j for j in range(len(v)) if j!=i),key=lambda j:abs(v[j]-x),default=None) for i,x in enumerate(v)]
H|minimum rotation|Print the lexicographically smallest circular rotation. Compare entries from left to right.|min(v[i:]+v[:i] for i in range(len(v)))
H|distinct windows|Print the number of distinct scores in each sliding window of four consecutive entries.|[len(set(v[i:i+4])) for i in range(len(v)-3)]
H|circular jumps|Print every absolute adjacent change including the jump from the last score to the first.|[abs(x-v[(i+1)%len(v)]) for i,x in enumerate(v)]
H|complement audit|Count unordered pairs at distinct positions whose total equals the sum of the smallest and largest scores.|sum(x+y==min(v)+max(v) for x,y in combinations(v,2))
H|suffix leaders|Print positions whose scores are strictly larger than all later values. Always include the last position.|[i for i,x in enumerate(v) if i==len(v)-1 or x>max(v[i+1:])]
H|contiguous diversity|Print the length of the longest consecutive slice containing no repeated score.|max(j-i for i in range(len(v)) for j in range(i+1,len(v)+1) if len(set(v[i:j]))==j-i)
H|pair extremes|Print the minimum and maximum products of two different positions as a list. Print [] for a single entry.|[f(a*b for a,b in combinations(v,2)) for f in (min,max)] if len(v)>1 else []
H|rank changes|Print the rank of each score among its prefix, counting one plus the number of strictly greater earlier scores.|[1+sum(z>x for z in v[:i]) for i,x in enumerate(v)]
H|distance matrix|Print a square table of absolute pairwise differences, keeping input order on both axes.|[[abs(a-b) for b in v] for a in v]
H|closest pair|Print [difference, first index, second index] for the smallest absolute gap between distinct positions. Break ties by index pair. Print [] if absent.|min(([abs(v[i]-v[j]),i,j] for i,j in combinations(range(len(v)),2)),default=[])
H|stable deciles|Scale the range to 0 through 10 using integer floor division. Print a list of zeros for a constant sequence.|[(x-min(v))*10//(max(v)-min(v)) if max(v)!=min(v) else 0 for x in v]
H|strict triplets|Count increasing triples of positions whose scores are also strictly increasing.|sum(a<b<c for a,b,c in combinations(v,3))
H|pairwise wins|For each position print how many later scores are strictly smaller.|[sum(y<x for y in v[i+1:]) for i,x in enumerate(v)]
H|distance from trend|For each complete adjacent triple print the second difference, last minus twice the middle plus first.|[a-2*b+c for a,b,c in zip(v,v[1:],v[2:])]
H|suffix sums|Print the sum from each position through the end, keeping positions in forward order.|list(accumulate(v[::-1]))[::-1]
H|two-sided prominence|For each interior score subtract the larger of its two neighbors. Print those signed differences in order.|[b-max(a,c) for a,b,c in zip(v,v[1:],v[2:])]
H|running ranges|For each growing prefix print its maximum minus its minimum.|[max(v[:i])-min(v[:i]) for i in range(1,len(v)+1)]"""
CORE = [11,9,10,10,11,20,10,12,20,10,10,8,20,9,10,10,10,10,10,10,20,10]
words=[' café ', 'Élan', 'net-44', 'Århus 2', 'blue sea', 'Go 42!', 'A9', 'v2.13', 'MUMBAI', 'no. 101',
       ' sky  ', 're: 9', 'Ada', 'w3', 'New Delhi', 'Résumé', 'pencil case', 'one + two', 'café 3', 'red fox',
       'data.py', 'code7', '0 4 5','hi', 'API ID', '北 5', 'long URL 29', 'X', 'QA', '1010']
def seq(x):
    r=random.Random(511+x)
    return [r.randint(1,11) for _ in range(1+x%8)]
def path(a):
    return 'app/'*(a%4)+'file'+str(a)+['.py','.csv.gz','.gz','.json','.txt.bak',''][a%6]
def command(a):
    return ' '.join(['run','pyground','py','python'][a%4:a%4+1]+['--tag="Unit '+str(a)+'"','-v','read','--name=A','--skip','read','--x=223'][:1+a%7])
def url(a):
    return 'https://'+['studio','learn','py','app','lessons'][a%5]+'.example/'+('a/'*(a%4))+'day%20'+str(a)+'?'+'&'.join(['q=sky','q=','lang=hi','region=west'][:a%5])+('#top' if a%2 else '')
def sentence(a,b):
    vocab='a blue sky over the sea cloud rain blue bird green tree leaf'.split()
    r=random.Random(a*91+b)
    return ' '.join(r.choices(vocab,k=2+(a+b)%9))
def plan(a,b):
    return random.Random(a*301+b).choices(['read','write','rank','search'],k=1+(a+b)%9)

HELPERS = {
'fib':"""from functools import lru_cache
@lru_cache(None)
def fib(n):
    return n if n<2 else fib(n-1)+fib(n-2)""",
'independent':"""def independent(values):
    older = last = 0
    for x in values:
        older, last = last, max(last, older+x)
    return last""",
'lis':"""from bisect import bisect_left
def lis(values):
    tails = []
    for x in values:
        i = bisect_left(tails,x)
        tails[i:i+1] = [x]
    return len(tails)""",
'merge_cost':"""import heapq
def merge_cost(values):
    h = values.copy()
    heapq.heapify(h)
    total = 0
    while len(h)>1:
        cost = heapq.heappop(h)+heapq.heappop(h)
        total += cost
        heapq.heappush(h,cost)
    return total""",
'stairs':"""def stairs(values):
    costs = [values[0]]
    for x in values[1:]:
        costs.append(x+min(costs[-2:]))
    return costs[-1]""",
'longest':"""def longest(values):
    seen = set(values)
    best = 0
    for x in seen:
        if x-1 not in seen:
            y = x
            while y in seen:
                y += 1
            best = max(best,y-x)
    return best""",
'minrect':"""def minrect(values):
    return max((j-i)*min(values[i:j]) for i in range(len(values)) for j in range(i+1,len(values)+1))""",
'span':"""def span(q,d):
    hits = [i for i,t in enumerate(d) if t in q]
    return hits[-1]-hits[0]+1 if hits else 0"""
}
IMPORTS={'collections':'Counter','itertools':'accumulate chain combinations groupby product permutations pairwise count compress dropwhile islice cycle takewhile zip_longest',
         'statistics':'median harmonic_mean','pathlib':'PurePosixPath','urllib.parse':'urlsplit parse_qsl quote unquote urldefrag',
         'functools':'partial reduce','difflib':'SequenceMatcher','os.path':'commonprefix','bisect':'bisect_left',
         'datetime':'date timedelta','calendar':'monthrange'}
def prefix(code):
    import re
    names=set(re.findall(r'\b\w+\b',code))
    lines=['import '+m for m in 'math base64 operator json shlex zlib re'.split() if m in names]
    for m,group in IMPORTS.items():
        use=[n for n in group.split() if n in names]
        if use: lines.append('from '+m+' import '+', '.join(use))
    lines.extend(helper for name,helper in HELPERS.items() if name in names)
    return '\n'.join(lines+[code])

def transform(topic,expr):
    if topic==9:
        return """import sqlite3
db = sqlite3.connect(':memory:')
db.execute('CREATE TABLE sales(pos, units, price)')
db.executemany('INSERT INTO sales VALUES (?,?,?)', [(i,a,b) for i,(a,b) in enumerate(rows)])
v = [r[0] for r in db.execute('SELECT """+expr+""" FROM sales ORDER BY pos')]
db.close()"""
    if topic==6:
        return """class Account:
    def __init__(self,balance,charge):
        self.balance = balance
        self.charge = charge
    def score(self):
        a,b = self.balance,self.charge
        return """+expr+"\nv = [Account(a,b).score() for a,b in rows]"
    if topic==5:
        return 'def measure(a,b):\n    return '+expr+'\nv = [measure(a,b) for a,b in rows]'
    before={13:'previous = 0\nfinishes = []\n',20:"cost = {'read':1, 'search':3, 'rank':2, 'write':5}\n"}
    prep={
        11:"try:\n    x = int(a)\nexcept (TypeError,ValueError):\n    x = None",
        12:"parts = shlex.split(a)\nver = list(map(int,b.split('.')))",
        13:'start = max(previous,a)\nend = start+b',
        18:'tokens = a.lower().split()',
        19:'q,d = a.split(),b.split()',
        20:'left = b\nrun = []\nfor t in a:\n    if cost[t]>left:\n        break\n    left -= cost[t]\n    run.append(t)',
        21:'start = date.fromisoformat(a)\nend = start+timedelta(days=b)'
    }
    var='a' if topic in (14,15,18) else 'a,b'
    if topic not in prep: return 'v = ['+expr+' for '+var+' in rows]'
    body=prep[topic]+'\nv.append('+expr+')'
    if topic==13:body+='\nfinishes.append(end)\nprevious = end'
    return before.get(topic,'')+'v = []\nfor '+var+' in rows:\n    '+body.replace('\n','\n    ')

def dump(x):
    return json.dumps(x,ensure_ascii=False,separators=(',',':'),allow_nan=False)
def materialize(folder):
    folder.mkdir(exist_ok=True,parents=True)
    goals=[row.split('|') for row in REPORTS.splitlines()]
    index=[]
    names=set()
    bodies=set()
    fingerprints=set()
    prompts=set()
    for topic,section in enumerate(DOMAINS.split('@')[1:],1):
        top,*lines=section.strip().splitlines()
        number,context,source=top.split('|')
        assert int(number)==topic
        rng=random.Random(9241+topic)
        samples=[]
        while len(samples)<50:
            n=[4,1,2,3,8,9,5,7,6][len(samples)%9]
            raw=[(rng.randrange(1,31),rng.randrange(1,31)) for _ in range(n)]
            if n>=3 and len(samples)%3==0:raw[-1]=raw[0]
            if len(samples)==0:raw=[(4,7),(20,3),(7,11),(4,7)]
            trial=[eval(source,globals(),dict(a=a,b=b)) for a,b in raw]
            if trial not in samples:samples.append(trial)
        metrics=[]
        for line in lines:
            title,rule,expr=line.split('|')
            snippet=transform(topic,expr)
            compiled=compile(prefix(snippet),'score','exec')
            vectors=[]
            for rows in samples:
                scope={'rows':rows}
                exec(compiled,scope)
                vectors.append(scope['v'])
            metrics.append((title,rule,snippet,vectors))
        pool=[]
        plans=[]
        for g,goal in enumerate(goals):
            order=list(range(len(metrics)))
            random.Random(12000*topic+g).shuffle(order)
            plans.extend((k,g,x) for k,x in enumerate(order))
        required=200-CORE[topic-1]
        for k,g,m in sorted(plans):
            rank,name,request,result=goals[g]
            title,rule,code,vectors=metrics[m]
            full=title+' — '+name
            if full in names:continue
            fn=compile(prefix('answer = '+result),'report','exec')
            expected=[]
            for v in vectors:
                scope={'v':v}
                exec(fn,scope)
                expected.append(scope['answer'])
            signature=hashlib.sha256(dump(expected).encode()).hexdigest()
            if len(set(map(dump,expected)))<4 or signature in fingerprints:continue
            task=context+' For every row compute '+rule+'. Keep the scores in input order. '+request+' There are 1 to 9 rows.'
            solution=prefix(code+'\nreturn '+result)
            if solution in bodies or task in prompts:continue
            names.add(full);bodies.add(solution);prompts.add(task);fingerprints.add(signature)
            # Pick a useful nonempty example, not an empty slice.
            ex=next((i for i,r in enumerate(expected) if r not in (None,[],0) and len(samples[i])>=3),0)
            hint='Trace '+repr(samples[ex][0])+' first. Its score is '+str(vectors[ex][0])+'. The complete score sequence for the example is '+repr(vectors[ex])+'. Apply the '+name+' rule to that sequence. Check the one-row boundary separately.'
            level={'E':'Easy','M':'Medium','H':'Hard'}[rank]
            pool.append(dict(title=full,task=task,lesson=hint,solution=solution,difficulty=level,example=ex,outputs=expected))
            if len(pool)==required:break
        assert len(pool)==required,(topic,len(pool))
        for i,q in enumerate(pool):
            q.update(id=4501+len(index),topic=topic,number=CORE[topic-1]+i+1,args='rows')
            index.append({key:q[key] for key in ('id','topic','number','title','difficulty')})
        body=dump(dict(inputs=samples,questions=pool)).encode()
        path='applied-'+str(topic)+'-'+hashlib.sha256(body).hexdigest()[:16]+'.json'
        (folder/path).write_bytes(body)
        for row in index[-required:]:row['file']=path
    assert len(index)==4140
    (folder/'applied.json').write_text(dump(index),encoding='utf8')
    print('Applied bank:',len(index),'contracts,',len(fingerprints),'distinct output sequences')
if __name__=='__main__':
    materialize(Path(sys.argv[1]))
