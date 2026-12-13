/* Local Python editing helpers, shared by practice and experiment editors. */
(() => {
    const keywords = new Set('and as assert async await break case class continue def del elif else except False finally for from global if import in is lambda match None nonlocal not or pass raise return True try while with yield'.split(' '));
    const builtins = new Set('abs all any bool dict enumerate filter float input int len list map max min open print range repr reversed round set sorted str sum super tuple type zip'.split(' '));
    function tokens(code) {
        const result = [];
        const pattern = /#[^\n]*|(?:[rRuUbBfF]{0,2})(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\[\s\S]|[^"\\\n])*(?:"|$)|'(?:\\[\s\S]|[^'\\\n])*(?:'|$))|\b(?:0[xX][\da-fA-F_]+|0[bB][01_]+|\d[\d_]*(?:\.[\d_]*)?(?:[eE][+-]?[\d_]+)?j?)\b|\b[A-Za-z_]\w*\b|[^\w\s]/g;
        let previous = '';
        for (const match of code.matchAll(pattern)) {
            const text = match[0];
            const kind = text.startsWith('#') ? 'comment' : /^[rRuUbBfF]*['"]/.test(text) ? 'string' : /^\d/.test(text) ? 'number' : keywords.has(text) ? 'keyword' : ['def','class'].includes(previous) ? 'definition' : builtins.has(text) ? 'builtin' : /^\W/.test(text) ? 'operator' : '';
            result.push({start:match.index,end:match.index+text.length,text,kind}); previous=text;
        }
        return result;
    }
    function context(code) {
        let quote='', triple=false, comment=false;
        for(let i=0;i<code.length;i++) {
            const c=code[i];
            if(comment) {if(c==='\n')comment=false;continue;}
            if(quote) {
                if(c==='\\') {i++;continue;}
                if(c===quote && (!triple || code.slice(i,i+3)===quote.repeat(3))) {i+=triple?2:0;quote='';triple=false;}
                continue;
            }
            if(c==='#')comment=true;
            else if(c==='"'||c==="'") {quote=c;triple=code.slice(i,i+3)===c.repeat(3);i+=triple?2:0;}
        }
        return {quote,triple,comment};
    }
    function edit(code,start,end,key,shift=false) {
        const before=code.slice(0,start), after=code.slice(end), selected=code.slice(start,end);
        const state=context(before), line=before.slice(before.lastIndexOf('\n')+1), indent=(line.match(/^[ \t]*/)||[''])[0];
        const replace=(text,caret=start+text.length,selection=caret)=>({start,end,text,caret,selection});
        const pairs={'(':')','[':']','{':'}','"':'"',"'":"'"};
        if(key==='Enter') {
            const clean=tokens(line).filter(t=>t.kind!=='comment').map(t=>t.kind==='string'?'literal':t.text).join('');
            const extra=!state.quote && /[:([{]$/.test(clean) ? '    ' : '';
            const nested=!state.quote && !selected && pairs[before.at(-1)]===after[0] && /[([{]/.test(before.at(-1)||' ');
            const padding=indent+extra;
            return replace('\n'+padding+(nested?'\n'+indent:''),start+1+padding.length);
        }
        if(key==='Tab') {
            const lineStart=before.lastIndexOf('\n')+1;
            if(start!==end || shift) {
                const blockEnd=end>start && code[end-1]==='\n'?end-1:end;
                const block=code.slice(lineStart,blockEnd), lines=block.split('\n');
                const changes=lines.map(l=>shift?-(l.match(/^(?: {1,4}|\t)/)?.[0].length||0):4);
                const text=lines.map((l,i)=>shift?l.slice(-changes[i]):'    '+l).join('\n');
                return {start:lineStart,end:blockEnd,text,caret:Math.max(lineStart,start+changes[0]),selection:Math.max(lineStart,end+changes.reduce((a,b)=>a+b,0))};
            }
            return replace(' '.repeat(4-(line.length%4)));
        }
        if(key==='Backspace' && !selected) {
            if(pairs[before.at(-1)] && pairs[before.at(-1)]===after[0] && !state.comment) return {start:start-1,end:end+1,text:'',caret:start-1,selection:start-1};
            if(line && /^[ \t]+$/.test(line)) {const count=line.endsWith('\t')?1:((line.length-1)%4)+1;return {start:start-count,end,text:'',caret:start-count,selection:start-count};}
        }
        if(key.length!==1 || state.comment) return null;
        if(!selected && after[0]===key && (')]}'.includes(key) && !state.quote || key===state.quote && !state.triple && !/\\$/.test(before))) return {start,end,text:'',caret:start+1,selection:start+1,move:true};
        if(state.quote) return null;
        if(pairs[key] && (!after || /^[\s)\]}:,.]/.test(after) || selected)) {
            if((key==='"'||key==="'") && /[\w]/.test(before.at(-1)||'') && !/(?:^|\W)[rRuUbBfF]{1,2}$/.test(before))return null;
            return replace(key+selected+pairs[key],start+1, start+1+selected.length);
        }
        return null;
    }
    if(typeof module!=='undefined' && module.exports)module.exports={tokens,edit,context};
    if(typeof window==='undefined')return;
    const painters=new WeakMap();
    window.pygroundEditor={refresh(editor){painters.get(editor)?.();},attach(editor) {
        if(editor.dataset.pythonEditor)return;
        editor.dataset.pythonEditor='true'; editor.wrap='off';
        const wrap=document.createElement('div');wrap.className='pythonEditor';
        editor.before(wrap);wrap.append(editor);
        const layer=document.createElement('pre');layer.className='pythonHighlight';layer.setAttribute('aria-hidden','true');wrap.prepend(layer);
        function sync() {layer.style.width=editor.clientWidth+'px';layer.style.height=editor.clientHeight+'px';layer.scrollTop=editor.scrollTop;layer.scrollLeft=editor.scrollLeft;}
        function paint() {
            const fragment=document.createDocumentFragment();let pos=0;
            for(const t of tokens(editor.value)) {
                fragment.append(document.createTextNode(editor.value.slice(pos,t.start)));
                const span=document.createElement('span');span.className='py-'+t.kind;span.textContent=t.text;fragment.append(span);pos=t.end;
            }
            fragment.append(document.createTextNode(editor.value.slice(pos)+'\n'));layer.replaceChildren(fragment);sync();
        }
        function apply(change) {
            if(!change)return false;
            if(!change.move) {
                if(editor.maxLength>=0 && editor.value.length-(change.end-change.start)+change.text.length>editor.maxLength)return false;
                editor.setSelectionRange(change.start,change.end);
                // Native insertion retains the browser's undo history where supported.
                if(!document.execCommand('insertText',false,change.text)) {
                    editor.setRangeText(change.text,change.start,change.end,'end');
                    editor.dispatchEvent(new Event('input',{bubbles:true}));
                }
            }
            editor.setSelectionRange(change.caret,change.selection);paint();return true;
        }
        editor.addEventListener('keydown',event=>{
            if(event.isComposing||event.ctrlKey||event.metaKey||event.altKey||event.defaultPrevented)return;
            if(event.key==='Escape'){editor.dataset.leaveEditor='1';return}
            const leaving=editor.dataset.leaveEditor;
            delete editor.dataset.leaveEditor;
            if(event.key==='Tab' && leaving)return;
            if(event.key==='Enter'&&event.shiftKey)return;
            if(['Enter','Tab','Backspace'].includes(event.key) && apply(edit(editor.value,editor.selectionStart,editor.selectionEnd,event.key,event.shiftKey)))event.preventDefault();
        });
        editor.addEventListener('beforeinput',event=>{
            if(event.isComposing||!event.cancelable)return;
            const key=event.inputType==='insertLineBreak'?'Enter':event.inputType==='deleteContentBackward'?'Backspace':event.inputType==='insertText'?event.data:null;
            if(key && apply(edit(editor.value,editor.selectionStart,editor.selectionEnd,key)))event.preventDefault();
        });
        editor.addEventListener('input',paint);editor.addEventListener('scroll',sync);
        const resize=new ResizeObserver(()=>{if(editor.isConnected)sync();else resize.disconnect();});resize.observe(editor);
        // Disconnect when routing removes this editor.
        window.addEventListener('hashchange',()=>{if(!editor.isConnected)resize.disconnect();},{once:true});
        painters.set(editor,paint);paint();
    }};
})();
