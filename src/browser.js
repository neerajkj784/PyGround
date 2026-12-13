(() => {
const skillHints = {
    "Floor and remainder": "Check that divisor times quotient plus remainder reconstructs the original value, even for negative inputs.",
    "Integer bit count": "Look at the base-two representation. Count the positions holding one and ignore the prefix.",
    "Exact fraction": "Divide both parts by their greatest common divisor and put the sign on the numerator.",
    "Money in cents": "Read the price directly as decimal text. Apply the required rounding rule after converting units.",
    "Clock arithmetic": "Subtracting an hour from midnight should wrap into yesterday. Use a full-day cycle.",
    "Read a radix": "Each digit contributes its value times a power of the input base. Check whether all digits are valid for that base.",
    "Type inspector": "Check booleans before integers if you use isinstance. A Boolean is also an integer subclass.",
    "Distance on a grid": "Measure the horizontal and vertical distances separately and add their magnitudes. Diagonal shortcuts do not count.",
    "Common divisor": "Replacing the larger number by its remainder preserves the common divisors. Stop before dividing by zero.",
    "Compound balance": "The next period starts with the previous closing balance. Round at the point specified in the task.",
    "Café till": "Compare cash against the whole basket before reporting change. Exact payment is a successful sale.",
    "Longest positive streak": "Track both the current run and the longest run seen so far. A zero breaks a strictly positive run.",
    "FizzBuzz labels": "Test divisibility by both factors before either single-factor rule can claim the number.",
    "First over budget": "Check the updated running total against the budget on every step. Equality still fits.",
    "Leap year": "Separate multiples of 400 from other century years before applying the four-year rule.",
    "Multiplication grid": "Build a fresh row for each multiplier. Sharing one mutable row can make every row identical.",
    "Digit sum": "Take one decimal digit at a time. The sign contributes no value.",
    "First divisor": "Check candidates in ascending order and stop on the first zero remainder. Remember the specified fallback.",
    "Stop at sentinel": "Check for the marker before processing the current entry. Later values must not influence the result.",
    "Clamp a value": "Imagine three regions separated by the lower and upper bounds. Values inside the interval should remain unchanged.",
    "Whitespace normalizer": "Split on runs of whitespace, then rebuild the text using one separator between adjacent words.",
    "Initials": "Find the first character of each nonempty word before combining and capitalizing the initials.",
    "Find overlapping matches": "After a match, advance one position from its start. Skipping the entire match loses overlaps.",
    "Accent folding": "Decompose accented characters into base letters and combining marks before filtering the marks.",
    "Extract signed integers": "Keep an optional sign adjacent to its digits. A standalone minus sign does not form an integer.",
    "Run-length encoding": "Close the current run when the character changes and flush the last run after the loop.",
    "Balanced quotation count": "A quotation mark changes whether you are inside a quote. Check what the task says about escapes.",
    "Format an identifier": "Separate the prefix from the numeric portion. Apply zero padding only to the part with a prescribed width.",
    "Anagram signature": "Normalize the text before counting characters. Repeated letters must retain their multiplicity.",
    "Log analyzer": "Partition at the first separator and clean the level before counting. Reject records with no usable level.",
    "Rotate a list": "Handle empty input before reducing the shift by the length. Split at the wrap point.",
    "Flatten one level": "Visit each row once and extend your result with its immediate members. Preserve any deeper nesting.",
    "Transpose rows": "The output row index is the original column index. Verify how uneven rows should be handled.",
    "Merge settings": "Apply sources in order of increasing priority. Later entries should override only matching keys.",
    "Invert groups": "One value may belong to several original keys. Build a collection for each new key instead of overwriting it.",
    "Symmetric difference": "Keep items belonging to exactly one side. Shared entries must disappear.",
    "Sparse coordinates": "Carry both the row index and column index as you traverse the grid. Skip cells representing zero.",
    "Zip with padding": "Keep reading until the longest sequence ends. A plain zip stops at the shortest.",
    "Multiset subtraction": "Subtract counts per key and keep only positive remaining quantities. A set would lose repeat counts.",
    "Nested dictionary lookup": "Check each level before following the next key. A missing key and an existing false value are different cases.",
    "Capture a multiplier": "A closure keeps a reference to its enclosing variable. Bind each factor separately when building functions in a loop.",
    "Keyword-only options": "Parameters after a bare star must be supplied by name. Compare a missing option with an explicit false value.",
    "Variadic product": "Start the product at one so an empty argument tuple has the multiplicative identity.",
    "Bind a base": "Freeze the base argument once while leaving the varying argument open for subsequent calls.",
    "Compose transforms": "The output of one function becomes the next input. Use a pair of operations whose order changes the answer to test it.",
    "Predicate partition": "Choose one of two output lists for each value. Retain order within both groups.",
    "Recursive binary digits": "Divide by two until the quotient reaches a base case. Append the current remainder after the recursive result.",
    "Count tree leaves": "Distinguish a leaf from a branch before descending. A branch contributes the sum of its child counts.",
    "Memoized Fibonacci": "Cache completed subproblems. Keep both base values available to avoid recursing below zero.",
    "Decorator call counter": "Store the count outside the wrapper call so it survives between calls. Forward the original return value.",
    "Tree traversal": "Decide when to visit a parent relative to its children. A queue and a stack produce different orders.",
    "Route planner": "Explore neighbors in increasing hop count and mark stops as soon as they enter the queue.",
    "Dataclass inventory": "Give each record its own fields. Compute derived totals from the instance rather than a shared class value.",
    "Temperature property": "Store a single temperature internally and convert at the property boundary to avoid inconsistent units.",
    "Collection length": "The length protocol expects a nonnegative integer. Delegate to the underlying collection.",
    "Vector addition": "Pair coordinates at the same position. Adding two Python lists directly concatenates them.",
    "Value equality": "Compare the fields that define the value. Two separate objects can represent equal data.",
    "Instance counter": "Decide which count belongs to the class and which values belong to individual instances.",
    "Cyclic playlist": "Wrap the index when it reaches the track count. Check for an empty playlist before using a remainder.",
    "String representation": "Match the exact requested field order and punctuation. Test with a string containing spaces.",
    "Identity and aliases": "Trace which names point to the same object. Mutating a shared list differs from binding a name to a new list.",
    "Hashable coordinates": "Use immutable components and ensure equal coordinates yield equal hashes.",
    "Container membership": "Define which part of each entry is searchable. Membership in a dictionary tests keys by default.",
    "Static validation": "A static method receives no implicit instance. Express the rule using only its explicit arguments.",
    "Callable instance": "Put the behavior of a function call in __call__ and keep configuration on the instance.",
    "Named fields": "Use field names to distinguish values with the same type. Preserve the declared order when converting back to a sequence.",
    "Composition": "Pass the helper into the containing object and delegate the relevant operation to it.",
    "Wallet balance": "Apply transactions in order. Evaluate each withdrawal against the balance available at that moment.",
    "Shape dispatch": "Give each shape a common operation. Let the shape determine the correct formula.",
    "Alternative constructor": "Parse the external representation first, then call cls with the normalized fields.",
    "Iterator protocol": "Return an iterator from iter and signal exhaustion with StopIteration. Check repeated calls after exhaustion.",
    "Take a prefix": "Stop after consuming the requested count. Avoid materializing the entire source before slicing.",
    "Yield nested rows": "Forward the entries of each row in turn. Empty rows should contribute nothing.",
    "Adjacent pairs": "Retain the previous value as you advance. A sequence of length n has at most n minus one neighboring pairs.",
    "Cycle through labels": "Limit the output of a repeating iterator. Check the empty-label case before expecting a first element.",
    "Cartesian product": "For each choice on the left, visit all choices on the right. The output size is the product of the lengths.",
    "Choose pairs": "Generate positions with the second index greater than the first so reversed pairs are excluded.",
    "Skip leading negatives": "After the first nonnegative value, stop filtering. Later negatives belong to the retained suffix.",
    "Filter by mask": "Match each value to the selector in the same position. Decide what happens if one input ends early.",
    "Running maxima": "Initialize from the first observed value rather than zero so negative-only data works.",
    "Safe next": "Use a fallback when advancing an exhausted iterator. A valid false value should survive.",
    "Read text lines": "Check whether line endings belong in the output. Preserve blank lines when required.",
    "Path components": "Use path semantics for the requested platform. A leading root separator is significant.",
    "Swap a suffix": "Replace only the final extension. Preserve dots belonging to the earlier filename.",
    "UTF-8 byte length": "Encode the text before measuring it. A single visible character can occupy multiple bytes.",
    "Hex round trip": "Separate decoding hexadecimal pairs into bytes from interpreting those bytes as text.",
    "Delimited column": "Read a row as fields before selecting the requested column. Consider quoted delimiters.",
    "JSON lines": "Parse one complete record per line and handle blank lines as specified.",
    "File discovery": "Apply the pattern to the correct part of each path. Sort matches when output order must be stable.",
    "Configuration value": "Distinguish a missing setting from an explicitly configured empty string.",
    "Temporary file round trip": "Flush or close the writer before reading. Reset the file position when reusing a handle.",
    "Environment fallback": "Use a default only for missing environment keys unless the task also excludes empty values.",
    "Filter customers": "Translate each condition into a row predicate. Keep the output columns in the requested order.",
    "Distinct cities": "Apply uniqueness to the city column alone. Including a customer ID would keep repeated cities.",
    "SQL total": "SUM ignores nulls and can yield null on an empty group. Choose a fallback explicitly.",
    "Group by category": "Use one group per category and aggregate only the values belonging to that group.",
    "Having duplicates": "Filter after grouping using the group count. A row filter cannot observe the group size.",
    "Join stock to sales": "Match on the product key and check whether products without sales belong in the output.",
    "Top sellers": "Aggregate per seller before ranking and apply the tie rule before limiting the rows.",
    "Count missing values": "Compare the total row count with the number of non-null entries in the target column.",
    "Sort ascending": "Include a secondary ordering key when equal primary values have a specified order.",
    "Distinct values": "Remove duplicates before ordering. A set alone gives no sorted-order guarantee.",
    "Odd values": "Test for a nonzero remainder so negative odd values also qualify.",
    "Above average": "Find the overall average before filtering. Recomputing on the retained rows changes the threshold.",
    "Previous value": "Order the rows before applying a one-step lag. The first row has no predecessor.",
    "Next value": "Use a one-step look ahead in the requested order. Handle the last row separately.",
    "Running peak": "Keep the maximum of the prefix ending at each row. Later observations must not change earlier peaks.",
    "Frequency per row": "Compute a count for each value and map it back to every original row without collapsing duplicates.",
    "Rank ties": "Check whether the next rank skips tied positions. Dense ranking and ordinary ranking differ after a tie.",
    "Running SQL balance": "Use a cumulative frame ending at the current row. Equal timestamps may require a tie-breaking key.",
    "Parse query parameters": "Separate the query from the path before decoding it. Repeated keys can have more than one value.",
    "Resolve a relative link": "Check whether the base ends in a slash. That determines whether the last component acts as a directory.",
    "HTTP status family": "Use the hundreds digit to identify the response family. Check boundaries such as 299 and 300.",
    "Read a header": "Compare header names without regard to letter case. Preserve the value itself.",
    "Retry delays": "Decide whether the first retry uses exponent zero or one. Apply any maximum delay after computing the increase.",
    "Paginate a response": "Follow the next-page marker until it ends. Keep items in the order received across pages.",
    "Escape a path segment": "A slash inside a single segment must be encoded so it cannot create an extra path component.",
    "Idempotent event imports": "Remember processed event IDs. Replaying an imported event should leave the result unchanged.",
    "Schedule due jobs": "Compare each scheduled time with the current time, including jobs due exactly now when specified.",
    "Extract link targets": "Read the href attribute from links. Visible link text can differ from the destination.",
    "Classify parse errors": "Wrap only the integer conversion in a try block. Turn a ValueError into the requested two-element report.",
    "Guard division": "Check the denominator before dividing. A zero numerator alone is valid.",
    "Validate required fields": "Compare the required keys with those present. Check missing values separately if the contract requires it.",
    "First failing check": "Stop as soon as a check fails and report its original position or label.",
    "Numeric tolerance": "Compare the absolute difference against the allowed error. Include a near-zero example.",
    "Table-driven cases": "Represent inputs and expected values together so a failed row remains identifiable.",
    "Mock interaction trace": "Record calls in arrival order, including repeated calls. A final count alone cannot verify ordering.",
    "Check sorted invariant": "Check consecutive entries for the first inversion. Empty and singleton sequences have no inversion.",
    "Boundary classes": "Write down the two endpoints and the closest valid and invalid values around each one.",
    "Context cleanup": "Put cleanup on a path that runs even when the body raises an exception. Track entry and exit separately.",
    "Parse command options": "Separate flags from options that consume the next argument. Apply defaults only to omitted options.",
    "Split shell words": "Quoted text may contain spaces within one argument. Use a parser that understands quoting.",
    "Public module names": "Check the explicit export rule before filtering names by their leading underscore.",
    "Version comparison": "Compare numeric components in order. Lexicographic comparison incorrectly puts version 10 before version 2.",
    "Resolve a relative import": "Count the leading dots and start from the containing package. One dot stays in the current package.",
    "Dispatch subcommands": "Use the first argument to choose a handler and pass only the remaining arguments to it.",
    "Import paths": "Keep search order intact because earlier entries can shadow later modules.",
    "Package dependency order": "Start with packages that have no unresolved dependencies. A cycle leaves unfinished work with no ready package.",
    "Priority queue": "Pair each priority with an arrival counter to make ties stable.",
    "Timeout classification": "Compare elapsed duration with the allowed time. Check the exact deadline separately.",
    "Cooperative cancellation": "Check for cancellation at the specified points. Work completed before cancellation still counts.",
    "Gather completion order": "Track original task positions and finish times separately. Return the ordering requested by the caller.",
    "FIFO waiting times": "A task starts when both the worker and the task are available. Subtract arrival time to get waiting time.",
    "Barrier rounds": "A round can advance only when every required participant has arrived.",
    "Peak simultaneous jobs": "Sweep start and finish events in time order. Resolve simultaneous arrivals and departures using the interval rule.",
    "Deadline misses": "Compute completion time before comparing with each deadline. Starting on time may still finish late.",
    "Lock ownership": "Remember the current owner. An unsuccessful acquisition must leave ownership unchanged.",
    "Backpressure drops": "Track the queue length just before each arrival. Accepted work and discarded work need separate counts.",
    "Time slice count": "A final partial slice still costs one turn. Use ceiling division for each duration.",
    "Fair packet merge": "Visit each nonempty input once per round while retaining order inside each input.",
    "Worker utilization": "Divide busy worker-time by total available worker-time. Check the zero-duration convention.",
    "Batch fan-in": "Combine completed batches in the requested order. Empty batches contribute no items.",
    "Round-robin workers": "Reduce the task index modulo the number of workers. Check whether identifiers start at one or zero.",
    "Worker slot allocation": "Assign work to the next available slot. Resolve ties consistently using the worker identifier.",
    "Bounded queue": "Respect capacity on insertion and handle removals from an empty queue without shifting later operations.",
    "Semaphore trace": "Each successful acquire consumes a permit. A blocked request should never create a negative permit count.",
    "Critical path duration": "A task waits for its slowest prerequisite. Add its own duration to that latest finish time.",
    "Grid path count": "Each reachable cell collects counts from allowed predecessor cells. Initialize the starting cell once.",
    "Heap leaderboard": "Track distinct values only. With a heap of the best k unique candidates, its smallest member sets the cutoff for the next candidate.",
    "Merge intervals": "Sort by starting point and compare each interval with the most recent merged end. Nested intervals must not shrink it.",
    "Minimum coins": "Build the best count for each smaller amount first. Distinguish an unreachable amount from an amount requiring zero coins.",
    "Balanced delimiters": "Keep opening symbols on a stack. Each closing symbol must match the most recent unmatched opening.",
    "Largest contiguous sum": "At each position choose between extending the previous run and starting again. Include an all-negative example.",
    "Weighted shortest route": "Track tentative distances and process the smallest available cost first for nonnegative edges. Ignore outdated queue entries.",
    "Longest increasing subsequence": "A subsequence may skip elements. For strict growth, equal values must not increase its length.",
    "Edit distance": "Compare prefixes of both strings. The empty-prefix row and column count insertions and deletions.",
    "Weighted mean": "Divide the sum of weighted observations by the sum of their weights. Equal weights must reproduce the ordinary mean.",
    "Sample deviation": "Center the observations first and divide the squared deviations by n minus one before taking the square root.",
    "Quantile interpolation": "Find the fractional position in sorted order. Blend adjacent values using the fractional part.",
    "Impute the median": "Compute the median using observed entries only. Replace missing entries without changing their original positions.",
    "Z scores": "Subtract the mean before dividing by the specified standard deviation. Treat a constant series separately.",
    "Normalize a contingency table": "Determine whether the denominator is a row total, column total or full total. Verify the corresponding sums.",
    "Forward-fill gaps": "Carry the last available observation forward and give leading gaps special treatment.",
    "Pivot counts": "Identify the row and column categories first. Pairs that never occur may still need a zero cell.",
    "Sensor report": "Filter missing readings once. Reuse the same valid measurements for count, mean and peak.",
    "Population covariance": "Center each variable independently and average the paired products using the population size.",
    "Interquartile outliers": "Compute both quartiles using the specified interpolation. Extend the fences by a multiple of their difference.",
    "One-hot encoding": "Fix the category order before creating rows. Each known label activates exactly one column.",
    "Mean squared error": "Square each paired residual before averaging. Large errors should cost more than equally many small errors.",
    "F1 score": "Use the harmonic mean of precision and recall. Handle the case when both metrics are zero.",
    "Logistic probability": "Choose a numerically stable exponential for each sign of the score. Zero should map to one half.",
    "Cross-validation fold": "Verify that the selected validation rows do not also enter training. Check leftover rows when sizes differ.",
    "K-neighbor vote": "Choose the nearest k examples before counting labels. Distance ties and voting ties are separate decisions.",
    "Regression residuals": "Check the subtraction direction. A signed residual should distinguish underprediction from overprediction.",
    "Forecast evaluation": "Fit using only the training observations. The test values should affect error but never the forecast.",
    "Gini impurity": "Square each class proportion and subtract their sum from one. A pure group has zero impurity.",
    "Early stopping": "Reset the patience counter only when the chosen metric improves according to its direction.",
    "Leaky activation": "Keep positive inputs unchanged and multiply negative inputs by the leak coefficient. Test a negative number.",
    "Dense layer": "Match each neuron with its own weight row and bias. Check how many output coordinates are expected.",
    "Mean pooling": "Average matching positions across vectors. Keep the feature dimension intact.",
    "Max pooling": "Select the maximum independently within each pool. Avoid a zero initializer for negative-only pools.",
    "Cross entropy loss": "Select the probability assigned to the true class before applying the negative logarithm.",
    "Clip gradient norm": "Compute a single scale factor for the whole vector. Clipping each component separately changes direction.",
    "Discount future rewards": "Work backward from the final reward, discounting the remaining return once at each step.",
    "Momentum update": "Update the velocity using the previous velocity and current gradient. Follow the specified sign convention when moving parameters.",
    "Reward learner": "Combine the immediate reward with the best discounted next estimate. Terminal states have no future contribution.",
    "Terminal minimax": "Label the root as a maximizing turn and alternate turns down the tree. Evaluate child utilities before deciding the parent value.",
    "Character n-grams": "Advance one character per window and stop when a full window no longer fits.",
    "Pad a batch": "Find the target width before building each padded row. Avoid changing the input lists in place.",
    "Padding mask": "Mark original and padded positions using the requested convention. Check a row that needs no padding.",
    "Causal mask": "A position can see itself and earlier positions. Compare the row and column indices to locate future tokens.",
    "Teacher-forcing pairs": "Shift the target sequence by one position so each input predicts its next token.",
    "Top-k decoder": "Sort candidates by score with the required secondary key. Limit the sorted result before sampling or returning.",
    "Sequence perplexity": "Average log probabilities before exponentiating the negative average. Multiplying many small probabilities risks underflow.",
    "Stop-token trimming": "Locate the first stop marker and check whether it belongs in the retained prefix.",
    "Merge token pair": "When a pair matches advance by two. Otherwise advance by one to avoid losing the next candidate.",
    "Nucleus candidates": "Accumulate probability in descending order and include the token that first reaches the threshold.",
    "Tiny text generator": "Build transition counts separately from generation. Keep the seed and stop on a missing successor or exhausted step limit.",
    "Jaccard overlap": "Count distinct shared terms and divide by the size of the union. Handle an empty union explicitly.",
    "Document frequency": "Count each term at most once per document even when it appears repeatedly.",
    "Smoothed IDF": "Check the smoothing terms inside the logarithm separately from any constant added outside it.",
    "Recall at k": "Compare relevant hits among the first k results with all relevant items. Repeated hits must not inflate recall.",
    "Overlap chunks": "Advance by the chunk length minus the overlap. Check when the final chunk already reaches the end.",
    "Filter metadata": "Require the specified fields and values together. Do not silently accept missing keys with ordinary defaults.",
    "Prompt token allocation": "Reserve fixed prompt and response costs first. Allocate only the remaining context to optional passages.",
    "Extract cited IDs": "Match citation delimiters before reading the ID so unrelated numbers in the answer are ignored.",
    "Reciprocal rank fusion": "Add one contribution for each ranked occurrence of a document. Use one-based ranks and the supplied offset.",
    "Deduplicate source passages": "Build the identity key required by the task and retain the first matching passage in rank order.",
    "Evidence finder": "Compare distinct query terms with each note. Preserve the earliest positive match on ties.",
    "Tool registry lookup": "Use tool names as dictionary keys. Separate a missing tool from a valid tool with an empty description.",
    "Required tool fields": "Check the required field set against the actual keys before reading values.",
    "Route by capability": "Filter for tools that provide the requested capability before considering priority or cost.",
    "Deduplicate tool calls": "Include both the tool and its arguments in the identity of a request. Normalize argument ordering.",
    "Compact agent memory": "Filter events before applying the size limit. Keep the retained messages in chronological order.",
    "Enforce tool cost": "Check remaining funds before committing a call. A rejected request should leave the budget unchanged.",
    "Approval queue": "Separate actions needing approval from already authorized actions while preserving arrival order.",
    "Detect repeated states": "Record a state before advancing. Stop at the first state already encountered.",
    "Next ready step": "Exclude completed steps and require every dependency to be finished before selecting a candidate.",
    "Summarize agent outcomes": "Count successful and failed outcomes separately and include duration regardless of success.",
    "Local research agent": "Check the step limit before dispatch. Preserve accumulated evidence for paused and review states.",
    "Weekday name": "Check which weekday Python numbers zero and align it with your ordered labels.",
    "Month length": "Handle February using the year. A fixed table of month lengths misses leap days.",
    "Shift by days": "Use a date plus a signed duration so crossing a month or year requires no manual adjustment.",
    "First of next month": "Reset the day to one before changing months. December must also advance the year.",
    "UTC conversion": "Subtract a positive local offset to recover UTC. The calendar date can change during conversion.",
    "Elapsed seconds": "Use the entire duration including its day component. The seconds field alone wraps after a day.",
    "ISO week key": "Use the ISO week year with its week number and one-based weekday. The week year may differ from the calendar year near January.",
    "Format duration": "Split total seconds into hours, minutes and seconds in order. Keep leading zeros in the requested fields.",
    "Next occurrence": "Compute a weekday difference modulo seven. Decide whether today counts when the difference is zero.",
    "Day of year": "January first is day one. Account for the inclusive starting day after subtracting dates.",
    "Quarter label": "Convert month numbers to zero-based positions before dividing them into groups of three.",
    "Fiscal year": "Compare the month against the fiscal boundary. Verify whether the label uses the starting or ending year.",
    "Month grid": "Align the first day with its weekday column. Fill unused cells using the required placeholder.",
    "Clock wrap": "Convert to minutes, add the offset and reduce modulo the number of minutes in one day.",
    "Day buckets": "Normalize timestamps to the requested time zone before selecting the date used for grouping.",
    "Month-end date": "Find the first day of the next month and subtract a day. Check December and leap February.",
    "Week start": "Subtract the weekday distance from the requested first day of the week.",
    "Overlapping appointments": "Compare the later start with the earlier end. Check whether touching endpoints count as overlap.",
    "Business-day span": "Check whether the end date belongs in the range. Exclude weekends and any specified holidays.",
    "Date validity": "Construct a real date to validate combinations of year, month and day. Matching a text pattern alone is insufficient.",
    "Bar chart series": "Preserve the alignment of category labels and bar heights when you aggregate or sort.",
    "Histogram edges": "An array of adjacent bins needs one more boundary than the number of bins. Check the final endpoint.",
    "Scatter extent": "Compute the minimum and maximum for each axis independently. An extreme x need not share a point with an extreme y.",
    "Normalize to pixels": "Subtract the domain minimum before scaling. Account for a reversed screen axis if required.",
    "Heatmap cells": "Map category pairs to row and column positions once. Aggregate repeated pairs at the same cell.",
    "Categorical colors": "Reuse a stable mapping for repeated labels. Consider what happens when the palette is exhausted.",
    "Downsample a line": "Check the first and last retained indices. Keep the original order so the line cannot double back.",
    "Pie slice spans": "Convert each share to a fraction of a full circle. Use cumulative endpoints so neighboring slices meet.",
    "Stack heights": "Keep a separate cumulative base for each bar and advance it after placing each segment.",
    "Line gaps": "Treat a missing value as a break in the line. Preserve zero readings and avoid joining across missing points."
};
    // Generate only on submission. The core worker enforces its normal execution limit.
const largeSuites = {
    16:n=>[[[Array.from({length:n},(_,i)=>i%2?'a':'b')],{a:n/2,b:n/2},'alternating votes a and b']],
    17:n=>[[[Array.from({length:n},(_,i)=>'guest'+(i%(n/2)))],n/2,'two copies of each name']],
    21:n=>[[[Array.from({length:n},(_,i)=>i),n-1],n-1,'last value in ascending range']],
    23:n=>[[['A'.repeat(n)+'b'+'a'.repeat(n)],true,'mixed-case palindrome']],
    24:n=>[[[Array.from({length:n},(_,i)=>'item'+i%100)],Array.from({length:100},(_,i)=>'item'+i),'100 rotating labels']],
    25:n=>[[[Array.from({length:n},(_,i)=>'a'+i),Array.from({length:n},(_,i)=>'b'+i)],[],'disjoint inventories']],
    26:n=>{const values=Array.from({length:n},(_,i)=>i);return [[[values,-1],false,'range starting at zero, target −1'],[[values,2*n-3],true,'last two distinct values']]},
    27:n=>[[['('.repeat(n)+')'.repeat(n)],true,'deep balanced nesting'],[[')('.repeat(n)],false,'invalid first close']],
    28:n=>[[[Array.from({length:n},(_,i)=>2*i),2*n-1],false,'odd target after even range']],
    29:n=>[[[Array(n).fill(1),n-1],[n-1,n-1],'all ones, width one below length']],
    30:n=>[[[Object.fromEntries(Array.from({length:n},(_,i)=>['s'+i,['s'+(i+1),'s0']])),'s0','s'+n],n,'chain with cycles back to start']],
    83:n=>[[[['blue'],Array.from({length:n},(_,i)=>[i===n-1?'blue':'red']),1],[n-1],'only last document matches']],
    95:n=>[[[Array.from({length:n},(_,i)=>({id:i,needs:i?[i-1]:[]}))],true,'ordered dependency chain']]
};
function loadCases(day,size=20000){
    return (largeSuites[day]?.(size)||[]).map(([args,expected,label])=>({args,expected,label}));
}
    const initial = {};
    let lessons, account;
    async function load(name) {
        const response = await fetch("./curriculum/" + name);
        if (!response.ok) throw Error("Could not load " + name);
        return response.json();
    }
    const manifest = window.document?.querySelector('meta[name="catalog"]')?.content;
    const loading = new Map();
    let files;
    function prepare(q){
        q.sample ??= q.cases[0];
        q.caseCount ??= q.cases.length;
        if (q.topic && (q.lesson.startsWith("Try the smallest") || q.number>100)) {
            const concept=q.title.split(' · ')[0];
            const tip=skillHints[concept];
            if(q.lesson.startsWith("Try the smallest")){
                if(!tip)throw Error("Missing teaching note for "+concept);
                q.lesson=tip;
            } else if(tip){
                q.lesson=tip+' '+q.lesson;
            }
        }
    }
    function pythonValue(value){
        if(Array.isArray(value))return '['+value.map(pythonValue).join(', ')+']';
        return value===null?'None':JSON.stringify(value);
    }
    const opening=new Map();
    async function openTopic(topic){
        if(!opening.has(topic))opening.set(topic,(async()=>{
            const entries=lessons.filter(q=>q.topic===topic&&q.id>4500);
            const [pack]=await Promise.all([entries.length?load(entries[0].file):null,openLegacy(topic)]);
            if(!pack)return;
            if(pack.questions.length!==entries.length||pack.inputs.length!==50)throw Error('Missing questions');
            entries.forEach((target,i)=>{
                const {outputs,example,...row}=pack.questions[i];
                if(row.id!==target.id||row.title!==target.title||outputs.length!==50)throw Error('Mismatched exercise');
                const cases=outputs.map((expected,k)=>({args:[pack.inputs[k]],expected}));
                const sample={...cases[example],call:'solve('+pythonValue(pack.inputs[example])+')',expected_text:pythonValue(outputs[example])};
                Object.assign(target,row,{cases,sample,caseCount:cases.length});
            });
        })().catch(err=>{opening.delete(topic);throw err}));
        return opening.get(topic);
    }
    async function openLegacy(topic){
        if(!files || !files[topic])return;
        if(!loading.has(topic))loading.set(topic,load(files[topic]).then(rows=>{
            const group=rows.concat(window.expandTopicQuestions(rows));
            const targets=lessons.filter(q=>q.topic===topic&&q.id<=4500).sort((a,b)=>a.number-b.number);
            if(group.length!==targets.length||group.some((q,i)=>q.title!==targets[i].title||q.number!==targets[i].number))throw Error('Inconsistent topic data');
            group.forEach((q,i)=>{
                const target=targets[i];
                q.id=target.id;
                prepare(q);
                Object.defineProperties(target,Object.getOwnPropertyDescriptors(q));
            });
        }).catch(error=>{loading.delete(topic);throw error}));
        return loading.get(topic);
    }
    const theory={};
    let theoryLoad;
    function openTheory(){
        return theoryLoad??=load('theory.json').then(rows=>Object.assign(theory,rows)).catch(e=>{theoryLoad=null;throw e});
    }
    async function curriculum() {
        const [daily, bank] = await Promise.all(["lessons.json", manifest || "topics.json"].map(load));
        if(bank.rows){
            bank.list=bank.rows.map(([id,topic,title,difficulty,number,canonical])=>({id,topic,title,difficulty,number,canonical,track:bank.tracks[topic]}));
            bank.applied=bank.current.map(([topic,title,difficulty,number],i)=>({id:4501+i,topic,title,difficulty,number,file:bank.packs[topic]}));
        }
        files=bank.topics;
        lessons = files ? daily.concat(bank.list) : daily.concat(bank, window.expandTopicQuestions(bank));
        if(lessons.length===4500){
            const more=bank.applied||await load('applied.json');
            const tracks=new Map(lessons.map(q=>[q.topic,q.track]));
            for(const q of more){
                if(q.id!==lessons.length+1)throw Error('Unexpected question order');
                lessons.push({...q,canonical:q.id,track:tracks.get(q.topic)});
            }
        }
        account = await pygroundAccount.openProgress(initial);
        if(!account){
            for(let i=0;i<localStorage.length;i++){
                const key=localStorage.key(i);
                const match=/^(pyground|python-fieldwork)-v1-day-([1-9]\d{0,3})$/.exec(key);
                if(!match || !lessons[Number(match[2])-1])continue;
                if(match[1]!=='pyground' && initial[match[2]])continue;
                try{
                    const row=JSON.parse(localStorage.getItem(key));
                    if(row && typeof row.code==='string')initial[match[2]]=row;
                }catch{/* A malformed local draft should not prevent other exercises opening. */}
            }
        }
        for (const lesson of lessons) {
            if (lesson.id<=4500 && (!files || !lesson.topic)) prepare(lesson);
            if(largeSuites[lesson.id])lesson.caseCount+=loadCases(lesson.id,4).length;
        }
        for(const [key,row] of Object.entries(initial))if(row.completed)saved[key]=true;
        return {days: lessons, progress: initial, theory};
    }
    const prefix = "pyground-v1-day-";
    const saved = {};
    const data = curriculum();
    const warmEditor = () => {
        if (/^#(day|practice|theory|project|assessment|lab)\//.test(location.hash)) window.pygroundRunner.warm();
    };
    window.addEventListener("hashchange", warmEditor);
    warmEditor();
    async function save(day, code, completed=false) {
        const record = {code, completed: !!(saved[day] || completed)};
        if (account) {
            await account.save(day,code,completed);
        } else {
            localStorage.setItem(prefix + day, JSON.stringify(record));
        }
        if(record.completed)saved[day]=true;
    }
    const runPython = payload => window.pygroundRunner.run(payload);
    async function post(action, day, code, sample) {
        if(action === "save") {await save(day,code); return {saved:true};}
        // Firestore queues writes offline; code execution must not wait for the server.
        save(day,code).catch(() => {});
        const lesson = lessons[day-1];
        let cases = action === "run" ? [lesson.sample] : lesson.cases;
        const extra=action==='submit'?loadCases(day):[];
        if(extra.length)cases=cases.concat(extra);
        const programs=window.programs;
        const script=day!==1 && programs;
        const payloadCode=script && !programs.legacy(code)?programs.wrap(lesson,code):code;
        const example=action==='run' && sample ? {...sample,call:script?'solve('+sample.call+')':sample.call} : null;
        const started=performance.now();
        const results = await runPython({day,code:payloadCode,cases,python_sample:example});
        const elapsed=Math.round(performance.now()-started);
        if(script) for(const row of results){
            row.call=programs.display(lesson,row.call);
            if(row.error?.startsWith('Invalid testcase.'))row.error='Enter Python values in order, separated by commas. Put quotes around text. Use a Python value for the expected output.';
        }
        extra.forEach((item,i)=>{
            const row=results[results.length-extra.length+i];
            row.call='Scale test · 20,000 units · '+item.label;
            delete row.args;
        });
        const completed=action==="submit" && cases.length>0 && results.length===cases.length && results.every(row=>row.passed===true);
        if(completed) save(day,code,true).catch(() => {});
        return {results,completed,benchmark:extra.length?{elapsed,count:extra.length}:null};
    }
    window.offlineStudio={data,save,post,openTopic,openTheory,get account(){return account;}};
    window.addEventListener("storage", event=>{
        if(event.key===pygroundAccount.marker) location.reload();
    });
})();
