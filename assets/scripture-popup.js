import {findScriptures, readingSegments, scriptureBooks} from './scripture-references.js?v=2.12.1';

const root = document.querySelector('main') || document.body;
const context = scriptureBooks[Number(document.documentElement.dataset.scriptureBook) - 1];
const ignore = 'script,style,template,noscript,textarea,select,button,summary,svg,code,nav,[contenteditable],.scripture-verse,.scripture-reader,.scripture-cite,[data-scripture-ignore]';
const references = new WeakMap();
const visited = new WeakSet();
const pending = new Set();
const idle = window.requestIdleCallback
  ? callback => window.requestIdleCallback(callback, {timeout:160})
  : callback => setTimeout(callback, 0);
let walker, previous, scheduled;

function prepare(anchor, segments) {
  references.set(anchor, segments);
  anchor.classList.add('scripture-cite');
  anchor.href = segments[0].simplified;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  anchor.setAttribute('aria-controls', 'scripture-reader');
  anchor.setAttribute('aria-expanded', 'false');
}

function decorate(node) {
  if (!node.isConnected || visited.has(node)) return;
  const element = node.nodeType === Node.TEXT_NODE ? node.parentElement : node;
  if (element.closest(ignore) || element.closest('details:not([open])')) return;
  visited.add(node);
  const existing = element.closest('a');
  if (existing) {
    if (!/^https:\/\/(www\.)?esv\.org\/(?!resources\/)/i.test(existing.href)) return;
    const path = new URL(existing.href).pathname.replace(/^\/|\/$/g, '');
    let source;
    try { source = decodeURIComponent(path); } catch { return; }
    const hits = findScriptures(source);
    if (hits.length) prepare(existing, hits.flatMap(readingSegments));
    return;
  }
  if (node.nodeType !== Node.TEXT_NODE) return;
  const value = node.data;
  const card = context ? null : element.closest('article.library-book[id^="book-"]');
  const book = context || scriptureBooks[Number(card?.id.slice(5)) - 1];
  const hits = findScriptures(value, book);
  if (!hits.length) return;
  const result = document.createDocumentFragment();
  function appendText(text) {
    if (!text) return;
    const unchanged = document.createTextNode(text);
    visited.add(unchanged);
    result.append(unchanged);
  }
  let start = 0;
  for (const hit of hits) {
    appendText(value.slice(start, hit.start));
    const anchor = document.createElement('a');
    anchor.textContent = value.slice(hit.start, hit.end);
    prepare(anchor, readingSegments(hit));
    result.append(anchor);
    start = hit.end;
  }
  appendText(value.slice(start));
  node.replaceWith(result);
}

function schedule() {
  if (!scheduled && (pending.size || walker)) {
    scheduled = true;
    idle(flush);
  }
}

function queue(node) {
  if (node.nodeType === Node.TEXT_NODE && !visited.has(node)) pending.add(node);
  if (node.nodeType === Node.ELEMENT_NODE && !node.closest(ignore+',details:not([open])')) pending.add(node);
  schedule();
}

function flush(deadline) {
  const start = performance.now();
  while (walker || pending.size) {
    if (walker) {
      const next = walker.nextNode();
      if (previous) decorate(previous);
      previous = next;
      if (!next) walker = null;
    } else {
      const node = pending.values().next().value;
      pending.delete(node);
      if (!node.isConnected) continue;
      if (node.nodeType === Node.TEXT_NODE || node.matches('a')) decorate(node);
      else walker = document.createTreeWalker(node, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
        acceptNode(candidate) {
          if (candidate.nodeType === Node.TEXT_NODE) return NodeFilter.FILTER_ACCEPT;
          if (candidate.matches(ignore+',details:not([open])')) return NodeFilter.FILTER_REJECT;
          return candidate.matches('a') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
        }
      });
    }
    if (performance.now() - start > 6 || (deadline && !deadline.didTimeout && deadline.timeRemaining() < 1)) break;
  }
  scheduled = false;
  schedule();
}

let active, panel, heading, closeButton, ranges, selector, verses, source, simple, status, retry;
let segments, reading, requested = false;
const openBooks = new Map();

function createReader() {
  panel = document.createElement('aside');
  panel.id = 'scripture-reader';
  panel.className = 'scripture-reader';
  panel.setAttribute('aria-labelledby', 'scripture-title');
  panel.innerHTML = `
    <div class="scripture-header">
      <div><p>新标点和合本 · 公版简体</p><h2 id="scripture-title"></h2></div>
      <button type="button" aria-label="关闭经文">×</button>
    </div>
    <label class="scripture-ranges">经文段落 <select></select></label>
    <p class="scripture-status" role="status" hidden></p>
    <button type="button" class="scripture-retry" hidden>重新加载</button>
    <ol class="scripture-local" aria-label="经文正文" tabindex="0"></ol>
    <div class="scripture-sources">
      <span>打开 2010 修订版</span>
      <a data-source target="_blank" rel="noopener noreferrer">信望爱 ↗</a>
      <a data-simple target="_blank" rel="noopener noreferrer">YouVersion ↗</a>
      <a data-lab>在读经台对读 ↗</a>
      <small>站内经文 · <a href="https://ebible.org/bible/details.php?id=cmn-cu89s" target="_blank" rel="noopener noreferrer">eBible 公版来源</a></small>
    </div>`;
  panel.hidden = true;
  document.body.append(panel);
  heading = panel.querySelector('h2');
  closeButton = panel.querySelector('.scripture-header button');
  ranges = panel.querySelector('label');
  selector = panel.querySelector('select');
  verses = panel.querySelector('.scripture-local');
  source = panel.querySelector('[data-source]');
  simple = panel.querySelector('[data-simple]');
  status = panel.querySelector('.scripture-status');
  retry = panel.querySelector('.scripture-retry');
  selector.addEventListener('change', () => load(segments[Number(selector.value)]));
  retry.addEventListener('click', () => load(segments[Number(selector.value)]));
  closeButton.addEventListener('click', () => close(true));
}

