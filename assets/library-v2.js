(() => {
  const search = document.querySelector('#bookSearch');
  if (!search) return;
  const count = document.querySelector('#libraryCount');
  const groups = [...document.querySelectorAll('.library-group')].map(section => ({
    section, cards:[...section.querySelectorAll('.library-book')].map(element=>({
      element, text:element.dataset.search, testament:element.dataset.testament, number:Number(element.id.slice(5))
    }))
  }));
  const buttons = [...document.querySelectorAll('[data-library-filter]')];
  const reset = document.querySelector('#libraryReset');
  const compact = document.querySelector('#libraryCompact');
  const empty = document.querySelector('#libraryEmpty');
  let filter = 'all', frame = 0, saved = new Set();
  function store(key,value){ try {localStorage.setItem(key,JSON.stringify(value))} catch {} }
  try { saved=new Set(JSON.parse(localStorage.getItem('atlas-saved-books')||'[]')); } catch {}
  function update() {
    frame=0;
    const words=search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let total=0;
    for(const {section,cards} of groups) {
      let groupCount=0;
      for(const card of cards) {
        const match=(filter==='all'||filter===card.testament||(filter==='saved'&&saved.has(card.number))) &&
          words.every(word=>card.text.includes(word));
        if(card.element.hidden===match)card.element.hidden=!match;
        if(match)groupCount++;
      }
      if(section.hidden===Boolean(groupCount))section.hidden=!groupCount;
      total+=groupCount;
    }
    count.textContent=`${total} / 66 卷`;
    empty.hidden=total>0;
    reset.hidden=!words.length&&filter==='all';
    buttons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.libraryFilter===filter)));
  }
  function schedule(){ if(!frame)frame=requestAnimationFrame(update); }
  function clear(){ search.value='';filter='all';update(); }
  search.addEventListener('input',schedule);
  buttons.forEach(button=>button.addEventListener('click',()=>{filter=button.dataset.libraryFilter;schedule()}));
  reset.addEventListener('click',clear);
  document.querySelector('#bookToc')?.addEventListener('click',event=>{
    if(event.target.closest('a[href^="#"]'))clear();
  });
  compact.addEventListener('click',()=>{
    const active=document.body.classList.toggle('library-compact');
    compact.setAttribute('aria-pressed',String(active));
    compact.textContent=active?'显示导读':'只看书名';
  });
  const shelf=document.querySelector('.library-main');
  shelf.querySelectorAll('[data-save-book]').forEach(b=>b.setAttribute('aria-pressed',String(saved.has(Number(b.dataset.saveBook)))));
  shelf.addEventListener('click',event=>{
    const button=event.target.closest('[data-save-book]');
    if(button){
      const number=Number(button.dataset.saveBook);
      saved.has(number)?saved.delete(number):saved.add(number);
      button.setAttribute('aria-pressed',String(saved.has(number)));
      store('atlas-saved-books',[...saved]);
      if(filter==='saved')schedule();
    }
    const link=event.target.closest('[data-reading-book]');
    if(link)store('atlas-last-book',{href:link.getAttribute('href'),title:link.textContent.trim()});
  });
  try {
    const last=JSON.parse(localStorage.getItem('atlas-last-book')||'null');
    if(last&&/^books\/\d\d-[a-z0-9-]+\.html$/.test(last.href)){
      const resume=document.querySelector('#continueReading');
      resume.href=last.href;
      resume.textContent='继续读'+last.title.replace(/[↗→]$/,'').trim();
      resume.hidden=false;
    }
    const hash=decodeURIComponent(location.hash.slice(1));
    if(hash&&!document.getElementById(hash))location.replace('overview.html#'+encodeURIComponent(hash));
  }catch {}
  document.addEventListener('keydown',event=>{
    if(event.key==='/'&&!event.ctrlKey&&!event.metaKey&&!document.activeElement?.matches('input,textarea,select,[contenteditable]')){
      event.preventDefault();search.focus();
    }
  });
})();
