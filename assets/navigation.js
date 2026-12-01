/* Heading-derived navigation keeps links in step with the current document. */
(() => {
  const toc = document.querySelector('#bookToc, #tocTree');
  if (toc) {
    const curated=toc.hasAttribute('data-curated-outline');
    const tree=document.createElement('ul');
    tree.className='room-outline';
    const records=[];
    if(!curated){
      const headings=[...document.querySelectorAll('main h2,main h3,main h4')].filter(h=>
        !h.closest('footer,.creed-paragraphs,.live-event,.harmony-index,.panorama-excerpt,.panorama-disclosure,[data-outline-ignore],[data-reading-map]') &&
        (h.tagName!=='H4'||h.id));
      const min=Math.min(2,...headings.filter(h=>h.tagName!=='H4').map(h=>Number(h.tagName[1])));
      const stack=[{level:0,list:tree}];
      headings.forEach((heading,index)=>{
        const level=Math.max(1,Number(heading.tagName[1])-min+1);
        const holder=heading.closest('section[id],article[id]');
        const id=heading.id || (holder?.querySelector('h2,h3')===heading ? holder.id : 'outline-section-'+index);
        if(!heading.id&&id!==holder?.id)heading.id=id;
        const title=heading.textContent.trim().replace(/^\d{2}\s*[·.、]\s*/,'');
        while(stack.length>1&&stack.at(-1).level>=level)stack.pop();
        const parent=stack.at(-1);
        const item=document.createElement('li');
        const row=document.createElement('div');row.className='outline-row';
        const link=document.createElement('a');link.href='#'+id;link.textContent=title;
        const children=document.createElement('ul');children.id='outline-branch-'+index;
        const button=document.createElement('button');button.type='button';button.hidden=true;
        button.className='outline-expand';button.textContent='›';
        button.setAttribute('aria-label','展开或收起'+title);
        button.setAttribute('aria-controls',children.id);
        function expand(open){
          children.hidden=!open;
          button.setAttribute('aria-expanded',String(open));
        }
        button.addEventListener('click',()=>expand(children.hidden));
        row.append(link,button);item.append(row,children);
        parent.list.append(item);
        if(parent.button)parent.button.hidden=false;
        const entry={level,item,list:children,button,expand,title,parent};
        records.push(entry);stack.push(entry);expand(false);
      });
      if(records.length){
        const extra=toc.querySelector('[data-source-nav]')?.cloneNode(true);
        toc.replaceChildren(tree);
        if(extra)toc.append(extra);
      }
      if(records.length && 'IntersectionObserver' in window){
        const titles=new Map(records.map((entry,i)=>[headings[i],entry.item.querySelector('a')]));
        let selected;
        const spy=new IntersectionObserver(entries=>{
          const entry=entries.find(value=>value.isIntersecting);
          if(!entry)return;
          const next=titles.get(entry.target);
          if(next!==selected){selected?.removeAttribute('aria-current');next?.setAttribute('aria-current','location');selected=next;}
        },{rootMargin:'-15% 0px -64% 0px'});
        headings.filter(h=>h.tagName==='H2').forEach(h=>spy.observe(h));
      }
    }
    const details=curated?[...toc.querySelectorAll('details')]:[];
    if(records.length||details.length){
      const controls=document.createElement('div');controls.className='toc-v2-tools';
      const search=document.createElement('input');
      search.type='search';search.placeholder='查找本页小节';search.setAttribute('aria-label','筛选本页目录');
      const buttons=document.createElement('div');
      const levels=[['一级',1],['二级',2],['三级',3],['全开',9]];
      if(curated){search.hidden=true;levels.splice(2,1);}
      let depth=1;
      function setDepth(next){
        depth=next;
        search.value='';
        records.forEach(entry=>{entry.item.hidden=false;entry.expand(entry.level<next);});
        details.forEach(d=>{d.open=next>1;});
        for(const b of buttons.children)b.setAttribute('aria-pressed',String(Number(b.dataset.depth)===next));
      }
      levels.forEach(([label,level])=>{
        const button=document.createElement('button');button.type='button';button.textContent=label;
        button.dataset.depth=String(level);
        button.addEventListener('click',()=>setDepth(level));
        buttons.append(button);
      });
      search.addEventListener('input',()=>{
        const query=search.value.trim().toLowerCase();
        if(!query){setDepth(depth);return;}
        const shown=new Set();
        records.filter(entry=>entry.title.toLowerCase().includes(query)).forEach(entry=>{
          for(let branch=entry;branch?.item;branch=branch.parent)shown.add(branch);
        });
        records.forEach(entry=>{entry.item.hidden=!shown.has(entry);entry.expand(shown.has(entry));});
      });
      controls.append(search,buttons);toc.before(controls);setDepth(1);
    }
    toc.addEventListener('click',event=>{
      if(matchMedia('(max-width:800px)').matches&&event.target.closest('a[href^="#"]')){
        document.querySelector('.book-toc-toggle[aria-expanded="true"]')?.click();
      }
    });
  }

  const prefix=location.pathname.includes('/books/')?'../':'';
  const dock=document.createElement('details');
  dock.className='travel-dock';
  const toggle=document.createElement('summary');
  const paths = {
    menu:'M12 4v16M4 12h16M7 7l10 10M17 7 7 17',
    back:'M19 12H5m6-6-6 6 6 6',
    forward:'M5 12h14m-6-6 6 6-6 6',
    top:'M5 5h14M12 20V9m-5 5 5-5 5 5',
    bottom:'M5 19h14M12 4v11m-5-5 5 5 5-5',
    home:'m3 11 9-8 9 8M6 10v10h12V10m-8 10v-6h4v6',
    notes:'m5 18 1-5L16 3l5 5-10 10-6 1zm10-13 4 4'
  };
  const svg = key => `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[key]}"/></svg>`;
  toggle.innerHTML=svg('menu');toggle.setAttribute('aria-label','展开页面导航');
  dock.append(toggle);
  const commands=[
    ['back','返回上一页',()=>history.back()],
    ['forward','前进下一页',()=>history.forward()],
    ['top','到页面顶部',()=>{window.scrollTo({top:0,behavior:'instant'});document.dispatchEvent(new Event('atlas:show-header'));}],
    ['bottom','到页面底部',()=>window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'})],
    ['home','返回66卷主页',()=>location.href=prefix+'index.html'],
    ['notes','主题与笔记',()=>document.querySelector('.experience-button')?.click()]
  ];
  const actions=document.createElement('div');
  for(const [icon,title,run] of commands){
    const button=document.createElement('button');button.type='button';
    button.innerHTML=svg(icon);button.title=title;button.setAttribute('aria-label',title);
    button.addEventListener('click',()=>{dock.open=false;run();});
    actions.append(button);
  }
  dock.append(actions);document.body.append(dock);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')dock.open=false});
  document.addEventListener('click',e=>{if(!dock.contains(e.target))dock.open=false});
})();
(() => {
  const header=document.querySelector('.atlas-header');
  const hide=document.querySelector('#atlasHeaderHide');
  if (!header || !hide) return;
  header.id='atlasTopBar';
  const line=document.createElement('button');
  line.type='button';
  line.className='atlas-header-line';
  line.setAttribute('aria-label','显示顶部导航');
  line.setAttribute('aria-controls',header.id);
  hide.setAttribute('aria-controls',header.id);
  header.after(line);
  let closed=false;
  let previous=scrollY;
  let travel=0;
  let queued=false;
  let manual=false;
  function set(value,focus=false) {
    if (closed===value) return;
    closed=value;
    document.documentElement.classList.toggle('atlas-header-closed',value);
    for (const button of [hide,line]) button.setAttribute('aria-expanded',String(!value));
    header.inert=value;
    if(focus) (value?line:hide).focus({preventScroll:true});
  }
  document.addEventListener('atlas:show-header',()=>{manual=false;set(false);});
  hide.setAttribute('aria-expanded','true');
  hide.addEventListener('click',()=>{manual=true;set(true,true)});
  line.addEventListener('click',()=>{manual=false;set(false,true)});
  addEventListener('scroll',()=>{
    if(queued)return;
    queued=true;
    requestAnimationFrame(()=>{
      queued=false;
      const here=Math.max(0,scrollY);
      const delta=here-previous;
      previous=here;
      if(Math.sign(travel)!==Math.sign(delta))travel=0;
      travel+=delta;
      if(here<24 && delta<0){ manual=false;set(false);return; }
      if(travel < -48 && !manual){set(false);travel=0;}
      if(here > 190 && travel > 72 && !header.contains(document.activeElement) &&
          !header.querySelector('details[open]')){
        set(true);
        travel=0;
      }
    });
  },{passive:true});
})();
/* The reading cue expands its matching section before the browser jumps. */
document.addEventListener('click', event => {
  const link = event.target.closest('a[data-open-reading]');
  if (!link) return;
  const disclosure = document.getElementById(link.hash.slice(1))?.querySelector('.panorama-disclosure');
  if (disclosure) disclosure.open = true;
});
