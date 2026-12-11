/* Small, offline Python completion helper; no runtime or network dependency. */
(() => {
    const keywords = 'and as assert async await break case class continue def del elif else except False finally for from global if import in is lambda match None nonlocal not or pass raise return True try while with yield'.split(' ');
    const builtins = 'abs all any bin bool bytes callable chr dict dir divmod enumerate filter float format frozenset getattr hasattr hash hex input int isinstance issubclass iter len list map max min next object oct open ord pow print range repr reversed round set setattr slice sorted str sum super tuple type zip Exception ValueError TypeError IndexError KeyError RuntimeError'.split(' ');
    const methods = 'append extend insert pop remove clear copy count index sort reverse split join strip lstrip rstrip lower upper title casefold replace startswith endswith find format keys values items get update setdefault add discard union intersection read write readline readlines seek close'.split(' ');
    const modules = {
        math: 'sqrt ceil floor factorial gcd isclose isfinite log log10 exp sin cos tan pi e inf',
        random: 'random randint randrange choice choices sample shuffle seed uniform',
        json: 'loads dumps load dump JSONDecodeError',
        collections: 'Counter defaultdict deque namedtuple ChainMap',
        itertools: 'chain combinations permutations product repeat count cycle accumulate',
        statistics: 'mean median mode stdev pstdev variance pvariance',
        pathlib: 'Path PurePath PurePosixPath',
        pandas: 'DataFrame Series read_csv read_json concat merge to_datetime isna',
        numpy: 'array arange linspace zeros ones mean median sum dot reshape concatenate'
    };
    // Mask comments and quoted strings, including multiline strings, before
    // collecting names. This is lexical assistance, not Python type checking.
    function mask(code) {
        let out = '', quote = '', triple = false, comment = false;
        for (let i = 0; i < code.length; i++) {
            const c = code[i];
            if (comment) { out += c === '\n' ? '\n' : ' '; if (c === '\n') comment = false; continue; }
            if (quote) {
                if (c === '\\') { out += '  '; i++; continue; }
                if (c === quote && (!triple || code.slice(i, i+3) === quote.repeat(3))) {
                    const n = triple ? 3 : 1; out += ' '.repeat(n); i += n-1; quote = ''; triple = false;
                } else out += c === '\n' ? '\n' : ' ';
                continue;
            }
            if (c === '#') { comment = true; out += ' '; }
            else if (c === '"' || c === "'") {
                quote = c; triple = code.slice(i, i+3) === c.repeat(3);
                const n = triple ? 3 : 1; out += ' '.repeat(n); i += n-1;
            } else out += c;
        }
        return {text:out, inLiteral:!!quote || comment};
    }
    function suggest(code, caret, explicit = false) {
        const before = code.slice(0, caret), scanned = mask(before);
        if (scanned.inLiteral) return null;
        const prefix = (before.match(/[A-Za-z_][A-Za-z_0-9]*$/) || [''])[0];
        if (!explicit && prefix.length < 2 && !before.endsWith('.')) return null;
        const start = caret-prefix.length;
        const tail = (code.slice(caret).match(/^[A-Za-z_0-9]*/) || [''])[0];
        const receiver = before.slice(0,start).match(/([A-Za-z_][A-Za-z_0-9]*)\.$/);
        const attribute = before[start-1] === '.';
        let candidates = [];
        const add = (names, kind) => names.forEach(name => candidates.push({name,kind}));
        if (attribute) {
            const aliases = {};
            for (const m of scanned.text.matchAll(/\bimport\s+(\w+)(?:\s+as\s+(\w+))?/g)) aliases[m[2] || m[1]] = m[1];
            const name = receiver?.[1];
            const moduleName = aliases[name] || name;
            if (modules[moduleName]) add(modules[moduleName].split(' '), moduleName);
            else add(methods, 'common method');
        } else {
            const other = mask(code.slice(0,start) + ' ' + code.slice(caret+tail.length)).text;
            add([...new Set(other.match(/\b[A-Za-z_]\w*\b/g) || [])].filter(n => !keywords.includes(n) && !builtins.includes(n)), 'your code');
            add(builtins, 'built-in'); add(keywords, 'keyword');
        }
        const seen = new Set();
        candidates = candidates.filter(c => c.name.startsWith(prefix) && c.name !== prefix && !seen.has(c.name) && seen.add(c.name));
        candidates.sort((a,b) => (a.kind !== 'your code')-(b.kind !== 'your code') || a.name.localeCompare(b.name));
        return candidates.length ? {start,end:caret+tail.length,items:candidates.slice(0,10)} : null;
    }
    if (typeof module !== 'undefined' && module.exports) module.exports = {suggest,mask};
    if (typeof window === 'undefined') return;
    let active, panel, serial = 0;
    function hide() {
        if (active) { active.editor.removeAttribute('aria-activedescendant'); active.editor.setAttribute('aria-expanded','false'); }
        active = null; if (panel) panel.hidden = true;
    }
    function position(editor) {
        const rect = editor.getBoundingClientRect(), style = getComputedStyle(editor);
        const probe = document.createElement('div');
        for (const key of ['font','lineHeight','letterSpacing','padding','border','boxSizing','tabSize']) probe.style[key] = style[key];
        Object.assign(probe.style,{position:'fixed',visibility:'hidden',width:rect.width+'px',whiteSpace:editor.wrap === 'off' ? 'pre' : 'pre-wrap',overflowWrap:'break-word'});
        probe.textContent = editor.value.slice(0,editor.selectionStart);
        const marker = document.createElement('span'); marker.textContent = '|'; probe.append(marker); document.body.append(probe);
        const x = rect.left + marker.offsetLeft - editor.scrollLeft;
        const y = rect.top + marker.offsetTop - editor.scrollTop + (parseFloat(style.lineHeight) || 22);
        probe.remove();
        const width = Math.min(320,window.innerWidth-16);
        panel.style.width = width+'px'; panel.style.left = Math.max(8,Math.min(x,window.innerWidth-width-8))+'px';
        const height = Math.min(260,panel.scrollHeight);
        panel.style.top = Math.max(8,Math.min(y,window.innerHeight-height-8))+'px';
    }
    function choose(index) {
        if (!active || !active.editor.isConnected) return hide();
        const {editor,result} = active, name = result.items[index].name;
        if (editor.maxLength >= 0 && editor.value.length-(result.end-result.start)+name.length > editor.maxLength) return hide();
        editor.setRangeText(name,result.start,result.end,'end'); hide(); editor.focus();
        editor.dispatchEvent(new Event('input',{bubbles:true})); hide();
    }
    function select(index) {
        active.index = (index+active.result.items.length)%active.result.items.length;
        [...panel.children].forEach((option,i) => option.setAttribute('aria-selected',String(i===active.index)));
        const option = panel.children[active.index]; active.editor.setAttribute('aria-activedescendant',option.id);
        // Scroll only the suggestion list; scrollIntoView can move the page
        // and dismiss a newly opened menu in a tall project editor.
        if(option.offsetTop < panel.scrollTop) panel.scrollTop=option.offsetTop;
        else if(option.offsetTop+option.offsetHeight > panel.scrollTop+panel.clientHeight)
            panel.scrollTop=option.offsetTop+option.offsetHeight-panel.clientHeight;
    }
    function show(editor, explicit = false) {
        hide();
        if (editor.selectionStart !== editor.selectionEnd) return;
        const result = suggest(editor.value,editor.selectionStart,explicit);
        if (!result) return;
        if (!panel) {
            panel = document.createElement('div'); panel.className='pythonCompletions'; panel.id='python-completions';
            panel.setAttribute('role','listbox'); panel.setAttribute('aria-label','Python suggestions'); document.body.append(panel);
        }
        panel.replaceChildren(); panel.hidden=false; active={editor,result,index:0};
        for (const [index,item] of result.items.entries()) {
            const option=document.createElement('button'); option.type='button'; option.tabIndex=-1; option.id='completion-'+(++serial);
            option.setAttribute('role','option');
            const name=document.createElement('strong'); name.textContent=item.name;
            const kind=document.createElement('small'); kind.textContent=item.kind;
            option.append(name,kind); option.addEventListener('pointerdown',e=>e.preventDefault()); option.onclick=()=>choose(index); panel.append(option);
        }
        editor.setAttribute('aria-controls',panel.id); editor.setAttribute('aria-expanded','true'); position(editor); select(0);
    }
    window.pygroundAutocomplete = {attach(editor) {
        if (editor.dataset.autocompleteBound) return;
        editor.dataset.autocompleteBound='true'; editor.setAttribute('autocomplete','off'); editor.setAttribute('autocapitalize','off');
        editor.setAttribute('aria-autocomplete','list'); editor.setAttribute('aria-expanded','false');
        const help=document.createElement('small'); help.className='completionHelp'; help.id='completion-help-'+(++serial);
        help.textContent='Suggestions: Ctrl+Space · ↑/↓ select · Tab or Enter accept · Esc close · Shift+Enter run';
        editor.setAttribute('aria-describedby',help.id);
        const tools=document.createElement('div'); tools.className='completionTools';
        const button=document.createElement('button'); button.type='button'; button.textContent='Suggest'; button.setAttribute('aria-label','Show Python suggestions');
        button.onclick=()=>{editor.focus({preventScroll:true});show(editor,true);}; tools.append(button,help);
        (editor.closest('.editing') || editor).after(tools);
        editor.addEventListener('input',event=>{if(!event.isComposing)show(editor);});
        editor.addEventListener('compositionstart',hide);
        editor.addEventListener('blur',hide); editor.addEventListener('click',hide); editor.addEventListener('scroll',hide);
        editor.addEventListener('keydown',event=>{
            if(event.isComposing)return;
            if(event.ctrlKey && event.code==='Space' && !event.altKey && !event.metaKey) {event.preventDefault();event.stopImmediatePropagation();show(editor,true);return;}
            if(!active || active.editor!==editor)return;
            if(event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) {hide();return;}
            if(['ArrowDown','ArrowUp','Tab','Enter','Escape'].includes(event.key)) {
                event.preventDefault();event.stopImmediatePropagation();
                if(event.key==='Escape')hide();
                else if(event.key==='ArrowDown')select(active.index+1);
                else if(event.key==='ArrowUp')select(active.index-1);
                else choose(active.index);
            } else if(['ArrowLeft','ArrowRight','Home','End','PageUp','PageDown'].includes(event.key))hide();
        },true);
    }};
    window.addEventListener('resize',hide); window.addEventListener('hashchange',hide);
    document.addEventListener('scroll',event=>{
        if(active && panel && !panel.contains(event.target)) {
            if(active.editor.isConnected) position(active.editor); else hide();
        }
    },true);
})();

