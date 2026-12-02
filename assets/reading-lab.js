const byId = id => document.getElementById(id);
const labCases = JSON.parse(byId('lab-cases').textContent);
const locations = JSON.parse(byId('lab-locations').textContent);
const stations = [...document.querySelectorAll('button[data-key]')];
const forms = [...document.querySelectorAll('[data-passage]')];
let corpus;

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}
function sourceLink(label, href) {
  const link = element('a', label);
  link.href = href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}
function showPassage(side) {
  const head = byId('ref-' + side);
  const output = byId('body-' + side);
  const links = byId('links-' + side);
  const ranges = findScriptures(head.value.trim()).flatMap(readingSegments);
  output.replaceChildren();
  links.hidden = true;
  if (!ranges.length || ranges.length > 10) {
    output.append(element('p', '输入一处书卷和章号，例如「创15:1–6」。一次最多查看十章。'));
    return;
  }
  corpus ??= JSON.parse(byId('lab-bible').textContent);
  const fragment = document.createDocumentFragment();
  for (const range of ranges) {
    const chapter = corpus[range.code]?.[range.chapter];
    if (!chapter) continue;
    if (ranges.length > 1) fragment.append(element('h4', range.label));
    const list = document.createElement('ol');
    const verses = Object.entries(chapter).sort(([a],[b])=>parseInt(a,10)-parseInt(b,10));
    for (const [number, text] of verses) {
      const [start,end=start] = number.split('-').map(Number);
      if (end < range.first || (range.last && start > range.last)) continue;
      const row = document.createElement('li');
      row.append(element('span', number), document.createTextNode(text));
      list.append(row);
    }
    if (list.childElementCount) fragment.append(list);
  }
  if (!fragment.childElementCount) fragment.append(element('p', '所输入的节号在站内本章中未找到。'));
  output.append(fragment);
  output.scrollTop = 0;
  links.replaceChildren(element('span','2010 修订版'),sourceLink('信望爱 ↗',ranges[0].licensed),sourceLink('YouVersion ↗',ranges[0].simplified));
  links.hidden = false;
}
function project(latitude, longitude) {
  const radians = latitude * Math.PI / 180;
  return [(longitude + 180) / 360 * 65536, (1 - Math.asinh(Math.tan(radians)) / Math.PI) / 2 * 65536];
}
function shape(tag, attributes) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
}
function plot(scene) {
  const places = locations[scene];
  const points = places.map(([,lat,lon])=>project(lat,lon));
  const x = points.map(point=>point[0]);
  const y = points.map(point=>point[1]);
  const minX=Math.min(...x), maxX=Math.max(...x), minY=Math.min(...y), maxY=Math.max(...y);
  const width=Math.max(maxX-minX, maxY-minY)*1.55+80;
  const height=width*.69;
  const radius=Math.max(12,width/73);
  byId('lab-map').setAttribute('viewBox', [((minX+maxX)-width)/2,((minY+maxY)-height)/2,width,height].join(' '));
  byId('lab-trail').setAttribute('points',points.map(point=>point.join(',')).join(' '));
  byId('lab-pins').replaceChildren(...points.map(([x,y],i)=>{
    const dot=shape('g',{transform:`translate(${x} ${y})`});
    const index=shape('text',{y:radius*.37,'font-size':radius*1.25});
    index.textContent=i+1;
    dot.append(shape('circle',{r:radius}),index);
    return dot;
  }));
  byId('places').textContent=places.map(([label],i)=>`${i+1} ${label}`).join(' · ');
  const live = new URL(byId('live-map').href);
  live.searchParams.set('scene',scene);
  byId('live-map').href=live;
}
function applyStep(key) {
  const step = labCases.find(item=>item.id===key) || labCases[0];
  for (const button of stations) button.setAttribute('aria-pressed', String(button.dataset.key===step.id));
  byId('era').textContent=step.date;
  byId('question').textContent=step.question;
  byId('point').textContent=step.point;
  byId('context').textContent=step.history;
  byId('analysis').textContent=step.contrast;
  const recall=byId('recall').querySelector('details');
  recall.open=false;
  recall.querySelector('summary').textContent=step.recall;
  recall.querySelector('p').textContent=step.answer;
  for (const side of ['left','right']) {
    byId('ref-'+side).value=step[side];
    showPassage(side);
  }
  plot(step.scene);
}
for (const button of stations) button.addEventListener('click',()=>applyStep(button.dataset.key));
for (const form of forms) form.addEventListener('submit',event=>{
  event.preventDefault();
  showPassage(form.dataset.passage);
});
byId('discernment').addEventListener('click', event => {
  const link = event.target.closest('a[data-verse]');
  if (!link) return;
  byId('ref-left').value = link.dataset.verse;
  showPassage('left');
});
byId('theme').addEventListener('click',event=>{
  const night=document.documentElement.classList.toggle('lab-dark');
  event.target.setAttribute('aria-pressed',String(night));
  event.target.textContent=night?'浅色':'夜读';
});
if (location.protocol==='file:') byId('download').hidden=true;
const initial = new URLSearchParams(location.search);
applyStep(initial.get('case'));
if (initial.has('left')) {
  byId('ref-left').value=initial.get('left').slice(0,100);
  showPassage('left');
}