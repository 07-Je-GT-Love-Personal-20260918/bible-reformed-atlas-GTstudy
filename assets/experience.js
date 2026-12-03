/* Themes and recoverable, quote-verified local notes; no network or dependencies. */
(()=>{
const root=document.documentElement,save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}},read=(k,f)=>{try{return localStorage.getItem(k)||f}catch{return f}};
const dock=document.querySelector('.reader-settings')||document.querySelector('.clean-tools');if(!dock)return;
const opener=document.createElement('button');opener.type='button';opener.className='experience-button';opener.textContent='◈ 主题 / 笔记';opener.setAttribute('aria-expanded','false');opener.setAttribute('aria-controls','experiencePanel');dock.append(opener);
const panel=document.createElement('section');panel.id='experiencePanel';panel.className='experience-panel';panel.hidden=true;panel.setAttribute('aria-label','主题与学习笔记');
panel.innerHTML=`<button type="button" class="panel-close" aria-label="关闭主题与笔记">×</button><h2>你的阅读空间</h2><div class="theme-options" role="group" aria-label="主题配色"><button type="button" data-theme-choice="light" style="--swatch:#b58b43">☼ 石纹暖白</button><button type="button" data-theme-choice="jade" style="--swatch:#258777">❧ 青瓷</button><button type="button" data-theme-choice="blue" style="--swatch:#5985c3">≈ 雾蓝</button><button type="button" data-theme-choice="dark" style="--swatch:#34465c">☾ 靛墨</button><button type="button" data-theme-choice="rose" style="--swatch:#9b6576">✿ 木槿灰</button></div><p><button type="button" id="ambientMotion">轻盈浮动：开启</button></p><h3>✎ 划重点，留下你的理解</h3><p>正文拖选文字即可就地标记；也可打开面板点选整段并写理解。信经原文区保持干净，不加个人标记。笔记仅保存在本设备浏览器。</p><p><button type="button" id="pickParagraph" aria-pressed="false">点选整段：关闭</button></p><p id="selectedQuote" class="note-quote">尚未选择正文。</p><label for="noteThought">我的理解（可选）</label><textarea id="noteThought" placeholder="用自己的话写：为什么？与基督有什么关系？"></textarea><div class="note-actions"><button type="button" data-note-style="gold">▰ 金色底纹</button><button type="button" data-note-style="blue">━ 蓝色实线</button><button type="button" data-note-style="rose">┄ 玫红虚线</button><button type="button" data-note-style="bold">𝗕 核心加粗</button><button type="button" data-note-style="block">▏ 侧线重点</button><button type="button" data-note-style="violet">◆ 紫色关键词</button><button type="button" data-note-style="green">▰ 绿色论证</button><button type="button" data-note-style="wave">〰 波浪难点</button></div><p id="noteFeedback" class="note-feedback" role="status"></p><h3>本页笔记 <span id="noteCount">0</span></h3><button type="button" id="exportNotes">导出本页笔记</button><div class="note-toolbar"><input id="noteSearch" type="search" aria-label="搜索本页笔记" placeholder="搜索摘录或我的理解"><select id="noteFilter" aria-label="按标记样式筛选"><option value="all">全部标记</option><option value="gold">金色底纹</option><option value="blue">蓝色实线</option><option value="rose">玫红虚线</option><option value="bold">核心加粗</option><option value="block">侧线重点</option><option value="violet">紫色关键词</option><option value="green">绿色论证</option><option value="wave">波浪难点</option></select><span id="noteVisibleCount" role="status"></span></div><ul class="note-list" id="noteList"></ul>`;
document.body.append(panel);
const $=s=>panel.querySelector(s);const themes=[...panel.querySelectorAll('[data-theme-choice]')];
function theme(value){root.dataset.theme=value;save('atlas-theme',value);themes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.themeChoice===value)));}
themes.forEach(b=>b.addEventListener('click',()=>theme(b.dataset.themeChoice)));theme(read('atlas-theme','light'));
function motion(){const enabled=root.dataset.motion!=='off';$('#ambientMotion').textContent=`轻盈浮动：${enabled?'开启':'关闭'}`;$('#ambientMotion').setAttribute('aria-pressed',String(enabled));}motion();$('#ambientMotion').addEventListener('click',()=>{root.dataset.motion=root.dataset.motion==='off'?'on':'off';save('atlas-motion',root.dataset.motion);motion();});
function open(value, restoreFocus = true) {
  panel.hidden = !value;
  opener.setAttribute('aria-expanded', String(value));
  if (value) drawNotes();
  if (!value && restoreFocus) (document.querySelector('#homeDirectory > summary') || opener).focus();
}opener.addEventListener('click',()=>open(panel.hidden));$('.panel-close').addEventListener('click',()=>open(false));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)open(false);});
const key='atlas-notes-v1:'+location.pathname.replace(/overview\.html$/,'').replace(/(?:index|study)\.html$/,'').replace(/\/$/,'');let notes=[];try{notes=JSON.parse(read(key,'[]'));if(!Array.isArray(notes))notes=[]}catch{}
const blocks=[...document.querySelectorAll('main p,main li')].filter(e=>!e.closest('.creed-paragraphs,.creed-source,nav,button,script,.reader-hero,.book-toc,.live-event')&&!e.querySelector('p,li,button,input,select'));
const byId = new Map();
let originalIndex = 0;
let panoramaIndex = 0;
blocks.forEach(el => {
  const panorama = el.closest('.panorama-bridge,.panorama-inline,.panorama-excerpt,.panorama-reflection');
  const id = panorama ? (el.id || 'panorama-note-' + panoramaIndex++) : (el.id || 'note-block-' + originalIndex);
  if (!panorama) originalIndex++;
  el.dataset.noteBlock = id;
  byId.set(id, el);
});
let pending = null;
let picking = false;
const pickButton = $('#pickParagraph');
const pickHint = document.createElement('button');
pickHint.type = 'button';
pickHint.className = 'paragraph-pick-hint';
pickHint.textContent = '点按正文段落 · 取消';
pickHint.hidden = true;
document.body.append(pickHint);

