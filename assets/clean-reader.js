(() => {
  const root=document.querySelector('#cleanMain');
  if(!root)return;
  const sections=[...root.querySelectorAll('.creed-text')];
  const tabs=[...root.querySelectorAll('[data-creed-tab]')];
  const toolbar=root.querySelector('.creed-practice');
  const mask=root.querySelector('#maskCleanCreed');
  const next=root.querySelector('#revealCleanCreed');
  const progress=root.querySelector('#cleanCreedProgress');
  let index=0,masked=false,shown=new Set();
  const paragraphs=()=>[...sections[index].querySelectorAll('.creed-paragraphs p')];
  function paint(){
    const list=paragraphs();
    list.forEach(p=>{
      const hidden=masked&&!shown.has(p);
      p.classList.toggle('creed-covered',hidden);
      if(hidden){p.setAttribute('role','button');p.setAttribute('aria-label','揭示本段原文');}
      else {p.removeAttribute('role');p.removeAttribute('aria-label');}
    });
    mask.textContent=masked?'显示全文':'遮住正文';
    mask.setAttribute('aria-pressed',String(masked));
    next.disabled=!masked||shown.size===list.length;
    progress.textContent=masked?`${shown.size} / ${list.length} 段已揭示`:'';
  }
  function choose(i,{write=false}={}){
    index=i;masked=false;shown=new Set();
    sections.forEach((section,j)=>{section.hidden=i!==j;section.setAttribute('role','tabpanel');section.setAttribute('aria-labelledby',tabs[j].id);});
    tabs.forEach((tab,j)=>{tab.tabIndex=i===j?0:-1;tab.setAttribute('aria-selected',String(i===j));});
    paint();
    if(write)history.replaceState(null,'','#'+sections[i].id);
  }
  function restoreHash(){
    const selected=sections.findIndex(section=>'#'+section.id===location.hash);
    choose(selected<0?0:selected);
  }
  tabs.forEach((tab,i)=>tab.addEventListener('click',()=>choose(i,{write:true})));
  const tablist=root.querySelector('.creed-choices');
  tablist.addEventListener('keydown',event=>{
    const step=event.key==='ArrowRight'?1:event.key==='ArrowLeft'?-1:0;
    if(!step)return;
    event.preventDefault();
    choose((index+step+tabs.length)%tabs.length,{write:true});
    tabs[index].focus();
  });
  mask.addEventListener('click',()=>{masked=!masked;shown.clear();paint();});
  const reveal=p=>{
    if(!p||!masked)return;
    shown.add(p);paint();
  };
  next.addEventListener('click',()=>reveal(paragraphs().find(p=>!shown.has(p))));
  root.addEventListener('click',e=>{
    const p=e.target.closest('.creed-covered');
    if(p)reveal(p);
  });
  root.addEventListener('keydown',e=>{
    if(e.key!=='Enter'&&e.key!==' ')return;
    const p=e.target.closest('.creed-covered');
    if(p){e.preventDefault();reveal(p);}
  });
  addEventListener('hashchange',restoreHash);
  tablist.hidden=false;toolbar.hidden=false;restoreHash();
})();