function getBook(code) {
  if (!openBooks.has(code)) {
    const url = new URL(`./scripture-cuv/${code}.json`, import.meta.url);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6500);
    const task = fetch(url, {signal: controller.signal}).then(response => {
      if (!response.ok) throw new Error('经文数据不可用');
      return response.json();
    }).catch(error => {
      openBooks.delete(code);
      throw error;
    }).finally(() => clearTimeout(timeout));
    openBooks.set(code, task);
  }
  return openBooks.get(code);
}

async function load(segment) {
  const token = {};
  reading = token;
  source.href = segment.licensed;
  simple.href = segment.simplified;
  const lab = new URL('../reading-lab.html', import.meta.url);
  lab.searchParams.set('left', heading.textContent);
  lab.hash = 'passages';
  panel.querySelector('[data-lab]').href = lab;
  status.textContent = '正在打开站内经文…';
  status.hidden = false;
  retry.hidden = true;
  verses.hidden = true;
  verses.replaceChildren();
  requestPosition();
  try {
    const book = await getBook(segment.code);
    if (token !== reading) return;
    const chapter = book[segment.chapter];
    if (!chapter) throw new Error('章节未收录');
    const fragment = document.createDocumentFragment();
    const rows = Object.entries(chapter).sort(([a], [b]) => parseInt(a, 10) - parseInt(b, 10));
    for (const [number, text] of rows) {
      const [start, end = start] = number.split('-').map(Number);
      if (end < segment.first || (segment.last && start > segment.last)) continue;
      const verse = document.createElement('li');
      const marker = document.createElement('span');
      marker.textContent = number;
      verse.append(marker, document.createTextNode(text));
      fragment.append(verse);
    }
    if (!fragment.firstChild) {
      status.textContent = '此节号在站内公版的本章中未列出。可用下方入口查看修订版。';
      requestPosition();
      return;
    }
    verses.append(fragment);
    verses.hidden = false;
    verses.scrollTop = 0;
    status.hidden = true;
  } catch {
    if (token !== reading) return;
    status.textContent = '站内经文暂未加载。可重试，或打开下方的修订版。';
    retry.hidden = false;
  }
  requestPosition();
}

function close(restoreFocus = false) {
  if (!active) return;
  const previousAnchor = active;
  active = null;
  reading = null;
  panel.hidden = true;
  verses.replaceChildren();
  previousAnchor.setAttribute('aria-expanded', 'false');
  if (restoreFocus && previousAnchor.isConnected) previousAnchor.focus({preventScroll:true});
}

function position() {
  requested = false;
  if (!active) return;
  const box = active.getBoundingClientRect();
  const width = document.documentElement.clientWidth;
  const height = document.documentElement.clientHeight;
  if (box.bottom < 0 || box.top > height || !active.getClientRects().length) return close();
  const margin = width < 570 ? 10 : 18;
  const readerWidth = Math.min(width - 2 * margin, 440);
  panel.style.width = readerWidth + 'px';
  panel.style.left = Math.max(margin, Math.min(box.left, width - readerWidth - margin)) + 'px';
  const gap = 9;
  const above = Math.max(0, box.top - gap - margin);
  const below = Math.max(0, height - box.bottom - gap - margin);
  const naturalHeight = panel.scrollHeight + panel.offsetHeight - panel.clientHeight;
  const placeBelow = naturalHeight <= below || (naturalHeight > above && below >= above);
  const available = placeBelow ? below : above;
  panel.style.maxHeight = available + 'px';
  panel.style.top = (placeBelow ? box.bottom + gap : box.top - gap - Math.min(naturalHeight, available)) + 'px';
}

function requestPosition() {
  if (active && !requested) {
    requested = true;
    requestAnimationFrame(position);
  }
}

createReader();
queue(root);
root.addEventListener('toggle',event=>{
  const disclosure=event.target;
  if(disclosure instanceof HTMLDetailsElement&&disclosure.open)queue(disclosure);
},true);
new MutationObserver(records => {
  for (const record of records) {
    if (record.target.closest?.(ignore)) continue;
    for (const added of record.addedNodes) queue(added);
  }
  if (active && !active.isConnected) close();
}).observe(root, {childList:true, subtree:true});
document.addEventListener('toggle', requestPosition, true);
document.addEventListener('click', event => {
  const link = event.target.closest('a.scripture-cite');
  if (!link || !references.has(link)) {
    if (active && !panel.contains(event.target)) close();
    return;
  }
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || getSelection()?.toString().trim()) return;
  event.preventDefault();
  const toggling = active === link;
  close();
  if (toggling) return;
  active = link;
  const container = link.closest('dialog[open]') || document.body;
  if (panel.parentElement !== container) container.append(panel);
  segments = references.get(link);
  link.setAttribute('aria-expanded', 'true');
  heading.textContent = link.textContent.trim();
  selector.replaceChildren(...segments.map((segment, i) => new Option(segment.label, i)));
  ranges.hidden = segments.length < 2;
  panel.hidden = false;
  load(segments[0]);
  position();
  if (event.detail === 0) closeButton.focus({preventScroll:true});
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && active) {
    event.preventDefault();
    close(true);
  }
});
window.addEventListener('resize', requestPosition, {passive:true});
window.addEventListener('scroll', requestPosition, {passive:true, capture:true});