function setPicking(value) {
  picking = value;
  pickHint.hidden = !value;
  pickButton.setAttribute('aria-pressed', String(value));
  pickButton.textContent = value ? '点选整段：开启' : '点选整段：关闭';
}

pickButton.addEventListener('click', () => {
  setPicking(!picking);
  if (picking) open(false, false);
});
pickHint.addEventListener('click', () => { setPicking(false); open(true); pickButton.focus(); });
document.addEventListener('keydown', event => {
  if (picking && event.key === 'Escape') setPicking(false);
});
document.addEventListener('click', event => {
  if (!picking || event.target.closest('a,button,select,input,textarea')) return;
  const el = event.target.closest('[data-note-block]');
  if (!el) return;
  const quote = el.textContent;
  if (!quote.trim() || quote.length > 1600) return;
  pending = {block: el.dataset.noteBlock, start: 0, end: quote.length, quote};
  $('#selectedQuote').textContent = quote;
  $('#noteFeedback').textContent = '已选整段。选择一种标记，也可写下自己的理解。';
  setPicking(false);
  open(true);
  panel.querySelector('[data-note-style]').focus({preventScroll:true});
});
function textNodes(el){const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);return nodes;}
function resolveNote(note){const exact=byId.get(note.block);if(exact&&exact.textContent.slice(note.start,note.end)===note.quote)return exact;const matches=blocks.filter(el=>el.textContent.slice(note.start,note.end)===note.quote);return matches.length===1?matches[0]:null;}
const painted=new Set();
function paint(){for(const el of painted){el.querySelectorAll('mark[data-personal-note]').forEach(mark=>mark.replaceWith(...mark.childNodes));el.normalize();}painted.clear();
 for(const note of [...notes].sort((a,b)=>b.start-a.start)){const el=resolveNote(note);if(!el)continue;painted.add(el);let offset=0;for(const node of textNodes(el)){const start=Math.max(0,note.start-offset),end=Math.min(node.length,note.end-offset);offset+=node.length;if(start>=end)continue;const range=document.createRange();range.setStart(node,start);range.setEnd(node,end);const mark=document.createElement('mark');mark.className=`note-${note.style}`;mark.dataset.personalNote=note.id;range.surroundContents(mark);}}
}
const noteStyles={gold:'金色底纹',blue:'蓝色实线',rose:'玫红虚线',bold:'核心加粗',block:'侧线重点',violet:'紫色关键词',green:'绿色论证',wave:'波浪难点'};
function drawNotes(){if(panel.hidden)return;const list=$('#noteList');list.replaceChildren();const query=$('#noteSearch').value.trim().toLowerCase(),style=$('#noteFilter').value;const shown=notes.filter(note=>(style==='all'||note.style===style)&&(!query||(note.quote+' '+note.thought).toLowerCase().includes(query)));$('#noteVisibleCount').textContent=`${shown.length} / ${notes.length}条`;
for(const note of shown){const item=document.createElement('li'),quote=document.createElement('p'),thought=document.createElement('textarea'),go=document.createElement('button'),remove=document.createElement('button'),select=document.createElement('select'),label=document.createElement('label');quote.className='note-quote';quote.textContent=note.quote;thought.className='note-edit';thought.value=note.thought;thought.setAttribute('aria-label','修改这条笔记的理解');thought.addEventListener('input',()=>{note.thought=thought.value.trim();save(key,JSON.stringify(notes));$('#noteFeedback').textContent='理解已保存。'});select.className='note-style-select';select.setAttribute('aria-label','修改这条笔记的标记样式');for(const [value,title] of Object.entries(noteStyles)){const option=document.createElement('option');option.value=value;option.textContent=title;select.append(option)}select.value=note.style;select.addEventListener('change',()=>{note.style=select.value;render();$('#noteFeedback').textContent='标记样式已更新，无须删除重建。'});label.className='note-label';label.textContent='我的理解 · 输入自动保存';label.append(thought);go.type=remove.type='button';go.textContent='定位';remove.textContent='删除此条';go.addEventListener('click',()=>{const el=resolveNote(note);if(el){for(let parent=el.parentElement;parent;parent=parent.parentElement)if(parent.matches('details'))parent.open=true;const near=Math.abs(el.getBoundingClientRect().top)<innerHeight*2;el.scrollIntoView({behavior:near&&!matchMedia('(prefers-reduced-motion:reduce)').matches?'smooth':'instant',block:'center'});el.classList.add('annotated-focus');setTimeout(()=>el.classList.remove('annotated-focus'),1800)}else $('#noteFeedback').textContent='此条对应的段落已更新，原笔记仍保留。'});remove.addEventListener('click',()=>{notes=notes.filter(n=>n.id!==note.id);render()});item.append(quote,label,select,go,remove);list.append(item);}}
function render(){save(key,JSON.stringify(notes));paint();$('#noteCount').textContent=String(notes.length);drawNotes();}
$('#noteSearch').addEventListener('input',drawNotes);$('#noteFilter').addEventListener('change',drawNotes);

