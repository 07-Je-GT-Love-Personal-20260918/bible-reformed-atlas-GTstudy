(() => {
  const directory = document.querySelector('#homeDirectory');
  if (!directory) return;
  const panel = directory.querySelector('#homeDirectoryPanel');
  const trigger = directory.querySelector('summary');
  const current = directory.querySelector('[data-directory-current]');
  const full = directory.querySelector('[data-directory-every]');
  const fullList = full.querySelector('[data-directory-every-list]');
  const results = directory.querySelector('[data-directory-results]');
  const input = directory.querySelector('#allStudySearch');
  const base = directory.dataset.base || '';
  const main = document.querySelector('main');
  let catalog;
  let expanded;
  let lastBook;
  let lastBookScroll = 0;
  let searchTimer;

  function label(tag, value) {
    const node = document.createElement(tag);
    node.textContent = value;
    return node;
  }

  function links(items) {
    const list = document.createElement('ul');
    for (const [href,title] of items) {
      const li = document.createElement('li');
      const link = label('a',title);
      link.href = href;
      li.append(link);
      list.append(li);
    }
    return list;
  }

  function activeElement(selector) {
    const line = Math.min(140, innerHeight / 4);
    const candidates = [...main.querySelectorAll(selector)]
      .filter(el => !el.hidden && !el.closest('[hidden], details:not([open])'));
    return candidates.find(el=>{
      const box=el.getBoundingClientRect();
      return box.top<=line && box.bottom>line;
    }) || candidates.find(el=>el.getBoundingClientRect().top>=0);
  }

  function homeBlock() {
    const chosen = lastBook && !lastBook.hidden && Math.abs(scrollY-lastBookScroll)<innerHeight / 2
      ? lastBook
      : activeElement('.library-book,#study-topics');
    if (!chosen) return null;
    if (chosen.id==='study-topics') {
      return [chosen.querySelector('h2').textContent,[...chosen.querySelectorAll('.welcome-actions a,.home-sequence a,.welcome-topics a')].map(a=>{
        const title=a.querySelector('h3')?.textContent || a.textContent.trim();
        return [a.getAttribute('href'),title];
      })];
    }
    const group = chosen.closest('.library-group');
    const name = chosen.querySelector('h3 a').textContent.trim();
    const title = group?.querySelector('h2')?.textContent.trim().replace(/\s+\d+\s*卷$/,'');
    return [title ? `${title} · ${name}` : name, [
      ['#'+chosen.id, name+'概览'],
      ['#'+chosen.id+'-purpose','写作目的'],
      ['#'+chosen.id+'-structure','三段结构'],
      ['#'+chosen.id+'-verses','关键经文'],
      [chosen.querySelector('h3 a').getAttribute('href'),'逐卷精读'],
    ]];
  }

  function pageBlock() {
    const headings = [...main.querySelectorAll('h2[id],h3[id],h4[id]')]
      .filter(h=>!h.closest('dialog,footer,[data-reading-map]'));
    const active = expanded?.open ? expanded : activeElement('main section[id],main article[id]') ||
      headings.find(h=>h.getBoundingClientRect().top>=0);
    const scope = active?.closest('section[id],article[id]') || main;
    const title = scope.querySelector('h2,h3,h1')?.textContent.trim() || document.title;
    const items = [];
    if (scope.id && scope!==main) items.push(['#'+scope.id,title]);
    if (expanded?.open && scope.contains(expanded) && expanded.id) {
      items.push(['#'+expanded.id,expanded.querySelector('summary')?.textContent.trim() || '展开内容']);
    }
    for (const heading of headings) {
      if (!scope.contains(heading) || items.some(([href])=>href==='#'+heading.id)) continue;
      items.push(['#'+heading.id,heading.textContent.trim()]);
    }
    return [title,items];
  }

  function showCurrent() {
    if (!main) return;
    const info = document.body.classList.contains('home-v2') ? homeBlock() : pageBlock();
    if (!info || !info[1].length) { current.hidden=true; return; }
    current.replaceChildren(label('p','当前板块'),label('strong',info[0]),links(info[1]));
    current.hidden=false;
  }

  async function index() {
    if (!catalog) {
      const load=fetch(base+'assets/site-directory.json').then(response=>{
        if(!response.ok)throw new Error('Index unavailable');
        return response.json();
      }).catch(error=>{catalog=null;throw error;});
      catalog=load;
    }
    return catalog;
  }

  async function search() {
    const query = input.value.trim().toLowerCase();
    results.hidden = !query;
    if (!query) return;
    results.replaceChildren(label('p','正在读取全站目录…'));
    try {
      const pages=await index();
      if(input.value.trim().toLowerCase()!==query)return;
      const words=query.split(/\s+/);
      const matches=value=>words.every(word=>value.toLowerCase().includes(word));
      const direct=pages.filter(page=>matches(page.name+' '+page.group))
        .map(page=>[base+page.file,page.name]);
      const sub=[];
      for (const page of pages) {
        for (const [id,title] of page.anchors) {
          if(matches(title))sub.push([base+page.file+'#'+encodeURIComponent(id),`${title} · ${page.name}`]);
        }
      }
      const items=[...direct,...sub];
      results.replaceChildren(label('p',items.length>36?`${items.length} 项，显示前 36 项`:`${items.length} 项`),links(items.slice(0,36)));
    } catch { results.replaceChildren(label('p','索引暂未载入，可用下方分类继续导航。')); }
  }

  full.addEventListener('toggle',async()=>{
    if(!full.open || full.dataset.ready)return;
    fullList.textContent='正在加载…';
    try {
      const pages=await index();
      const groups=new Map();
      for (const page of pages) {
        if(!groups.has(page.group))groups.set(page.group,[]);
        groups.get(page.group).push([base+page.file,page.name]);
      }
      fullList.replaceChildren(...[...groups].map(([title,items])=>{
        const branch=document.createElement('details');
        branch.append(label('summary',`${title} · ${items.length}`),links(items));
        return branch;
      }));
      full.dataset.ready='true';
    } catch { fullList.textContent='加载未完成，合上后可重试。'; }
  });
  input.addEventListener('input',()=>{
    clearTimeout(searchTimer);
    searchTimer=setTimeout(search,140);
  });
  directory.addEventListener('toggle',()=>{
    if(!directory.open)return;
    showCurrent();
    panel.scrollTop=0;
  });
  document.addEventListener('click',event=>{
    const preview=event.target.closest('[data-preview]');
    if(preview){lastBook=preview.closest('.library-book');lastBookScroll=scrollY;}
    if(directory.open && (event.target.closest('#homeDirectoryPanel a') || !directory.contains(event.target))) {
      directory.open=false;
    }
  });
  document.addEventListener('toggle',event=>{
    const details=event.target;
    if(!(details instanceof HTMLDetailsElement) || !main?.contains(details))return;
    if(details.open) {
      expanded=details;
      if(!details.id) {
        const n=[...main.querySelectorAll('details')].indexOf(details);
        details.id='directory-disclosure-'+n;
      }
    } else if(expanded===details) expanded=null;
    if(directory.open)showCurrent();
  },true);
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape' && directory.open){
      directory.open=false;trigger.focus({preventScroll:true});
    }
  });
})();