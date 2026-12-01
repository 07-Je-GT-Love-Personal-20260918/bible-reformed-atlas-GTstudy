(() => {
  const root = document.querySelector('main');
  const shelf = root?.querySelector('[data-reading-map]');
  if (!shelf) return;
  const symbols = ['✧','▤','⌖','◇','⚖','✝','❧','⌁'];
  const modes = ['图块','完整标题','分组','顺读','关键词'];
  const groupColors = ['#5d9782','#835e9b','#b17b42','#4b83a3','#a76268','#68868e'];
  const rows = [];
  const reserved = new Set();
  const proper = value => value.replace(/^\s*(?:\d{2}\s*[·.、]\s*)?[✦✧◆◇•⌖▤⚖❧]+\s*/,'').trim();
  let group = -1;
  let itemCount = 0;
  let picked;
  let initialized = false;
  const panel = document.createElement('div');
  panel.className = 'reading-map-panel';

  function collect() {
    const stages=[...root.querySelectorAll('.journey-phase')];
    if(stages.length){
      const keys=['背约','万族得福','先拯救，后颁诫','背约与新约','中保成全','见证与新造'];
      const topics=['起初与列祖','出埃及到归回','基督与教会'];
      stages.forEach((stage,i)=>{
        const title=stage.querySelector('h3').textContent;
        rows.push({title,short:title,key:keys[i],href:'#'+stage.id,icon:symbols[i],
          topic:topics[Math.floor(i/2)],color:groupColors[Math.floor(i/2)],major:true});
      });
      return;
    }
    for (const heading of root.querySelectorAll('h2,h3')) {
      if (heading.closest('[data-reading-map],nav,footer,.creed-paragraphs,.live-event,.panorama-disclosure,.harmony-index,[data-outline-ignore]')) continue;
      const major = heading.tagName === 'H2';
      if (major) { group++; itemCount = 0; }
      const parent = heading.closest('section[id], article[id]');
      if (!major && itemCount >= 3) continue;
      if (!major && group < 0) continue;
      let id = heading.id || (major && parent?.id) || (!major && parent?.matches('article[id]') && parent.id);
      if (!id) {
        id = 'map-target-' + rows.length;
        heading.id = id;
      }
      if (reserved.has(id)) continue;
      const title = proper(heading.textContent);
      if (!title) continue;
      const topic = major ? title : rows.findLast(row => row.major)?.title || title;
      const short = title.split(/[：。｜]/)[0].slice(0,18);
      rows.push({title,short,key:heading.dataset.mapKey||short, href:'#'+id, icon:heading.dataset.mapIcon||symbols[Math.max(0,group)%symbols.length], topic, color:groupColors[Math.max(0,group)%groupColors.length], major});
      reserved.add(id);
      if (!major) itemCount++;
      if (rows.length >= 28) break;
    }
    if (rows.length < 3) {
      for (const link of root.querySelectorAll('.panorama-paging a, .panorama-small-link, a[data-open-reading]')) {
        if (rows.length >= 5) break;
        const title = proper(link.textContent);
        if (!title) continue;
        rows.push({title,short:title.slice(0,18),key:title.slice(0,12),href:link.getAttribute('href'),icon:'↗',topic:'顺读',color:'#5d9782',major:true});
      }
    }
  }

  function cards(items, mode) {
    const list = document.createElement(mode === 3 ? 'ol' : 'ul');
    list.className = 'reading-map-tiles mode-' + mode;
    items.forEach(row => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = row.href;
      a.title = row.title;
      a.style.setProperty('--map-tint',row.color);
      const icon = document.createElement('span');
      icon.setAttribute('aria-hidden','true');
      icon.textContent = row.icon;
      const label = document.createElement('span');
      label.textContent = mode === 0 ? row.short : mode === 4 ? row.key : row.title;
      a.append(icon,label);
      li.append(a);
      list.append(li);
    });
    return list;
  }

  function start() {
    if (initialized || !shelf.open) return;
    initialized = true;
    collect();
    if (!rows.length) { shelf.hidden = true; return; }
    const tabs = document.createElement('div');
    tabs.className = 'reading-map-tabs';
    tabs.setAttribute('role','tablist');
    tabs.setAttribute('aria-label','记忆地图模式');
    panel.id = 'reading-map-panel';
    panel.setAttribute('role','tabpanel');
    const buttons = modes.map((label,i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.id = 'map-mode-' + i;
      button.textContent = label;
      button.setAttribute('role','tab');
      button.setAttribute('aria-controls',panel.id);
      tabs.append(button);
      return button;
    });
    function select(mode) {
      if (mode === picked) return;
      picked = mode;
      buttons.forEach((button,i) => {
        button.setAttribute('aria-selected',String(i===mode));
        button.tabIndex = i===mode?0:-1;
      });
      panel.setAttribute('aria-labelledby',buttons[mode].id);
      if (mode === 2) {
        const groups = new Map();
        for (const row of rows) {
          if (!groups.has(row.topic)) groups.set(row.topic,[]);
          groups.get(row.topic).push(row);
        }
        panel.replaceChildren(...Array.from(groups, ([topic,items]) => {
          const cluster = document.createElement('div');
          cluster.className = 'reading-map-group';
          const label = document.createElement('strong');
          label.textContent = topic;
          cluster.append(label,cards(items,1));
          return cluster;
        }));
      } else {
        panel.replaceChildren(cards(mode===3 ? rows.filter(row=>row.major) : rows,mode));
      }
      panel.classList.toggle('grouped',mode===2);
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches && document.documentElement.dataset.motion !== 'off') {
        panel.animate([{opacity:.72,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:150});
      }
    }
    buttons.forEach((button,i) => button.addEventListener('click',()=>select(i)));
    tabs.addEventListener('keydown',event => {
      const offset = event.key==='ArrowRight'?1:event.key==='ArrowLeft'?-1:0;
      if (!offset) return;
      event.preventDefault();
      const next = (picked+offset+buttons.length)%buttons.length;
      select(next);
      buttons[next].focus();
    });
    shelf.append(tabs,panel);
    select(0);
  }
  shelf.addEventListener('toggle',start);
  start();

  const route = root.querySelector('[data-study-route]');
  if (!route) return;
  const stops = [...route.querySelectorAll('[data-study-stop]')];
  const panels = [...route.querySelectorAll('[data-study-panel]')];
  const play = route.querySelector('[data-study-play]');
  let at = 0;
  let timer;
  function show(index) {
    at = index;
    stops.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===at)));
    panels.forEach((element,i)=>{element.hidden=i!==at});
  }
  function stop() {
    clearInterval(timer);
    timer = undefined;
    play.textContent = '播放三个转折';
    play.setAttribute('aria-pressed','false');
  }
  stops.forEach((button,i)=>button.addEventListener('click',()=>{stop();show(i)}));
  play.addEventListener('click',()=>{
    if(timer) return stop();
    show(0);
    play.textContent = '暂停播放';
    play.setAttribute('aria-pressed','true');
    timer = setInterval(()=>at===stops.length-1 ? stop() : show(at+1),3000);
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  if ('IntersectionObserver' in window) new IntersectionObserver(entries=>{
    if (!entries[0].isIntersecting) stop();
  }).observe(route);
  show(0);
})();