let selectionTimer;document.addEventListener('selectionchange',()=>{clearTimeout(selectionTimer);selectionTimer=setTimeout(()=>{const selection=getSelection();if(!selection||selection.isCollapsed||!selection.rangeCount)return;const range=selection.getRangeAt(0),start=range.startContainer.nodeType===3?range.startContainer.parentElement:range.startContainer,end=range.endContainer.nodeType===3?range.endContainer.parentElement:range.endContainer;const block=start.closest?.('[data-note-block]');if(!block||block!==end.closest?.('[data-note-block]'))return;const prefix=document.createRange();prefix.selectNodeContents(block);prefix.setEnd(range.startContainer,range.startOffset);const a=prefix.toString().length,quote=range.toString();if(!quote.trim()||quote.length>1600)return;pending={block:block.dataset.noteBlock,start:a,end:a+quote.length,quote};$('#selectedQuote').textContent=quote;const rect=range.getBoundingClientRect();document.dispatchEvent(new CustomEvent('atlas:selection',{detail:{quote,rect:{left:rect.left,top:rect.top,bottom:rect.bottom}}}));},90)});
document.addEventListener('atlas:content-ready',event=>{const area=event.detail?.root;if(!area)return;for(const el of painted)if(!el.isConnected)painted.delete(el);for(const [id,el]of byId)if(!el.isConnected)byId.delete(id);for(let i=blocks.length-1;i>=0;i--)if(!blocks[i].isConnected)blocks.splice(i,1);for(const el of area.querySelectorAll('p,li')){if(el.closest('.creed-paragraphs,.creed-source,nav,button,script')||el.querySelector('p,li,button,input,select')||(!el.matches('.scripture-verse')&&el.closest('.live-event')))continue;const id=el.id||el.dataset.noteBlock||'dynamic-note-'+blocks.length;el.dataset.noteBlock=id;if(byId.get(id)!==el)blocks.push(el);byId.set(id,el)}paint();});

panel.querySelectorAll('[data-note-style]').forEach(button=>button.addEventListener('click',()=>{if(!pending){$('#noteFeedback').textContent='请先在正文中选择一段文字。';return}if(notes.some(n=>n.block===pending.block&&n.start<pending.end&&n.end>pending.start)){$('#noteFeedback').textContent='这段已有标记；可先删除原标记再更换样式。';return}notes.push({...pending,id:crypto.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),style:button.dataset.noteStyle,thought:$('#noteThought').value.trim(),date:new Date().toISOString()});$('#noteThought').value='';pending=null;$('#selectedQuote').textContent='尚未选择正文。';getSelection()?.removeAllRanges();render();$('#noteFeedback').textContent='已保存到本设备。';}));
$('#exportNotes').addEventListener('click',()=>{const text=`# ${document.title}\n\n`+notes.map(n=>`> ${n.quote}\n\n${n.thought}\n`).join('\n');const url=URL.createObjectURL(new Blob([text],{type:'text/markdown;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='GTstudy-notes-'+new Date().toISOString().slice(0,10)+'.md';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});render();
document.addEventListener('visibilitychange',()=>document.body.classList.toggle('page-away',document.hidden));
const hero=document.querySelector('.reader-hero');if(hero){const observer=new IntersectionObserver(entries=>{hero.classList.toggle('hero-away',!entries[0].isIntersecting)});observer.observe(hero);}
document.querySelector('.book-toc-toggle')?.addEventListener('click',e=>{const nav=document.querySelector('.book-toc');nav.hidden=!nav.hidden;e.currentTarget.setAttribute('aria-expanded',String(!nav.hidden));document.querySelector('.book-shell')?.classList.toggle('book-toc-closed',nav.hidden)});
})();
