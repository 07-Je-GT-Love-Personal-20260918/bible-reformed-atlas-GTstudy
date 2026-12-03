(() => {
  const search = document.querySelector('#bookSearch');
  if (!search) return;
  const directory = document.querySelector('#homeDirectory');
  const toc = document.querySelector('#homeBookToc');
  const directoryLinks = [...toc.querySelectorAll('a[href^="#book-"]')];
  const directoryGroups = [...toc.querySelectorAll('details')];
  const directoryOpen = new Map();
  let directorySearching = false;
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
    const shown = new Set();
    for(const {section,cards} of groups) {
      let groupCount=0;
      for(const card of cards) {
        const match=(filter==='all'||filter===card.testament||(filter==='saved'&&saved.has(card.number))) &&
          words.every(word=>card.text.includes(word));
        if(card.element.hidden===match)card.element.hidden=!match;
        if(match){groupCount++;shown.add('#'+card.element.id);}
      }
      if(section.hidden===Boolean(groupCount))section.hidden=!groupCount;
      total+=groupCount;
    }
    updateDirectory(words.length>0 || filter!=='all', shown);
    count.textContent=`${total} / 66 卷`;
    empty.hidden=total>0;
    reset.hidden=!words.length&&filter==='all';
    buttons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.libraryFilter===filter)));
  }
  function updateDirectory(searching, shown) {
    if (!searching && !directorySearching) return;
    if (searching && !directorySearching) {
      directoryGroups.forEach(group => directoryOpen.set(group, group.open));
    }
    for (const link of directoryLinks) link.hidden = searching && !shown.has(link.hash);
    for (const group of directoryGroups) {
      group.hidden = searching && !group.querySelector('a[href^="#book-"]:not([hidden])');
      group.open = searching ? !group.hidden : directoryOpen.get(group);
    }
    if (!searching) directoryOpen.clear();
    directorySearching = searching;
  }
  function schedule(){ if(!frame)frame=requestAnimationFrame(update); }
  function clear(){ search.value='';filter='all';update(); }
  search.addEventListener('input',schedule);
  buttons.forEach(button=>button.addEventListener('click',()=>{filter=button.dataset.libraryFilter;schedule()}));
  reset.addEventListener('click',clear);
  toc.addEventListener('click',event=>{
    if(event.target.closest('a[href^="#"]')){
      clear();
      directory.open=false;
    }
  });
  search.addEventListener('keydown',event=>{
    if(event.key==='Enter'){
      const first=document.querySelector('#homeBookToc a[href^="#book-"]:not([hidden])');
      if(first){ event.preventDefault(); first.click(); }
    }
  });
  directory.addEventListener('toggle',()=>{
    if(directory.open) document.querySelector('#homeDirectoryPanel').scrollTop=0;
  });
  document.addEventListener('pointerdown',event=>{
    if(directory.open && !directory.contains(event.target))directory.open=false;
  });
  directory.querySelectorAll('.directory-actions button').forEach(button=>{
    button.addEventListener('click',()=>{directory.open=false;});
  });
  compact.addEventListener('click',()=>{
    const active=document.body.classList.toggle('library-compact');
    compact.setAttribute('aria-pressed',String(active));
    compact.textContent=active?'显示导读':'只看书名';
    directory.open=false;
  });
  const shelf=document.querySelector('.library-main');
  const preview=document.querySelector('#libraryPreview');
  const previewBody=document.querySelector('#previewBody');
  let opener;
  if(typeof preview.showModal==='function'){
    shelf.querySelectorAll('[data-preview]').forEach(button=>{button.hidden=false;});
    preview.addEventListener('close',()=>{
      previewBody.replaceChildren();
      opener?.focus({preventScroll:true});
      opener=null;
    });
    preview.addEventListener('click',event=>{
      if(event.target!==preview)return;
      const bounds=preview.getBoundingClientRect();
      if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom)preview.close();
    });
  }
  shelf.querySelectorAll('[data-save-book]').forEach(b=>b.setAttribute('aria-pressed',String(saved.has(Number(b.dataset.saveBook)))));
  shelf.addEventListener('click',event=>{
    const open=event.target.closest('[data-preview]');
    if(open){
      opener=open;
      const source=document.getElementById('summary-'+open.dataset.preview);
      previewBody.replaceChildren(source.content.cloneNode(true));
      previewBody.querySelector('h2').id='preview-title';
      preview.showModal();
      preview.scrollTop=0;
    }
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
    if(event.key==='Escape'&&directory.open&&!preview.open){
      directory.open=false;
      directory.querySelector('summary').focus({preventScroll:true});
    }
    if(!preview.open&&event.key==='/'&&!event.ctrlKey&&!event.metaKey&&!document.activeElement?.matches('input,textarea,select,[contenteditable]')){
      event.preventDefault();directory.open=true;search.focus();
    }
  });
})();
