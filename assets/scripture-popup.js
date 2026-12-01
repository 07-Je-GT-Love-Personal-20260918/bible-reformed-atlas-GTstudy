import {findScriptures, readingSegments, scriptureBooks} from './scripture-references.js';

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

let active, panel, heading, closeButton, ranges, selector, pages, source, simple, status;
let segments, frame, timeout, requested = false;

function createReader() {
  panel = document.createElement('aside');
  panel.id = 'scripture-reader';
  panel.className = 'scripture-reader';
  panel.setAttribute('aria-labelledby', 'scripture-title');
  panel.innerHTML = `
    <div class="scripture-header">
      <div><p>和合本修订版 · 2010</p><h2 id="scripture-title"></h2></div>
      <button type="button" aria-label="关闭经文">×</button>
    </div>
    <label class="scripture-ranges">经文段落 <select></select></label>
    <p class="scripture-status" role="status" hidden></p>
    <div class="scripture-frame"></div>
    <div class="scripture-sources">
      <a data-simple target="_blank" rel="noopener noreferrer">YouVersion 原文 ↗</a>
      <a data-source target="_blank" rel="noopener noreferrer">阅读器原页 ↗</a>
      <small>简体 · 信望爱 / 香港圣经公会授权</small>
    </div>`;
  panel.hidden = true;
  document.body.append(panel);
  heading = panel.querySelector('h2');
  closeButton = panel.querySelector('button');
  ranges = panel.querySelector('label');
  selector = panel.querySelector('select');
  pages = panel.querySelector('.scripture-frame');
  source = panel.querySelector('[data-source]');
  simple = panel.querySelector('[data-simple]');
  status = panel.querySelector('.scripture-status');
  selector.addEventListener('change', () => load(segments[Number(selector.value)]));
  closeButton.addEventListener('click', () => close(true));
}

function load(segment) {
  clearTimeout(timeout);
  source.href = segment.licensed;
  simple.href = segment.simplified;
  status.textContent = '正在打开原文…';
  status.hidden = false;
  const view = document.createElement('iframe');
  frame = view;
  view.title = `${heading.textContent} · ${segment.label} · 和合本修订版 2010`;
  view.referrerPolicy = 'no-referrer';
  view.sandbox = 'allow-same-origin';
  if (segment.compact) view.className = 'scripture-single';
  view.addEventListener('load', () => {
    if (view !== frame) return;
    clearTimeout(timeout);
    status.hidden = true;
    requestPosition();
  }, {once:true});
  view.src = segment.licensed;
  pages.replaceChildren(view);
  timeout = setTimeout(() => {
    status.textContent = '阅读器响应较慢，可从下方入口打开原文。';
    requestPosition();
  }, 6500);
  requestPosition();
}

function close(restoreFocus = false) {
  if (!active) return;
  const previousAnchor = active;
  active = null;
  clearTimeout(timeout);
  panel.hidden = true;
  frame = null;
  pages.replaceChildren();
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
  const panelHeight = panel.offsetHeight;
  const below = box.bottom + 9;
  const above = box.top - panelHeight - 9;
  let top = below + panelHeight <= height - margin ? below : above;
  if (top < margin) top = box.top >= height / 2 ? margin : Math.max(margin, height - panelHeight - margin);
  panel.style.top = top + 'px';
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
  if (event.key === 'Escape') close(true);
});
window.addEventListener('resize', requestPosition, {passive:true});
window.addEventListener('scroll', requestPosition, {passive:true, capture:true});
