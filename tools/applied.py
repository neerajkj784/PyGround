"""Compile applied Python challenges from explicit domain rules and result contracts.
Stable IDs above 4500 preserve all historical links. Runtime needs no network service.
"""
from pathlib import Path
import hashlib, json, random, sys
from datetime import date, timedelta

DOMAINS = r"""@1|Each row contains [units, pack size]. Both are integers.|[a,b]
Carton count|the smallest number of cartons that hold all units, counting a partly filled carton as one|(a+b-1)//b
Unfilled slots|unused space in the final carton, zero on an exact fit|(-a)%b
Bulk discount|the price in cents at 19 cents per unit with 3 cents off every complete pack|19*a-3*(a//b)
Packing ratio|units as a whole percentage of one pack, rounded down|100*a//b
Common bundles|the largest bundle size dividing both quantities|math.gcd(a,b)
Synchronized runs|the least positive quantity divisible by both numbers|math.lcm(a,b)
Barcode distance|the number of binary positions in which the two quantities differ|(a^b).bit_count()
Shared switches|the number of one bits common to both quantities|(a&b).bit_count()
Label width|the number of binary digits in the product, excluding the 0b prefix|(a*b).bit_length()
Warehouse diagonal|the whole part of the length of the diagonal of a rectangle with these sides|math.isqrt(a*a+b*b)
Container face|the perimeter of the rectangle|2*(a+b)
Stack volume|the volume with square base of side pack size and height units|a*b*b
Rounding credit|the distance from units to the nearest multiple of pack size|min(a%b,(-a)%b)
Mixed radix|the base-32 value with units as the high digit and pack size as the low digit|32*a+b
Battery cycles|the remainder when units raised to the power of pack size is divided by 100, as an integer|pow(a,b,100)
@2|Each row contains [work required, work available], both positive integers.|[a,b]
Dispatch queue|the work remaining after using the available time|max(0,a-b)
Short shift|unused time if finishing early, otherwise negative twice the overrun|b-a if b>=a else 2*(b-a)
Team choice|the larger number when the requirement is even and the smaller otherwise|max(a,b) if a%2==0 else min(a,b)
Halfway gate|the number of odd integers from one through the smaller quantity|sum(j%2 for j in range(1,min(a,b)+1))
Inspection path|the sum of integers from one through required except multiples of available|sum(j for j in range(1,a+1) if j%b)
Synchronized breaks|the count of positive common divisors|sum(a%j==b%j==0 for j in range(1,min(a,b)+1))
Stop signal|the smallest integer greater than one that divides neither field|next(j for j in range(2,32) if a%j and b%j)
Inventory clamp|the required work clipped to the interval [available, 2 × available]|max(b,min(a,2*b))
Reserve shifts|the smallest number of doublings needed for available to meet required|next(j for j in range(6) if b*2**j>=a)
Flexible shifts|the count of integers between the two values inclusive that are not divisible by three|sum(j%3!=0 for j in range(min(a,b),max(a,b)+1))
Priority score|three times required if required exceeds available, zero for equality, otherwise available minus required|3*a if a>b else 0 if a==b else b-a
Even batches|the sum of even integers from one through required that also fit in available|sum(range(2,min(a,b)+1,2))
Stepped bonus|the sum of the countdown from required to above zero by steps of available|sum(range(a,0,-b))
Alternating crews|the sum of numbers 1 through required with alternating signs starting positive, multiplied by available|sum(j if j%2 else -j for j in range(1,a+1))*b
Prime shifts|the number of primes between the smaller and larger field inclusive|sum(j>1 and all(j%d for d in range(2,j)) for j in range(min(a,b),max(a,b)+1))
@3|Each row contains two text labels. Count Unicode characters, including spaces unless specified.|[words[a-1],words[b-1]]
Clean label|the length of the first label after trimming both ends|len(a.strip())
Badge initials|the number of whitespace-separated words in the two labels combined|len((a+' '+b).split())
Character overlap|the count of distinct shared case-sensitive characters|len(set(a)&set(b))
Combined alphabet|the number of distinct alphabetic characters after case folding both labels|len({c for c in (a+b).casefold() if c.isalpha()})
Digit capture|the sum of individual ASCII digits in the second label|sum(map(int,re.findall('[0-9]',b)))
Encoded storage|the length in bytes of the UTF-8 encoding of the concatenated labels|len((a+b).encode())
Case boundaries|the count of uppercase letters in both labels|sum(c.isupper() for c in a+b)
Pattern groups|the number of maximal runs of ASCII letters in the first label|len(re.findall('[a-zA-Z]+',a))
Visible difference|the count of unequal corresponding positions, plus extra characters from the longer label|sum(x!=y for x,y in zip_longest(a,b))
Display pad|the number of spaces needed at the end of the first label to make it at least as long as the second|max(0,len(b)-len(a))
Text checksum|the sum of Unicode code points of the first label modulo 97|sum(map(ord,a))%97
Token width|the length of the longest alphanumeric or underscore token across both labels, zero if none|max(map(len,re.findall(r'\w+',a+' '+b)),default=0)
Vowel burden|the count of ASCII vowels ignoring case in both labels|sum(c in 'aeiou' for c in (a+b).lower())
Repeated letters|the number of characters beyond their first occurrence in the first label|len(a)-len(set(a))
Tag separator|the zero-based index of the first nonletter in the second label or its length if all letters|next((j for j,c in enumerate(b) if not c.isalpha()),len(b))
@4|Each row contains two nonempty lists of integers representing ordered baskets. Repetitions are significant unless the task says distinct.|[seq(a),seq(b)]
Basket overlap|the size of the intersection of the distinct items|len(set(a)&set(b))
Exclusive items|the number of distinct items appearing in exactly one basket|len(set(a)^set(b))
Matched units|the sum of the smaller multiplicity for every item|sum((Counter(a)&Counter(b)).values())
Back orders|the number of units in the first basket left unmatched by the second, respecting repeats|sum((Counter(a)-Counter(b)).values())
Catalogue value|the sum of the distinct items in the combined baskets|sum(set(a+b))
Reorder deficit|the number of duplicates in the second basket beyond first occurrences|len(b)-len(set(b))
Rack alignment|the number of equal entries at the same position in both baskets|sum(x==y for x,y in zip(a,b))
Basket spread|the maximum item number minus the minimum across both baskets|max(a+b)-min(a+b)
Frequency leader|the largest item frequency across both baskets|max(Counter(a+b).values())
Packing pairs|the number of distinct position-aligned pairs, ignoring any unpaired tail|len(set(zip(a,b)))
Priority total|the sum of the first three distinct items (or all distinct items if fewer) from the combined list in encounter order|sum(list(dict.fromkeys(a+b))[:3])
Inventory signature|the sum, over distinct items, of the first basket count times the second basket count|sum(n*Counter(b)[k] for k,n in Counter(a).items())
Reverse index|the sum of last zero-based positions of distinct items in the first basket|sum({x:j for j,x in enumerate(a)}.values())
Warehouse bins|the count of distinct ordered pairs in the Cartesian product of the two baskets|len(set(product(a,b)))
Unpaired inventory|the sum of all entries in the longer basket past the end of the shorter one|sum(a[len(b):])+sum(b[len(a):])
@5|Each row contains [value, parameter], positive integers. Define a reusable function for the per-row rule.|[a,b]
Bound multiplier|value multiplied by a captured parameter|(lambda factor:lambda x:x*factor)(b)(a)
Default offset|value plus the default offset of seven if parameter is odd, otherwise value plus parameter|(lambda x,offset=7:x+offset)(a) if b%2 else (lambda x,offset=7:x+offset)(a,b)
Composed transform|the square of the value minus the parameter, in that order|(lambda f,g,x:g(f(x)))(lambda x:x*x,lambda x:x-b,a)
Recursive digit charge|the sum of decimal digits of the value raised to the power of the parameter|sum(map(int,str(a**b)))
Argument spread|the sum of value, parameter and their absolute difference via variadic arguments|(lambda *xs:sum(xs))(a,b,abs(a-b))
Memoized steps|the number of ordered ways to reach value using steps of one and two, modulo (parameter + 1)|fib(a+1)%(b+1)
Binary suffix|the number of trailing zero bits of the product|((a*b)&-(a*b)).bit_length()-1
Predicate selector|the sum of positive divisors of value that do not exceed parameter|sum(filter(lambda j:a%j==0,range(1,b+1)))
Function registry|the result of adding the two fields if parameter % 3 is zero, multiplying them if it is one, or subtracting parameter from value if it is two|[operator.add,operator.mul,operator.sub][b%3](a,b)
Mapped distance|the sum of distances from value to every integer from one to parameter|sum(map(lambda j:abs(a-j),range(1,b+1)))
Keyword quota|value capped by a keyword-only limit equal to twice parameter|(lambda x,*,limit:min(x,limit))(a,limit=2*b)
Key selection|the integer from zero to parameter whose square is closest to value, preferring smaller on ties|min(range(b+1),key=lambda j:abs(j*j-a))
Repeated application|value after parameter iterations of doubling and adding one, reduced modulo 101|reduce(lambda x,_:(2*x+1)%101,range(b),a)
Partial power|value raised to the third power modulo parameter|partial(pow,a,3)(b)
Callback tally|the count of nonnegative multiples of three (including zero) strictly below (value + parameter)|len(list(filter(lambda j:j%3==0,range(a+b))))
@6|Each row contains [balance, charge]. Model an account with these two integer attributes and a method computing the score.|[a,b]
Overdraft fee|the balance after paying the charge and a fee of five on overdraft|a-b-5*(a<b)
Reward points|the smaller of the balance and the number of complete groups of three in the charge|min(a,b//3)
Wallet transfer|the remaining balance after paying as much of the charge as possible|max(0,a-b)
Card validation|the amount payable when charge fits the balance and is even, otherwise zero|b if b<=a and b%2==0 else 0
Installment count|the minimum number of payments needed to exhaust the balance, allowing a partial final charge|math.ceil(a/b)
Credit ceiling|the larger of double balance and triple charge|max(2*a,3*b)
Subscription remainder|the balance after as many full charges as possible|a%b
Refund cap|the smaller of charge and half balance rounded down|min(b,a//2)
Ledger reset|the balance plus a refund of min(charge, 10)|a+min(10,b)
Cashback policy|the balance after charge plus one whole unit per five units charged|a-b+b//5
Risk band|the integer percentage of balance consumed by charge, rounded up|math.ceil(b*100/a)
Tier allowance|balance times a tier of one for charge below ten, two below twenty and three otherwise|a*min(3,1+b//10)
Monthly interest|the whole interest from balance at charge percent, rounded up|math.ceil(a*b/100)
Withdrawal gate|the balance after rejecting a charge that would leave less than three|a-b if a-b>=3 else a
Account merge|the combined value minus a consolidation fee of the smaller field divided by four rounded down|a+b-min(a,b)//4
@7|Each row contains [items, limit]. Items is a nonempty integer list. Use iterator operations without mutating it.|[seq(a),b]
Stream prefix|the sum of the first limit entries or the whole stream if shorter|sum(islice(a,b))
Cycle sampler|the entry at zero-based position limit in the endlessly repeated stream|next(islice(cycle(a),b,None))
Pair products|the sum of products of adjacent entries|sum(x*y for x,y in pairwise(a))
Skip warmup|the sum after dropping the leading run of entries below limit|sum(dropwhile(lambda x:x<b,a))
Early stop|the sum up to but excluding the first entry above limit|sum(takewhile(lambda x:x<=b,a))
Combination quota|the number of unordered pairs of different positions whose values sum to at most the limit|sum(x+y<=b for x,y in combinations(a,2))
Running credits|the sum of all prefix totals including the final one|sum(accumulate(a))
Threshold index|the first zero-based index whose running sum reaches limit or stream length if never reached|next((j for j,x in enumerate(accumulate(a)) if x>=b),len(a))
Mask filter|the sum of entries at positions with odd one-based position number|sum(compress(a,cycle([1,0])))
Repeated window|the sum of the first limit terms of a repeated stream|sum(islice(cycle(a),b))
Channel weaving|the sum of absolute differences between items and integers starting at limit, aligned by position|sum(abs(x-y) for x,y in zip(a,count(b)))
Run count|the number of consecutive groups of equal entries|sum(1 for _ in groupby(a))
Unique pairs|the number of distinct ordered value pairs drawn from different positions, allowing either order|len(set(permutations(a,2)))
Crossing pairs|the number of neighboring pairs on opposite sides of limit where equality is on the upper side|sum((x<b)!=(y<b) for x,y in pairwise(a))
Stride read|the sum of entries at zero-based positions divisible by limit|sum(islice(a,0,None,b))
@8|Each row contains [POSIX path, text body]. Treat both as supplied strings without opening any files.|[path(a),words[b-1]]
Archive depth|the number of components including the filename|len(PurePosixPath(a).parts)
Extension cost|the total number of characters in all filename suffixes, counting each leading dot|sum(map(len,PurePosixPath(a).suffixes))
Stem length|the length of the final filename without the last suffix|len(PurePosixPath(a).stem)
Metadata bytes|the UTF-8 byte length of the path and body joined by one newline|len((a+'\n'+b).encode())
Text payload|the number of bytes in the UTF-8 encoding of the body|len(b.encode())
Escaping overhead|the number of extra characters in json.dumps(body, ensure_ascii=True) compared with the original body|len(json.dumps(b,ensure_ascii=True))-len(b)
Directory budget|the length of the parent path as POSIX text (use . for the current directory)|len(str(PurePosixPath(a).parent))
File label|the length of the file name including all suffixes|len(PurePosixPath(a).name)
Encoded line|the number of Base64 bytes needed to store the body in UTF-8|len(base64.b64encode(b.encode()))
Checksum bucket|the CRC32 of the UTF-8 body modulo 101|zlib.crc32(b.encode())%101
Text words|the number of whitespace-separated words in the body|len(b.split())
Path offset|the zero-based position of the final slash, or minus one if absent|a.rfind('/')
Rename preview|the length of the full path after replacing the final suffix with .bak or appending .bak if absent|len(str(PurePosixPath(a).with_suffix('.bak')))
Serialized pair|the length of the compact ASCII-escaped JSON list without separator spaces containing path and body in order|len(json.dumps([a,b],separators=(',',':')))
Hex preview|the length of the hexadecimal representation of the filename encoded as UTF-8|len(PurePosixPath(a).name.encode().hex())
@9|Use an in-memory SQLite table sales(pos, units, price) populated in input order from [units, price] rows. pos starts at zero. Query one integer per row ordered by pos.|[a,b]
Invoice line|line revenue|units*price
Previous order|units on the immediately preceding row or zero for the first|lag(units,1,0) OVER (ORDER BY pos)
Revenue change|the current line revenue minus previous line revenue with zero before the first|units*price-lag(units*price,1,0) OVER (ORDER BY pos)
Tier subtotal|total units across all rows with this price|sum(units) OVER (PARTITION BY price)
Running invoice|the total revenue through this row|sum(units*price) OVER (ORDER BY pos)
Volume rank|the one-based rank by units descending, ties share rank with gaps|rank() OVER (ORDER BY units DESC)
Price bands|the dense one-based rank of price in ascending order|dense_rank() OVER (ORDER BY price)
Trailing spend|the total revenue in the current and previous two rows when present|sum(units*price) OVER (ORDER BY pos ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)
Volume floor|the lowest units from this row to the last inclusive|min(units) OVER (ORDER BY pos ROWS BETWEEN CURRENT ROW AND UNBOUNDED FOLLOWING)
Next price|the next price or current price for the last row|lead(price,1,price) OVER (ORDER BY pos)
Opening delta|price minus the opening price|price-first_value(price) OVER (ORDER BY pos)
Bulk flag|line revenue minus ten if units are at least twelve, unchanged otherwise|units*price-CASE WHEN units>=12 THEN 10 ELSE 0 END
Order position|the one-based position in increasing revenue order breaking ties by earlier position|row_number() OVER (ORDER BY units*price,pos)
Group visits|the number of rows at this price up to and including this row|count(*) OVER (PARTITION BY price ORDER BY pos)
Cumulative peak|the maximum unit price up to and including this row|max(price) OVER (ORDER BY pos)
@10|Each row contains [URL, HTTP status]. Work offline with the supplied HTTPS addresses and integer status codes. Use raw URL components unless decoding is requested. Ignore the fragment when reading the query.|[url(a),[200,201,204,301,304,400,403,404,408,429,500,502,503,504][b%14]]
Request size|the byte length of this UTF-8 URL|len(a.encode())
Query footprint|the number of query characters excluding the question mark|len(urlsplit(a).query)
Path depth|the number of nonempty path segments|len([x for x in urlsplit(a).path.split('/') if x])
Response family|the hundreds digit of status|b//100
Error bytes|the URL length in characters for status at least 400, zero otherwise|len(a) if b>=400 else 0
Decoded path|the length of the percent-decoded path|len(unquote(urlsplit(a).path))
Cache key|the length of URL without its fragment or fragment delimiter|len(urldefrag(a)[0])
Host weight|the length of the hostname multiplied by status family|len(urlsplit(a).hostname)*(b//100)
Query count|the number of parsed query pairs including blanks and duplicates|len(parse_qsl(urlsplit(a).query,keep_blank_values=True))
Redirect budget|the path length for a 3xx response or status modulo 100 otherwise|len(urlsplit(a).path) if b//100==3 else b%100
Last status digits|the last two decimal digits of status as an integer|b%100
Transport cost|status plus length of the percent-encoded full URL using no safe characters|b+len(quote(a,safe=''))
Retry meter|the status code for 408, 429 or any 5xx, zero otherwise|b if b in (408,429) or b>=500 else 0
Parameter value|the sum of decoded query value lengths|sum(len(y) for x,y in parse_qsl(urlsplit(a).query))
Fragment location|the zero-based index of the fragment mark, or minus one when absent|a.find('#')
@11|Each row contains [raw value, fallback]. The raw value can be a decimal integer string, invalid text, or None. Convert with int, catching TypeError and ValueError. The fallback is a positive integer.|[str(a-12) if a%4 else None if a%8 else 'bad',b]
Recovery value|the parsed number, or fallback on failure|x if x is not None else b
Sanity boundary|the parsed number limited to the interval from zero through fallback, or zero on failure|min(b,max(0,x or 0))
Error cost|the fallback when conversion fails, otherwise zero|b if x is None else 0
Residual audit|the absolute difference between the valid value and fallback, or minus one on failure|abs(x-b) if x is not None else -1
Invalid sign|negative fallback on error, otherwise absolute parsed number|-b if x is None else abs(x)
Guarded ratio|the floor of fallback divided by the parsed number, or zero for missing or zero values|b//x if x else 0
Boundary distance|the distance outside the symmetric interval from negative fallback through positive fallback, zero on failure|max(0,abs(x or 0)-b)
Parser trace|the raw string length on success, negative fallback on failure|len(a) if x is not None else -b
Tolerance check|the parsed number when its absolute value fits fallback, otherwise fallback, including errors|x if x is not None and abs(x)<=b else b
Partial credit|the product of fallback and parsed value, treating invalid inputs as zero|b*(x or 0)
Diagnostic level|the diagnostic code. Use 1 for None, 2 for invalid text, 3 for a negative number, 4 for zero and 5 for a positive number|1 if a is None else 2 if x is None else 3 if x<0 else 4 if x==0 else 5
Fault budget|the fallback minus one for an invalid conversion, minus two for a negative number, or unchanged for a valid nonnegative number|b-(1 if x is None else 2 if x<0 else 0)
Repair cost|the squared difference after replacing invalid data with zero and comparing with fallback|((x or 0)-b)**2
Warning margin|the parsed number minus fallback, treating invalid data as minus one|(x if x is not None else -1)-b
Clean remainder|the parsed number modulo fallback, or minus one on failure|x%b if x is not None else -1
@12|Each row contains [command, version]. Parse command into POSIX shell tokens using shlex.split without executing it. version is a dotted major.minor.patch string.|[command(a),str(b%5)+'.'+str(b//3)+'.'+str(b)]
Argument width|the number of tokens excluding the executable|len(parts)-1
Executable name|the length of the executable token|len(parts[0])
Option count|the number of tokens beginning with two dashes|sum(p.startswith('--') for p in parts)
Package revision|the patch number from the version string|ver[2]
Compatible release|major times one hundred plus minor|100*ver[0]+ver[1]
Escaped size|the length of the normalized command produced by shlex.join|len(shlex.join(parts))
Raw argument bytes|the total UTF-8 byte length of parsed arguments excluding the executable and separators|sum(len(p.encode()) for p in parts[1:])
Named assignment|the combined length of values after the first equals sign in each token, zero when absent|sum(len(p.partition('=')[2]) for p in parts)
Version code|the integer formed by treating major, minor and patch as three base-100 digits|10000*ver[0]+100*ver[1]+ver[2]
Longest flag|the width of the longest token starting with a dash or zero if none|max([len(p) for p in parts if p.startswith('-')]+[0])
Quoted space|the number of space characters inside parsed tokens|sum(p.count(' ') for p in parts)
Install weight|the number of tokens multiplied by the patch number|len(parts)*ver[2]
Command signature|the sum of Unicode code points of the parsed final argument modulo 127|sum(map(ord,parts[-1]))%127
Release drift|the absolute difference between minor and patch|abs(ver[1]-ver[2])
Argument reuse|the number of distinct argument tokens ignoring executable|len(set(parts[1:]))
@13|Each row describes a queued job as [arrival time, duration]. Jobs use one worker in input order, even when arrivals are unsorted. The worker is available at zero. Each start is the later of arrival and previous finish.|[a,b]
Queue delay|start minus arrival|start-a
Completion clock|the finish time|end
Turnaround time|finish minus arrival|end-a
Idle period|the gap from previous finish until start|start-previous
Scheduling overhead|the product of waiting time and duration|(start-a)*b
Deadline overrun|the amount by which the finish exceeds arrival plus 18, floored at zero|max(0,end-a-18)
Start slot|the zero-based five-unit block containing start|start//5
Blocked arrivals|the count of jobs earlier in input order whose finish time is strictly greater than this arrival time|sum(t>a for t in finishes)
Priority boost|the duration doubled when waiting exceeds ten units, unchanged otherwise|b*2 if start-a>10 else b
Clock ticks|the number of multiples of five strictly after start and at or before finish|end//5-start//5
Expiry margin|twice the arrival time minus the finish time|2*a-end
Worker wakeup|the time elapsed from previous finish to current finish|end-previous
Service percentage|the whole percent of turnaround spent running, rounded down|100*b//(end-a)
Overlap loss|the amount of the intended interval from arrival to arrival plus duration blocked by previous work|min(start-a,b)
Backlog allowance|duration minus waiting time|b-(start-a)
@14|Each row is a nonempty list of positive integers. Compute an independent algorithmic score for each sequence.|seq(a+b*31)
Robbery route|the maximum sum attainable by selecting nonadjacent positions, allowing none|independent(a)
Increasing chain|the length of the longest strictly increasing subsequence, gaps allowed|lis(a)
Circular minimum|the minimum weighted position sum over all rotations, using positions starting at one|min(sum(j*x for j,x in enumerate(a[i:]+a[:i],1)) for i in range(len(a)))
Huffman merge|the minimum total cost to combine entries two at a time, paying the sum and replacing the pair by that sum|merge_cost(a)
Subset balance|the minimum absolute difference of sums after partitioning into two groups, allowing empty groups|min(abs(sum(a)-2*sum(c)) for n in range(len(a)+1) for c in combinations(a,n))
Binary insertion|the zero-based index where the first value would be inserted before equal values in the sorted remaining list|bisect_left(sorted(a[1:]),a[0])
Water storage|the total water trapped above unit-width bars, using the lower of the tallest bars to the left and right as the water level|sum(min(max(a[:i+1]),max(a[i:]))-x for i,x in enumerate(a))
Kendall count|the number of pairs i < j where the value at i is strictly greater than the value at j|sum(x>y for x,y in combinations(a,2))
Staircase fee|the minimum paid cost to reach the last entry starting on the first, moving one or two positions and paying every visited value|stairs(a)
Median adjustment|the minimum total absolute changes required to make all entries equal|sum(abs(x-sorted(a)[len(a)//2]) for x in a)
Modular paths|the number of nonempty contiguous slices with sum divisible by three|sum(sum(a[i:j])%3==0 for i in range(len(a)) for j in range(i+1,len(a)+1))
Run expansion|the length of longest block of consecutive integers represented in the set of values|longest(a)
Largest rectangle|the maximum width times minimum height of any contiguous slice|minrect(a)
Target coverage|the smallest number of leading entries whose sum reaches at least half the total|next(i for i,x in enumerate(accumulate(a),1) if x*2>=sum(a))
Distinct subsequences|the count of different two-element subsequences preserving order|len(set(combinations(a,2)))
@15|Each row is a nonempty sample of positive integer measurements. Treat rows as separate populations.|seq(a+b*31)
Sample median|twice the median, as an integer|int(2*median(a))
Quartile spread|the sorted entry at index floor(3(n-1)/4) minus entry at index floor((n-1)/4)|sorted(a)[3*(len(a)-1)//4]-sorted(a)[(len(a)-1)//4]
Squared error budget|the sum of squared deviations from the mean multiplied by sample size|len(a)*sum(x*x for x in a)-sum(a)**2
Robust center|the lower median after removing repeated values|sorted(set(a))[(len(set(a))-1)//2]
Trimmed volume|the sum after removing a smallest and a largest value, zero with fewer than three entries|sum(sorted(a)[1:-1])
Harmonic rate|the harmonic mean times 100 rounded to the nearest integer (ties to even)|round(100*harmonic_mean(a))
Outlier screen|the number of observations strictly more than three units from the median|sum(abs(x-median(a))>3 for x in a)
Survival share|the percentage of entries at least six, rounded down|100*sum(x>=6 for x in a)//len(a)
Sample diversity|the number of distinct observations squared|len(set(a))**2
Mean deviation|the sum of absolute distances from the mean multiplied by sample size|sum(abs(len(a)*x-sum(a)) for x in a)
Weighted observation|the sum of entries weighted by one-based time|sum(i*x for i,x in enumerate(a,1))
Empirical percentile|the number of observations at or below the first reading|sum(x<=a[0] for x in a)
Peak frequency|the frequency of the most common measurement|max(Counter(a).values())
Tail weight|the sum of readings strictly above the sample mean|sum(x for x in a if x*len(a)>sum(a))
Normalized range|the difference between max and min as whole percent of maximum, rounded down|100*(max(a)-min(a))//max(a)
@16|Each row contains [observed, predicted], positive integer measurements. Compute the model diagnostic for each row.|[a,b]
Forecast residual|observed minus predicted|a-b
Absolute miss|the unsigned prediction error|abs(a-b)
Quadratic penalty|the squared prediction error|(a-b)**2
Relative loss|the absolute prediction error as a percentage of observed, rounded down|100*abs(a-b)//a
Asymmetric cost|the cost of an error. Charge three per unit of underprediction and one per unit of overprediction|max(a-b,0)*3+max(b-a,0)
Huber penalty|the penalty for absolute error e. Use e² when e ≤ 3 and 6e − 9 otherwise|(a-b)**2 if abs(a-b)<=3 else 6*abs(a-b)-9
Overfit alert|the positive part of predicted minus twice observed|max(0,b-2*a)
Calibration buckets|predicted divided by five rounded down, minus observed divided by five rounded down|b//5-a//5
Decision boundary|predicted minus fifteen when observed reaches fifteen and fifteen minus predicted otherwise|b-15 if a>=15 else 15-b
Quantile penalty|twice the amount of underprediction or five times the amount of overprediction. An exact prediction costs zero|max(2*(a-b),5*(b-a))
Smoothed forecast|the prediction blended with observation in ratio three to one rounded down|(3*b+a)//4
Bias update|the new prediction after adding one third of (observed minus predicted) to predicted and rounding down|b+(a-b)//3
Tolerance loss|the amount by which absolute prediction error exceeds two, or zero if it does not|max(0,abs(a-b)-2)
Symmetric error|two hundred times the absolute error divided by the sum of both fields rounded down|200*abs(a-b)//(a+b)
Log feature|the number of binary digits in observed, multiplied by predicted|a.bit_length()*b
@17|Each row is a two-feature input [x, y] with integer coordinates. The following operation produces one activation score per row.|[a-15,b-15]
Rectified unit|ReLU of two times x minus y plus one, where ReLU keeps positive values and replaces others with zero|max(0,2*a-b+1)
Leaky unit|ten times x for nonnegative x, otherwise x itself|10*a if a>=0 else a
Hard saturation|x plus y clipped to the interval from minus six to six|max(-6,min(6,a+b))
Layer norm proxy|twice the sum of squared deviations of x and y from their mean|(a-b)**2
Residual block|x + max(0, y − x)|max(a,b)
Multiplicative gate|x times y when y is positive, zero otherwise|a*max(0,b)
Gradient reversal|the negative gradient −2x(3x − y)|-2*a*(3*a-b)
Dropout mask|twice y if x is odd, zero otherwise|2*b if a%2 else 0
Neuron margin|the absolute difference between activations 2x plus y and x minus 2y|abs(a+3*b)
Attention energy|the dot product of [x,y] with [y,x]|2*a*b
Winner selection|the coordinate with the larger absolute magnitude, preferring x on ties|a if abs(a)>=abs(b) else b
Pooling cell|the floor of the average of positive parts of the two coordinates|(max(0,a)+max(0,b))//2
Binary embedding|the count of strictly positive coordinates|int(a>0)+int(b>0)
Prototype loss|the squared distance from [2,-3]|(a-2)**2+(b+3)**2
Competitive layer|the difference between largest and smallest among x, y and zero|max(a,b,0)-min(a,b,0)
@18|Each row is a sentence. Lowercase it and split on whitespace. The resulting token list is nonempty. Preserve punctuation.|sentence(a,b)
Bigram variety|the number of distinct consecutive token pairs|len(set(pairwise(tokens)))
Vocabulary budget|the sum of lengths of distinct tokens|sum(map(len,set(tokens)))
Unigram peak|the largest frequency among tokens|max(Counter(tokens).values())
Rare vocabulary|the count of tokens occurring exactly once|sum(n==1 for n in Counter(tokens).values())
Prefix encoding|the length of the longest character prefix shared by all tokens|len(commonprefix(tokens))
Generation length|the number of adjacent pairs of unequal tokens|sum(x!=y for x,y in pairwise(tokens))
Context bytes|the UTF-8 byte count of the last three tokens joined with one space|len(' '.join(tokens[-3:]).encode())
Character pairs|the count of distinct two-character substrings after removing all whitespace|len(set(pairwise(''.join(tokens))))
Subword budget|the minimum number of chunks when splitting each token separately into pieces of up to three characters|sum((len(t)+2)//3 for t in tokens)
Lexical richness|the number of distinct tokens as whole percent of token count rounded down|100*len(set(tokens))//len(tokens)
Padding overhead|the number of extra characters needed to right-pad every token to the longest token length|max(map(len,tokens))*len(tokens)-sum(map(len,tokens))
Seed frequency|the number of occurrences of the first token|tokens.count(tokens[0])
Token transitions|the number of distinct tokens that immediately follow any occurrence of the initial token|len({y for x,y in pairwise(tokens) if x==tokens[0]})
Trigram inventory|the number of distinct contiguous three-token sequences|len(set(zip(tokens,tokens[1:],tokens[2:])))
First novelty|the one-based position of the last newly encountered token|max(tokens.index(t)+1 for t in set(tokens))
@19|Each row contains [query, document]. Split both strings on whitespace. They are already lowercase and nonempty. Treat matching words as exact tokens.|[sentence(a,b),sentence(b,a+2)]
Search coverage|the whole percentage of distinct query words found in the document, rounded down|100*len(set(q)&set(d))//len(set(q))
Evidence precision|the whole percentage of distinct document words appearing in the query, rounded down|100*len(set(q)&set(d))//len(set(d))
Lexical dot product|the sum of products of token counts for each distinct query word|sum(q.count(t)*d.count(t) for t in set(q))
Unanswered concepts|the number of distinct query words absent from document|len(set(q)-set(d))
Evidence burden|the total length of document tokens that do not occur in the query|sum(len(t) for t in d if t not in q)
Lead relevance|the number of distinct query words among the first three document tokens|len(set(q)&set(d[:3]))
Jaccard percent|the intersection size multiplied by 100 divided by union size rounded down, using sets|100*len(set(q)&set(d))//len(set(q).union(d))
Quote alignment|the length of the longest matching contiguous token block, zero without a match|SequenceMatcher(None,q,d).find_longest_match().size
Search offset|the one-based position of the first document token present in query, zero if absent|next((i for i,t in enumerate(d,1) if t in q),0)
Duplicate passages|the number of document tokens after the first occurrence of each term|len(d)-len(set(d))
Prompt cost|the total character count of the two original strings plus a newline|len(a)+len(b)+1
Bigram match|the size of the intersection of distinct word bigrams|len(set(pairwise(q))&set(pairwise(d)))
Reranking margin|twice the number of distinct matches minus the count of distinct unmatched document terms|2*len(set(q)&set(d))-len(set(d)-set(q))
Term saturation|the sum of the document counts of distinct query words, capping each count at two|sum(min(2,d.count(t)) for t in set(q))
Citation span|the inclusive distance between first and last matching document token or zero with no match|span(q,d)
@20|Each row contains [plan, budget]. A plan is an ordered list of tool names. Costs are read 1, search 3, rank 2, write 5. Process a prefix stopping before the first unaffordable action. A plan here is data only.|[plan(a,b),b]
Execution spend|the cost of the processed prefix|b-left
Unused allowance|the budget remaining after processing|left
Tool diversity|the number of distinct executed tools|len(set(run))
Retry exposure|the number of adjacent equal pairs in the processed prefix|sum(x==y for x,y in pairwise(run))
Blocked tasks|the number of commands left unprocessed|len(a)-len(run)
Approval load|the cost of all write actions in the original plan|5*a.count('write')
Search share|the whole percent of the starting budget spent on search, rounded down|300*run.count('search')//b
First mutation|the one-based index of the first executed write, zero when absent|run.index('write')+1 if 'write' in run else 0
Plan shortfall|additional budget required to run the original plan, minimum zero|max(0,sum(cost[t] for t in a)-b)
Tool switching|the number of transitions between different tools in the processed prefix|sum(x!=y for x,y in pairwise(run))
Read amplification|the number of reads executed after the first search, zero without search|run[run.index('search')+1:].count('read') if 'search' in run else 0
Peak call|the maximum cost among executed tools, zero with none|max([0]+[cost[t] for t in run])
Evidence balance|executed reads plus executed searches minus executed ranks|run.count('read')+run.count('search')-run.count('rank')
Next allocation|the cost of the first blocked command or zero when finished|cost[a[len(run)]] if len(run)<len(a) else 0
Execution depth|the number of processed tools|len(run)
@21|Each row contains [ISO date, duration in days]. The start counts as day zero. Use calendar arithmetic including leap years.|[(date(2023,1,1)+timedelta(days=31*a+b)).isoformat(),b]
Deadline weekday|the weekday of the end date, Monday zero through Sunday six|end.weekday()
Month rollover|the month number of the end date|end.month
Ordinal deadline|the day of year of the end date starting at one|end.timetuple().tm_yday
Business capacity|the number of weekdays from start inclusive to end exclusive. Count Monday through Friday regardless of holidays|sum((start+timedelta(days=j)).weekday()<5 for j in range(b))
Month remainder|the number of days after the start through the last day of that same month inclusive|monthrange(start.year,start.month)[1]-start.day
Quarter code|the calendar quarter of the end as one through four|(end.month-1)//3+1
Week boundary|the ISO week number of the start|start.isocalendar().week
Year remainder|the number of days from the end date to January 1 of the following year|(date(end.year+1,1,1)-end).days
Weekend cost|the number of Saturdays and Sundays after start through end inclusive|sum((start+timedelta(days=j+1)).weekday()>=5 for j in range(b))
Month movement|the end day of month minus start day of month|end.day-start.day
Start Monday|the day of month of the Monday on or before start|(start-timedelta(days=start.weekday())).day
Payroll cycle|the number of days from the end date to the next Friday, using zero if it is already Friday|(4-end.weekday())%7
Epoch offset|the signed day difference start minus January 1, 2024|(start-date(2024,1,1)).days
Calendar grids|the number of Monday-based calendar rows needed to show the month of start|(sum(monthrange(start.year,start.month))+6)//7
Midpoint date|the day of month after half of the duration rounded down|(start+timedelta(days=b//2)).day
@22|Each row contains [horizontal x, vertical y] pixel coordinates on a 32 by 32 grid. Both coordinates are integers between 1 and 30.|[a,b]
Raster address|the zero-based row-major pixel index with stride 32|b*32+a
Scatter radius|the distance from grid point [16,16] rounded down|math.isqrt((a-16)**2+(b-16)**2)
Heatmap bin|the zero-based row-major index of the containing eight-pixel square, four cells per row|(b//8)*4+a//8
Mirrored axis|the horizontal coordinate after reflection around x=15.5|31-a
Stacked height|the combined height clipped at 31|min(31,a+b)
Aspect ratio|the whole percentage of horizontal relative to vertical rounded down|100*a//b
Opacity encoding|the opacity obtained by scaling y linearly from [0, 31] to [0, 255] and rounding down|b*255//31
Bounding area|the area of the axis-aligned box from origin to this point|a*b
Plot margin|the minimum distance to any of the four borders numbered 0 and 31|min(a,b,31-a,31-b)
Point rotation|the row-major index after mapping [x, y] to [31 − y, x]|a*32+(31-b)
Line offset|the signed vertical distance from the line y=2x-4|b-2*a+4
Screen diagonal|the squared distance to the lower right point [31,31]|(31-a)**2+(31-b)**2
Grid snap|the horizontal coordinate snapped down to the nearest multiple of four|a//4*4
Legend marker|the side length of the largest odd-sided square centered on this pixel and contained in the grid|2*min(a,b,31-a,31-b)+1
Radial shell|the larger absolute coordinate distance from [16,16]|max(abs(a-16),abs(b-16))"""
REPORTS = r"""E|total|Print the sum of the scores.|sum(v)
E|peak|Print the highest score.|max(v)
E|range|Print the highest minus the lowest score.|max(v)-min(v)
E|lowest point|Print the first zero-based index of the lowest score.|v.index(min(v))
E|record position|Print the last zero-based index of the highest score.|len(v)-1-v[::-1].index(max(v))
E|distinct levels|Print the number of distinct scores.|len(set(v))
E|checkpoints|Print a list of the first, middle and last scores. Use index length // 2 for the middle and allow repeated indices.|[v[0],v[len(v)//2],v[-1]]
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
E|integer audit|Print a list containing the counts of negative, zero and positive scores in that order.|[sum(s<0 for s in v),v.count(0),sum(s>0 for s in v)]
E|folded edges|Print the smaller of the first and last scores followed by their absolute difference as a list.|[min(v[0],v[-1]),abs(v[0]-v[-1])]
M|rolling totals|Print sums for all complete windows of three scores.|[sum(v[i:i+3]) for i in range(len(v)-2)]
M|cumulative load|Print running totals including the current score.|list(accumulate(v))
M|ordered positions|Print zero-based indices in order of descending score, preserving ties.|sorted(range(len(v)),key=lambda i:-v[i])
M|baseline crossings|Print the zero-based indices where the score rises strictly above the first score from at or below it.|[i for i in range(1,len(v)) if v[i-1]<=v[0]<v[i]]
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
M|local highs|Print the zero-based indices of scores strictly greater than both neighbors. Skip endpoints.|[i for i in range(1,len(v)-1) if v[i-1]<v[i]>v[i+1]]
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
M|outer quartiles|Print the scores at zero-based sorted positions floor((n-1)/4) and floor(3(n-1)/4) as a list.|[sorted(v)[(len(v)-1)//4],sorted(v)[3*(len(v)-1)//4]]
M|unmatched pairs|Print the count of unordered pairs of positions holding distinct scores.|sum(a!=b for a,b in combinations(v,2))
M|recent window|Print a running mean using at most the most recent three scores including the current one. Round each result to three places.|[round(sum(v[max(0,i-2):i+1])/min(i+1,3),3) for i in range(len(v))]
H|future improvement|For each score print how many steps until the next strictly higher score, or zero if none exists.|[next((j-i for j in range(i+1,len(v)) if v[j]>s),0) for i,s in enumerate(v)]
H|maximum drawdown|Print the greatest loss from an earlier score to a later score. Allow zero if no decline occurs.|max([0]+[a-b for a,b in combinations(v,2)])
H|investment timing|Print the best later minus earlier score and both zero-based indices as [gain, start, end]. Require distinct positions. Prefer earlier starts then earlier ends. Print [] for one entry.|list(min(([v[j]-v[i],i,j] for i,j in combinations(range(len(v)),2)),key=lambda p:(-p[0],p[1],p[2]),default=[]))
H|reversal count|Print how many earlier-later pairs are in strictly descending order.|sum(a>b for a,b in combinations(v,2))
H|rising stretches|Print the length of the longest strictly increasing consecutive segment.|max(j-i for i in range(len(v)) for j in range(i+1,len(v)+1) if all(v[k]<v[k+1] for k in range(i,j-1)))
H|least volatile triple|Print the first zero-based starting index of a three-score window with the smallest range. Print None when absent.|min(range(len(v)-2),key=lambda i:max(v[i:i+3])-min(v[i:i+3]),default=None)
H|first recurrence|For each index find the number of steps since the same score last occurred, or zero if new.|[next((i-j for j in range(i-1,-1,-1) if v[j]==s),0) for i,s in enumerate(v)]
H|best interval|Print [sum, start, stop] for a maximum-sum nonempty contiguous slice. Prefer shortest length, then earliest start. Stop is exclusive.|min(([sum(v[i:j]),i,j] for i in range(len(v)) for j in range(i+1,len(v)+1)),key=lambda p:(-p[0],p[2]-p[1],p[1]))
H|majority vote|Print the score occupying strictly over half the entries, or None if absent.|next((s for s in v if 2*v.count(s)>len(v)),None)
H|running medians|Print the lower median of each growing prefix, including the first score.|[sorted(v[:i])[(i-1)//2] for i in range(1,len(v)+1)]
H|dispersion|Print the population variance rounded to three decimal places. Divide the sum of squared deviations by the full count.|round(sum((x-sum(v)/len(v))**2 for x in v)/len(v),3)
H|robust distances|Use the lower median as center. Print absolute distances from that center for every score in order.|[abs(x-sorted(v)[(len(v)-1)//2]) for x in v]
H|nearest neighbors|For each score find the zero-based index of the closest other score by absolute difference. Prefer the lower index. Use None with no neighbor.|[min((j for j in range(len(v)) if j!=i),key=lambda j:abs(v[j]-x),default=None) for i,x in enumerate(v)]
H|minimum rotation|Print the lexicographically smallest circular rotation. Compare entries from left to right.|min(v[i:]+v[:i] for i in range(len(v)))
H|distinct windows|Print the number of distinct scores in each sliding window of four consecutive entries.|[len(set(v[i:i+4])) for i in range(len(v)-3)]
H|circular jumps|Print every absolute adjacent change including the jump from the last score to the first.|[abs(x-v[(i+1)%len(v)]) for i,x in enumerate(v)]
H|complement audit|Print the count of unordered pairs at distinct positions whose total equals the sum of the smallest and largest scores.|sum(x+y==min(v)+max(v) for x,y in combinations(v,2))
H|suffix leaders|Print zero-based indices whose scores are strictly larger than all later values. Always include the last position.|[i for i,x in enumerate(v) if i==len(v)-1 or x>max(v[i+1:])]
H|contiguous diversity|Print the length of the longest consecutive slice containing no repeated score.|max(j-i for i in range(len(v)) for j in range(i+1,len(v)+1) if len(set(v[i:j]))==j-i)
H|pair extremes|Print the smallest and largest products of values taken at two different positions as a list. Print [] for a single entry.|[f(a*b for a,b in combinations(v,2)) for f in (min,max)] if len(v)>1 else []
H|rank changes|Print the rank of each score among its prefix, counting one plus the number of strictly greater earlier scores.|[1+sum(z>x for z in v[:i]) for i,x in enumerate(v)]
H|distance matrix|Print a square table of absolute pairwise differences, keeping input order on both axes.|[[abs(a-b) for b in v] for a in v]
H|closest pair|Print [difference, first index, second index] for the smallest absolute gap between distinct positions. Use zero-based indices with first < second. Break ties by the smallest first index, then the smallest second index. Print [] if absent.|min(([abs(v[i]-v[j]),i,j] for i,j in combinations(range(len(v)),2)),default=[])
H|stable deciles|For each score compute 10 times its distance above the minimum, floor-divided by the range. Print a list of zeros for a constant sequence.|[(x-min(v))*10//(max(v)-min(v)) if max(v)!=min(v) else 0 for x in v]
H|strict triplets|Print the count of increasing triples of positions whose scores are also strictly increasing.|sum(a<b<c for a,b,c in combinations(v,3))
H|pairwise wins|For each position print how many later scores are strictly smaller.|[sum(y<x for y in v[i+1:]) for i,x in enumerate(v)]
H|distance from trend|For each complete adjacent triple print the second difference, last minus twice the middle plus first.|[a-2*b+c for a,b,c in zip(v,v[1:],v[2:])]
H|suffix sums|Print the sum from each position through the end, keeping positions in forward order.|list(accumulate(v[::-1]))[::-1]
H|two-sided prominence|For each interior score subtract the larger of its two neighbors. Print those signed differences in order.|[b-max(a,c) for a,b,c in zip(v,v[1:],v[2:])]
H|running ranges|For each growing prefix print its maximum minus its minimum.|[max(v[:i])-min(v[:i]) for i in range(1,len(v)+1)]"""
GUIDANCE = {
    "total": "Accumulate each score once. Repeated values still contribute.",
    "peak": "Initialize the maximum from the first score so an all-negative sequence works.",
    "range": "The range measures spread, so the order of the extremes does not matter.",
    "lowest point": "Scan from the left and keep the original position when values tie.",
    "record position": "A left-to-right scan can replace the saved position on equality as well as improvement.",
    "distinct levels": "A set tracks which values have already appeared.",
    "checkpoints": "The middle position of an even-length list is the right of the two central positions.",
    "rotated log": "Take the final entry separately and append the prefix that precedes it.",
    "leaderboard": "Repeated values can occupy several places on this leaderboard.",
    "first appearances": "Keep a seen set and append a value only the first time you encounter it.",
    "lower bound": "Start with the first value and update only when a smaller one appears.",
    "odd positions": "Index one is the second item. A one-item input contributes nothing.",
    "replay": "Work from the final index toward the first, keeping every occurrence.",
    "net change": "A fall gives a negative change. One entry always gives zero.",
    "even split": "Maintain separate totals for the two index parities. The first entry has index zero.",
    "average": "Add first and round only once, after dividing by the count.",
    "low to high": "Remove duplicates before sorting the remaining values.",
    "middle level": "With an even count, take the left member of the central pair after sorting.",
    "deviations": "Keep the first score fixed as the baseline even as you advance.",
    "doubles": "Count occurrences before selecting repeated values. A triple still contributes only once.",
    "envelope": "Track two extremes and a running total in a single scan.",
    "second best": "Two copies of the maximum do not supply a runner-up.",
    "peak count": "Find the maximum once, then count all its occurrences.",
    "alternating balance": "Start by adding the first score, subtract the next and alternate.",
    "floor distances": "Subtract the same minimum from each score. At least one result must be zero.",
    "energy": "Square each entry separately before adding. Negative entries contribute positive squares.",
    "best pair": "Two equal maxima at different positions may both contribute.",
    "active rows": "Keep the original indices of negative scores as well as positive ones.",
    "integer audit": "Every entry belongs to exactly one of the three groups. Their counts must sum to the input length.",
    "folded edges": "For one entry both ends refer to it and their distance is zero.",
    "rolling totals": "Move the window forward one step at a time. A sequence of length n has at most n − 2 complete triples.",
    "cumulative load": "Append the updated total after each addition, including the first one.",
    "ordered positions": "Sort the original indices using their scores as keys. Stable ordering keeps ties in input order.",
    "baseline crossings": "Compare the preceding and current scores with the same fixed baseline. Count only upward crossings.",
    "new highs": "Maintain the best value seen so far. A tie is never a new record.",
    "step sizes": "Subtract in chronological order. The result has one fewer entry than the input.",
    "roughness": "Take the absolute value of each change before summing so rises and falls cannot cancel.",
    "ranking ties": "In a descending sorted copy the first occurrence of each score gives its rank after adding one.",
    "frequency table": "Use a descending frequency key and an ascending score key for ties.",
    "pivot gap": "For a prefix total p and grand total t the gap is the absolute value of 2p − t. Exclude both empty sides.",
    "above average": "Compare each score times the count with the total to avoid floating-point rounding.",
    "dense rank": "Assign consecutive ranks to sorted unique scores, then map them back to their original positions.",
    "mode": "Order candidates by frequency first and break ties using the smaller value.",
    "pair differences": "Pair each index only with indices to its right, including equal values.",
    "local highs": "An interior value must beat both neighbors strictly. Flat peaks do not qualify.",
    "weighted average": "The denominator is the sum of the position weights. The final entry has the highest weight.",
    "unique readings": "Build counts first and filter the original sequence rather than the set of keys.",
    "regret": "Maintain a running maximum. A new record has zero regret.",
    "running floors": "Append the smallest value seen after processing each new score.",
    "window leaders": "Adjacent pairs overlap. With fewer than two values there is no complete pair.",
    "smooth trace": "Sort only the current three entries and take the central value.",
    "mirrored sums": "Move two pointers inward. When they meet, use the middle score once.",
    "compression": "Compare each entry to the most recent run, not to all earlier occurrences.",
    "trimmed center": "Discard at most one occurrence of each extreme. For a constant triple one value remains.",
    "closest to mean": "Compare absolute distances after multiplying through by the count. Keep the earlier candidate on equality.",
    "time blocks": "Advance by three after every block. Include any leftover one or two entries.",
    "peak alignment": "Locate the earliest maximum and join the suffix starting there to the preceding prefix.",
    "outer quartiles": "Compute both zero-based positions from n − 1. These are order statistics without interpolation.",
    "unmatched pairs": "Start with all index pairs and subtract the pairs drawn from each equal-value group.",
    "recent window": "At each position average that score and up to two previous scores. The first two windows are shorter.",
    "future improvement": "Look right and stop at the first strictly larger value. Measure the distance between positions.",
    "maximum drawdown": "Track the highest earlier value and measure the fall to each later score. Start the worst fall at zero.",
    "investment timing": "Consider only starts before the sale. Even a strictly falling sequence requires one trade when possible.",
    "reversal count": "Count smaller values to the right of each position. Ties never count.",
    "rising stretches": "Extend the current run only when the next value is strictly larger. A break starts a run of length one.",
    "least volatile triple": "Evaluate each complete triple by its maximum minus its minimum. Keep the first minimum.",
    "first recurrence": "Remember the most recent index for each score. Update it after measuring the gap.",
    "best interval": "Compare candidate slices by total, then shorter length, then earlier start. All-negative input still requires a nonempty slice.",
    "majority vote": "Check that twice a candidate’s count exceeds the number of scores. Exactly half is insufficient.",
    "running medians": "Insert one score at a time into a sorted prefix and read its lower middle value.",
    "dispersion": "Calculate the full mean first. Divide the squared deviations by n and round only the final result.",
    "robust distances": "Sort a copy to find the lower median and measure distances in the original order.",
    "nearest neighbors": "Exclude only the current position. A second occurrence of the same value is a neighbor at distance zero.",
    "minimum rotation": "Try each starting index once, wrapping at the end. Equal first entries may need later entries to break the tie.",
    "distinct windows": "Slide a four-entry window by one position and count its unique values each time.",
    "circular jumps": "Include the closing step back to the start. A single value therefore contributes one zero.",
    "complement audit": "Fix the target once. For each value count earlier occurrences of the complement before recording this value.",
    "suffix leaders": "Work backward while maintaining the maximum on the right, then restore forward index order.",
    "contiguous diversity": "Maintain a window without duplicates and move its left edge past a repeated value.",
    "pair extremes": "A pair of negative values can produce the largest product. Test every pair of distinct positions.",
    "rank changes": "Rank the newest entry against earlier entries only. Equal earlier scores never outrank it.",
    "distance matrix": "Use the original list on both axes. The diagonal must be zero and the table must be symmetric.",
    "closest pair": "Compare candidates as triples ordered by absolute gap, left index and right index.",
    "stable deciles": "Shift by the minimum before scaling. Handle a zero range before dividing.",
    "strict triplets": "Fix a middle position and multiply the count of smaller values on its left by larger values on its right.",
    "pairwise wins": "For each index inspect only its suffix. The final position always has zero wins.",
    "distance from trend": "Compute consecutive changes, then compute changes of those changes.",
    "suffix sums": "Work backward accumulating totals and reverse your collected results once.",
    "two-sided prominence": "Subtract the larger adjacent value even when the result is negative. Ignore endpoints.",
    "running ranges": "Update the smallest and largest values on each step. The resulting ranges can never decrease."
}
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
    # Lock each published ID to its reviewed exercise even when tests change.
    mapping=[line.split('|') for line in Path(__file__).with_name('exercise-map.txt').read_text('utf8').splitlines()]
    assert len(mapping)==4140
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
        # Explicit boundary, tie and parsing cases complement the deterministic mixtures.
        raw_edges=[[(1,1)],[(30,30),(1,30),(30,1)],[(10,10),(10,10),(10,10),(10,10)],
                   [(9,9),(10,10),(19,19),(20,20),(30,30)],[(30,1),(30,1),(2,29),(1,30),(2,29),(30,1)]]
        edges=[ [eval(source,globals(),dict(a=a,b=b)) for a,b in group] for group in raw_edges]
        edges+={
            3:[[['',''],['  ','!'],['ß C','SS'],['π_3','0']]],
            4:[[[[1,1,1],[1,1]],[[3],[3,3,3]]]],
            7:[[[[1,1,1],1],[[11],30],[[3,2,3],3]]],
            8:[[['a',''],['a/b.txt.gz','名'],['b.py','a\\nb']]],
            9:[[[12,2],[8,3],[12,3],[12,2],[11,2]]],
            10:[[['https://a.example/a%20b?x=&x=A+B#z',429],['https://b.example/',500]]],
            11:[[['0',1],['  +7 ',7],['bad',2],[None,2],['-3',5]]],
            12:[[['python','0.0.0'],['run "café" --key=a=b','1.2.3']]],
            14:[[[2,1,2],[1],[4,4,4],[1,2,3,4]]],
            15:[[[1],[1,1,1],[1,2,3,10],[1,11]]],
            18:[['a b a c a d','x y x z x w','a a a','z'],['Go','GO go Go!','Élan  café','hi hi hi hi']],
            19:[[['x','y'],['a b a','a b a b a'],['a','a']]],
            20:[[[['search'],3],[['search'],4],[['search','read'],4]],[[['write'],1],[['read','rank','search'],3],[['search','read','read'],5]]],
            21:[[['2024-02-28',1],['2024-02-29',1],['2023-12-31',1],['2024-12-30',2]]]
        }.get(topic,[])
        samples=edges+ [case for case in samples if case not in edges][:50-len(edges)]
        assert len(set(map(dump,samples)))==50,topic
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
        required=200-CORE[topic-1]
        metric_index={item[0]:i for i,item in enumerate(metrics)}
        goal_index={item[1]:i for i,item in enumerate(goals)}
        for qid,t,identity in mapping:
            if int(t)!=topic: continue
            assert int(qid)==4501+len(index)+len(pool)
            label,report=identity.split(' — ')
            m,g=metric_index[label],goal_index[report]
            rank,name,request,result=goals[g]
            title,rule,code,vectors=metrics[m]
            full=title+' — '+name
            assert full not in names,full
            fn=compile(prefix('answer = '+result),'report','exec')
            expected=[]
            for v in vectors:
                scope={'v':v}
                exec(fn,scope)
                expected.append(scope['answer'])
            signature=hashlib.sha256(dump(expected).encode()).hexdigest()
            assert len(set(map(dump,expected)))>=4 and signature not in fingerprints,full
            bounds={
                1:'Both fields range from 1 to 30 inclusive.',2:'Both fields range from 1 to 30 inclusive.',
                4:'Each basket has 1 to 8 entries.',5:'Both fields range from 1 to 30 inclusive.',
                6:'Both fields range from 1 to 30 inclusive.',7:'The limit is a positive integer.',
                9:'Revenue means units multiplied by price.',12:'The executable is always present. Each version number is between 0 and 99.',
                13:'Durations are positive. Finish equals start plus duration. Waiting time equals start minus arrival.',
                14:'Each sequence has 1 to 8 entries.',15:'Each sample has 1 to 8 entries.',
                19:'Each text contains at most ten tokens.',20:'The budget is a positive integer.',
                21:'The end date is the start date plus the duration.'
            }.get(topic,'')
            shape=next((x for x in expected if x is not None),None)
            fmt='Use a single Python list. Keep input order unless specified otherwise.' if isinstance(shape,list) else ''
            if isinstance(shape,list) and [] in expected and '[]' not in request:fmt+=' Use [] if there are no results.'
            if name in {'frequency table','compression','distance matrix'}:fmt='Use a Python list of lists.'
            if name in {'checkpoints','even split','integer audit','folded edges','envelope','outer quartiles','best interval','closest pair','investment timing','pair extremes'}:fmt=''
            if 'print' not in request.lower():fmt='Print one list in input order.'
            if any(isinstance(x,float) for x in expected) or name=='recent window':fmt=(fmt+' Use Python round(value, 3).').strip()
            intro=' '.join(filter(None,['You are given a list named rows with 1 to 9 entries.',context,bounds]))
            scoring='Compute one integer score per row in input order. For each row, find '+rule+'.'
            output=' '.join(filter(None,[request,fmt.strip()]))
            task='\n'.join([intro,scoring,output])
            solution=prefix(code+'\nreturn '+result)
            assert solution not in bodies and task not in prompts,full
            names.add(full);bodies.add(solution);prompts.add(task);fingerprints.add(signature)
            # Pick a useful nonempty example, not an empty slice.
            def example_quality(i):
                values=vectors[i]
                count=len(values)
                result=expected[i]
                useful=result not in (None,[],0) and (not isinstance(result,list) or any(result))
                return (useful,3<=count<=5,len(set(values))>=3,i>=len(edges),-abs(count-4),-len(repr(samples[i])))
            ex=max(range(50),key=example_quality)
            hint=GUIDANCE[name]
            trace='Start with '+repr(samples[ex][0])+'. Its score is '+str(vectors[ex][0])+'. The scores in input order are '+repr(vectors[ex])+'.'
            level={'E':'Easy','M':'Medium','H':'Hard'}[rank]
            if name in {'majority vote','robust distances','circular jumps','distance matrix','suffix sums','running ranges','distance from trend','two-sided prominence','distinct windows','rank changes','pairwise wins','reversal count'}:
                level='Medium'
            if title in {'Robbery route','Increasing chain','Circular minimum','Huffman merge','Subset balance','Water storage','Staircase fee','Modular paths','Largest rectangle','Quote alignment','Memoized steps'}:
                level='Hard' if rank!='E' else 'Medium'
            elif topic in (9,13) and m in ({1,2,5,6,7,8,9,10,12,13} if topic==9 else {5,7,9,12,13}):
                if level=='Easy':level='Medium'
            pool.append(dict(title=full,task=task,lesson=hint,trace=trace,solution=solution,difficulty=level,example=ex,outputs=expected))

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
