/* Heading-derived navigation keeps links in step with the current document. */
(() => {
  const toc = document.querySelector('#bookToc, #tocTree');
  if (toc) {
    const headings = [...document.querySelectorAll('main h2,main h3,main h4')]
      .filter(h => !h.closest('.creed-paragraphs,.live-event,.harmony-index,.panorama-excerpt,.panorama-disclosure'));
    const tree = document.createElement('div');
    const sourceNav=toc.querySelector('[data-source-nav]')?.cloneNode(true);
    if(sourceNav)tree.append(sourceNav);
    const stack = [{level:1, container:tree}];
    headings.forEach((heading,index) => {
      const level = Number(heading.tagName.slice(1));
      const parentSection = heading.closest('section[id], article[id]');
      const id = heading.id || (level === 2 && parentSection?.id) || 'reading-heading-' + index;
      if (!heading.id && id !== parentSection?.id) heading.id=id;
      while (stack.length > 1 && stack.at(-1).level >= level) stack.pop();
      const detail = document.createElement('details');
      detail.className='toc-branch';
      detail.dataset.headingLevel=String(level - 1);
      const summary = document.createElement('summary');
      summary.textContent=heading.textContent.trim();
      const link = document.createElement('a');
      link.href='#'+id;
      link.textContent='阅读本节 →';
      detail.append(summary,link);
      stack.at(-1).container.append(detail);
      stack.push({level,container:detail});
    });
    if (headings.length) toc.replaceChildren(tree);
    const controls=document.createElement('div');
    controls.className='toc-v2-tools';
    const input=document.createElement('input');
    input.type='search';input.placeholder='搜索本页目录';input.setAttribute('aria-label','筛选本页目录');
    const buttons=document.createElement('div');
    const details=[...toc.querySelectorAll('details')];
    for(const d of details)if(!d.dataset.headingLevel)d.dataset.headingLevel=String(1+[...ancestors(d)].length);
    function* ancestors(element){let p=element.parentElement;while(p&&p!==toc){if(p.tagName==='DETAILS')yield p;p=p.parentElement;}}
    function setDepth(depth) {
      input.value='';
      for(const d of details){d.hidden=false;d.open=Number(d.dataset.headingLevel || 1)<=depth;}
      for(const b of buttons.children)b.setAttribute('aria-pressed',String(Number(b.dataset.depth)===depth));
    }
    for (const [label,depth] of [['一级',0],['二级',1],['三级',2],['全开',99]]) {
      const button=document.createElement('button');
      button.type='button';button.textContent=label;button.dataset.depth=depth;
      button.addEventListener('click',()=>setDepth(depth));
      buttons.append(button);
    }
    input.addEventListener('input',()=>{
      const query=input.value.trim().toLowerCase();
      for(const d of [...details].reverse()){
        const found=!query||d.textContent.toLowerCase().includes(query);
        d.hidden=!found;
        if(query&&found)d.open=true;
      }
    });
    controls.append(input,buttons);toc.before(controls);
    setDepth(matchMedia("(max-width: 800px)").matches?0:1);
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
