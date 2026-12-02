import {readFile, writeFile, readdir} from 'node:fs/promises';
import {esc} from './study-shell.mjs';
import {icon} from './icons.mjs';

const {books,groups} = JSON.parse(await readFile('assets/books.json','utf8'));
const depth = (await readFile('data/book-depth-v15.tsv','utf8')).trim().split(/\r?\n/).map(row=>row.split('|'));
const files = await readdir('books');
const number = i => String(i+1).padStart(2,'0');
const url = i => 'books/' + files.find(file=>file.startsWith(number(i)+'-'));
const rows = groups.map(group=>({ ...group, books:books.flatMap((book,i)=>book.group===group.id?[{...book,i}]:[]) }));
const studyLinks = {
  torah:'pentateuch',history:'historical-books',wisdom:'wisdom-books',major:'prophets',minor:'prophets',
  gospels:'gospels',acts:'nt-history',paul:'epistles',general:'epistles',revelation:'book-relations',
};
const card = (b,g) => `<article class="book-card library-book" id="book-${number(b.i)}" data-group="${g.id}" data-testament="${g.testament}"
  data-search="${esc([b.name,b.english,b.core,b.why,depth[b.i][7],...(b.tags||[])].join(' ').toLowerCase())}" style="--book-color:${g.color}">
  <div class="library-book-copy"><h3><a href="${url(b.i)}" data-reading-book="${b.i+1}">${esc(b.name)} ${icon('arrow')}</a></h3><p class="library-core">${esc(b.core)}</p></div>
  <div class="library-book-side"><small data-scripture-ignore>${b.chapters} 章</small><button type="button" class="save-book" data-save-book="${b.i+1}" aria-label="收藏${esc(b.name)}" aria-pressed="false">${icon('mark')}</button></div></article>`;
const side = `<aside class="book-side library-side"><button class="book-toc-toggle" type="button" aria-controls="bookToc" aria-expanded="true">目录</button>
  <nav id="bookToc" class="book-toc" aria-label="书卷目录" data-curated-outline><a href="#books">查找书卷</a>
  ${['旧约','新约'].map((name,i)=>`<details class="toc-branch"><summary>${name} · ${i===0?39:27} 卷</summary>${rows.filter(g=>g.testament===name).map(g=>`<a href="#${g.id}">${esc(g.name)}</a>`).join('')}</details>`).join('')}
  </nav></aside>`;
const topics = [
  ['story','reading-routes.html','跨卷研读','从一个问题出发，连读三站经文，最后试着复述。'],
  ['compass','geography.html','地理与历史','把迁徙、被掳归回和宣教放回实际地点。'],
  ['scales','doctrine.html','律法与救恩','分清基督所成就的义、信心的领受和顺服的果子。'],
  ['mark','creeds.html','信经读本','读三份原文，按段落背诵与核对。'],
];

const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="atlas-version" content="2.0.0"><meta name="description" content="循救赎历史研读整本圣经，查阅66卷书、古代地图、圣约与欧陆改革宗信条。"><title>整本圣经研读 · GTstudy v2.0</title>
<script src="assets/theme-init.js"></script><link rel="stylesheet" href="assets/reader.css"><link rel="stylesheet" href="assets/experience.css"><link rel="stylesheet" href="assets/book-reader.css"></head>
<body class="home-v2"><a class="skip-link" href="#main">跳至正文</a><div class="reading-progress" aria-hidden="true"><i id="readProgress"></i></div>
<div class="book-shell">${side}<main class="book-reader library-main" id="main">
  <header class="library-intro welcome">
    <div class="welcome-copy"><p class="welcome-kicker">欧陆改革宗研读</p><h1>整本圣经研读</h1><p>从创造、应许到基督的成全。先理清救赎的主线，再读每卷书的处境与论证。</p>
      <div class="welcome-actions"><a class="primary-action" href="overview.html">读救赎主线 ${icon('arrow')}</a><a class="secondary-action" href="#books">查阅 66 卷</a><a id="continueReading" hidden>继续上次阅读</a></div></div>
    <figure><img src="assets/hero-redemptive-panorama.webp" width="1400" height="788" alt="书卷、旷野和复活清晨的艺术示意" fetchpriority="high" decoding="async"></figure>
  </header>
  <section id="study-topics" class="welcome-topics" aria-label="常用专题">${topics.map(([kind,href,title,copy])=>`<a href="${href}"><span class="topic-icon">${icon(kind)}</span><div><h2>${title}</h2><p>${copy}</p></div>${icon('arrow')}</a>`).join('')}</section>
  <section id="books" class="library-controls"><h2>圣经 66 卷</h2><div class="book-search-row"><label for="bookSearch">${icon('search')} <input type="search" id="bookSearch" placeholder="输入书名或主题" autocomplete="off"></label><output id="libraryCount" role="status">66 / 66 卷</output></div>
    <div class="library-filter" aria-label="书卷筛选"><button type="button" data-library-filter="all" aria-pressed="true">全部</button><button type="button" data-library-filter="旧约" aria-pressed="false">旧约</button><button type="button" data-library-filter="新约" aria-pressed="false">新约</button><button type="button" data-library-filter="saved" aria-pressed="false">收藏</button><button type="button" id="libraryReset" hidden>清除筛选</button><button type="button" id="libraryCompact" aria-pressed="false">只看书名</button></div>
  </section>
  <p id="libraryEmpty" hidden>没有匹配的书卷。</p>
  ${rows.map(g=>`<section class="library-group" id="${g.id}"><header><div><h2>${esc(g.name)} <small>${g.books.length} 卷</small></h2></div><a href="${studyLinks[g.id]}.html">本组对读 ${icon('arrow')}</a></header><div class="library-grid">${g.books.map(b=>card(b,g)).join('')}</div></section>`).join('')}
  <footer class="library-footer"><a href="panorama.html">新旧约全景读本</a><a href="study-paths.html">全部专题</a><a href="confessions.html">改革宗信条与原文</a></footer>
</main></div><div class="reader-settings"><button id="bookTop" type="button" aria-label="返回顶部">↑</button></div>
<script src="assets/experience.js" defer></script><script src="assets/book-reader.js" defer></script><script src="assets/library-v2.js" defer></script></body></html>`;
await writeFile('index.html',html);
