/* Progressive enhancement only: all study prose is readable without JavaScript. */
(()=>{
 const reduced=matchMedia('(prefers-reduced-motion:reduce)'),nav=document.querySelector('#bookToc'),button=document.querySelector('.book-toc-toggle');
 if(nav&&button&&innerWidth<=800){nav.hidden=true;button.setAttribute('aria-expanded','false');}
 const links=new Map([...document.querySelectorAll('#bookToc a')].map(a=>[a.hash.slice(1),a]));let active;
 if(links.size){const spy=new IntersectionObserver(entries=>{const entry=entries.filter(e=>e.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top)[0];const link=entry&&links.get(entry.target.id);if(!link||active===link)return;active?.removeAttribute('aria-current');link.setAttribute('aria-current','location');active=link;},{rootMargin:'-8% 0px -65% 0px'});for(const id of links.keys()){const section=document.getElementById(id);if(section)spy.observe(section);}}
 document.querySelector('#bookTop')?.addEventListener('click',()=>scrollTo({top:0,behavior:reduced.matches||scrollY>innerHeight*2?'instant':'smooth'}));
 document.addEventListener('click',event=>{const link=event.target.closest('a[href^="#"]');if(!link||event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return;const target=revealAnchor(decodeURIComponent(link.hash.slice(1)));if(!target)return;event.preventDefault();requestAnimationFrame(()=>{const near=Math.abs(target.getBoundingClientRect().top)<innerHeight*2;target.scrollIntoView({behavior:near&&!reduced.matches?'smooth':'instant',block:'start'});history.replaceState(null,'',link.hash);target.setAttribute('tabindex','-1');target.focus({preventScroll:true})})});
 function revealAnchor(id){
   const target=document.getElementById(id);
   if(!target)return null;
   for(let parent=target.parentElement;parent;parent=parent.parentElement){
     if(parent instanceof HTMLDetailsElement)parent.open=true;
   }
   return target;
 }
 if(location.hash)try{
   const id=decodeURIComponent(location.hash.slice(1));
   const target=revealAnchor(id);
   if(target?.closest('details'))requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
 }catch{}
 const input=document.querySelector('#directorySearch');if(input){const cards=[...document.querySelectorAll('.directory-card')],texts=cards.map(c=>c.textContent.toLowerCase());let timer;input.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(()=>{const q=input.value.trim().toLowerCase();let count=0;cards.forEach((card,i)=>{card.hidden=q&&!texts[i].includes(q);if(!card.hidden)count++});document.querySelectorAll('.book-directory-groups').forEach(g=>g.hidden=![...g.querySelectorAll('.directory-card')].some(c=>!c.hidden));document.querySelector('#directoryCount').textContent=`${count} / 66 卷`;},80)});}
 if(!CSS.supports('animation-timeline:scroll()')||reduced.matches){const bar=document.querySelector('#readProgress');if(bar){let max=1,scheduled=false;function update(){bar.style.transform=`scaleX(${Math.min(1,Math.max(0,scrollY/max))})`;scheduled=false;}new ResizeObserver(()=>{max=Math.max(1,document.documentElement.scrollHeight-innerHeight);update()}).observe(document.querySelector('main'));addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(update)}},{passive:true});}}
})();
