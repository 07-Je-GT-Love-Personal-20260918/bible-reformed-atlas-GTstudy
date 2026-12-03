import {readFile, writeFile, readdir} from 'node:fs/promises';
import {esc} from './study-shell.mjs';
import {icon} from './icons.mjs';
import {siteDirectory} from './site-directory.mjs';

const {books,groups} = JSON.parse(await readFile('assets/books.json','utf8'));
const depth = (await readFile('data/book-depth-v15.tsv','utf8')).trim().split(/\r?\n/).map(row=>row.split('|'));
const contexts = JSON.parse(await readFile('data/book-context.json','utf8'));
const mnemonics = JSON.parse(await readFile('data/book-mnemonics.json','utf8'));
const files = await readdir('books');
if (mnemonics.length !== books.length) throw new Error('Missing book mnemonics');
const number = i => String(i+1).padStart(2,'0');
const url = i => 'books/' + files.find(file=>file.startsWith(number(i)+'-'));
const rows = groups.map(group=>({ ...group, books:books.flatMap((book,i)=>book.group===group.id?[{...book,i}]:[]) }));
const studyLinks = {
  torah:'pentateuch',history:'historical-books',wisdom:'wisdom-books',major:'prophets',minor:'prophets',
  gospels:'gospels',acts:'nt-history',paul:'epistles',general:'epistles',revelation:'book-relations',
};
const bookIcons = {torah:'scroll',history:'house',wisdom:'music',major:'flame',minor:'lamp',gospels:'cross',acts:'compass',paul:'letter',general:'book',revelation:'sunrise'};
const card = (b,g) => {
  const id = number(b.i);
  const context = contexts[b.i];
  const [symbol,memory] = mnemonics[b.i];
  const [,part1,explain1,part2,explain2,part3,explain3,question] = depth[b.i];
  const stages = [[part1,explain1],[part2,explain2],[part3,explain3]];
  const stageCards = stages.map(([heading]) => {
    const [chapters, title] = heading.split(' · ', 2);
    return title ? `<li><small>${esc(chapters)}</small><strong>${esc(title)}</strong></li>` : `<li><strong>${esc(heading)}</strong></li>`;
  }).join('');
  const href = url(b.i);
  return `<article class="book-card library-book" id="book-${id}" data-group="${g.id}" data-testament="${g.testament}"
    data-search="${esc([b.name,b.english,b.core,b.why,context.era,question,...b.tags].join(' ').toLowerCase())}" style="--book-color:${g.color}">
    <header class="library-name-row">
      <h3><a href="${href}" data-reading-book="${b.i+1}">${esc(b.name)}</a> <span class="book-mnemonic" role="img" aria-label="${esc(memory)}" title="${esc(memory)}">${symbol}</span></h3>
      <p class="library-era">${icon('compass')} ${esc(context.era)}</p>
      <div class="library-book-side"><small data-scripture-ignore>${b.chapters} 章</small><button type="button" class="save-book" data-save-book="${b.i+1}" aria-label="收藏${esc(b.name)}" aria-pressed="false">${icon('mark')}</button><button type="button" class="library-preview" data-preview="${id}" aria-haspopup="dialog" aria-label="${esc(b.name)}卷内概览" hidden>${icon('layers')} 概览</button></div>
    </header>
    <div class="library-overview">
      <div class="library-synthesis">
        <p class="library-core">${esc(b.core)}</p>
        <div class="library-purpose" id="book-${id}-purpose"><h4>${icon('notes')} 为何写</h4><p>${esc(b.why)}</p></div>
      </div>
      <div class="library-reading-row">
        <div class="library-structure" id="book-${id}-structure"><h4>${icon('story')} 三段结构</h4><ol>${stageCards}</ol></div>
        <div class="library-evidence" id="book-${id}-verses"><h4>${icon('book')} 关键经文</h4><p class="reference">${esc(context.refs)}</p></div>
      </div>
    </div>
    <template id="summary-${id}">
      <p class="preview-era">${icon('compass')} ${esc(context.era)} · ${b.chapters} 章</p>
      <h2>${esc(b.name)} <span class="book-mnemonic" role="img" aria-label="${esc(memory)}" title="${esc(memory)}">${symbol}</span></h2>
      <p class="preview-thesis">${esc(context.argument)}</p>
      <div class="preview-grid">
        <section><h3>${icon('compass')} 历史与处境</h3><p>${esc(context.context)}</p></section>
        <section><h3>${icon('layers')} 各段怎样推进</h3><ol>${stages.map(([heading,explanation])=>`<li><strong>${esc(heading)}</strong><p>${esc(explanation)}</p></li>`).join('')}</ol></section>
        <section><h3>${icon('cross')} 基督与救赎主线</h3><p>${esc(b.christ)}</p></section>
        <section><h3>${icon('lamp')} 难点与研读问题</h3><p>${esc(context.caution)}</p><p class="reference">${esc(context.refs)}</p><p>${esc(question)}</p></section>
      </div>
      <a class="button" href="${href}" data-reading-book="${b.i+1}">打开逐卷精读 ${icon('arrow')}</a>
    </template></article>`;
};
const tools = `<div class="book-search-row"><label for="bookSearch">${icon('search')} <input type="search" id="bookSearch" placeholder="输入书名或主题" aria-label="查找书卷" autocomplete="off"></label><output id="libraryCount" role="status">66 / 66 卷</output></div>
    <div class="library-filter" aria-label="书卷筛选"><button type="button" data-library-filter="all" aria-pressed="true">全部</button><button type="button" data-library-filter="旧约" aria-pressed="false">旧约</button><button type="button" data-library-filter="新约" aria-pressed="false">新约</button><button type="button" data-library-filter="saved" aria-pressed="false">收藏</button><button type="button" id="libraryReset" hidden>清除筛选</button><button type="button" id="libraryCompact" aria-pressed="false">只看书名</button></div>`;
const localDirectory = `<details class="directory-shelf"><summary>66 卷书架</summary><div class="home-directory-tools">${tools}
    <a id="continueReading" hidden>继续上次阅读</a></div>
    <nav id="homeBookToc" aria-label="书卷分卷目录">${['旧约','新约'].map(name=>`<details><summary>${name}</summary>
      ${rows.filter(g=>g.testament===name).map(g=>`<details><summary>${icon(bookIcons[g.id])} ${esc(g.name)}</summary><div class="directory-books">
        <a href="#${g.id}">全组</a>${g.books.map(b=>`<a href="#book-${number(b.i)}">${esc(b.name)}</a>`).join('')}
      </div></details>`).join('')}</details>`).join('')}</nav></details>
    <div class="directory-actions"><button type="button" id="atlasNotes">${icon('notes')} 主题与笔记</button><button type="button" id="atlasFocus" aria-pressed="false">${icon('focus')} 专注阅读</button></div>`;
const directory = siteDirectory('', localDirectory);
const topics = [
  ['scales','doctrine.html','理解律法与救恩','区分因信称义、成圣与感恩顺服。','story'],
  ['layers','reading-lab.html','并排对读经文','循会幕到圣城读五个转折，可存成单文件。','lab'],
  ['compass','geography.html#live-map','把经文放回地图','跟随迁徙、归回与宣教的地点。','map'],
  ['mark','creeds.html','背三份信经','原文、遮挡与逐段揭示。','creed'],
];
const story = [
  ['sunrise','创造与背约','creation'],
  ['scroll','应许给万族','promise'],
  ['flame','拯救与立约','exodus'],
  ['crown','王国与归回','kingdoms'],
  ['cross','基督成全','christ'],
  ['compass','见证到万民','mission'],
];

const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="atlas-version" content="2.0.0"><meta name="description" content="循救赎历史研读整本圣经，查阅66卷书、古代地图、圣约与欧陆改革宗信条。"><title>整本圣经研读 · GTstudy v2.0</title>
<script src="assets/theme-init.js"></script><link rel="stylesheet" href="assets/reader.css"><link rel="stylesheet" href="assets/experience.css"><link rel="stylesheet" href="assets/book-reader.css"></head>
<body class="home-v2"><a class="skip-link" href="#main">跳至正文</a><div class="reading-progress" aria-hidden="true"><i id="readProgress"></i></div>
${directory}<main class="book-reader library-main" id="main">
<h1 class="home-sr">圣经 66 卷概览</h1>
<div id="books" aria-label="圣经 66 卷">
  <p id="libraryEmpty" hidden>没有匹配的书卷。</p>
  ${rows.map(g=>`<section class="library-group" id="${g.id}"><header><h2>${icon(bookIcons[g.id])} ${esc(g.name)} <small>${g.books.length} 卷</small></h2><a href="${studyLinks[g.id]}.html">本组对读 ${icon('arrow')}</a></header><div class="library-grid">${g.books.map(b=>card(b,g)).join('')}</div></section>`).join('')}
</div>
<dialog class="library-dialog" id="libraryPreview" aria-labelledby="preview-title"><form method="dialog" class="preview-dismiss"><button value="close" aria-label="关闭卷内概览">×</button></form><div id="previewBody"></div></dialog>
<section id="study-topics" class="home-start" aria-labelledby="start-title">
  <header class="library-intro welcome">
    <div class="welcome-copy"><h2 id="start-title">救赎历史与专题</h2><p>神怎样使背约的人重新与祂同住？</p>
      <div class="welcome-actions"><a class="primary-action" href="overview.html">读救赎主线 ${icon('arrow')}</a></div></div>
    <figure><img src="assets/hero-redemptive-panorama.webp" width="1400" height="788" alt="书卷、旷野和复活清晨的艺术示意" loading="lazy" decoding="async"></figure>
  </header>
  <nav class="home-sequence" aria-label="救赎历史六个转折">${story.map(([symbol,label,id])=>`<a href="overview.html#journey-${id}">${icon(symbol)}<span>${label}</span></a>`).join('')}</nav>
  <div class="welcome-topics">${topics.map(([kind,href,title,copy,tone])=>`<a href="${href}" data-tone="${tone}"><span class="topic-icon">${icon(kind)}</span><div><h3>${title}</h3><p>${copy}</p></div>${icon('arrow')}</a>`).join('')}</div>
</section>
<footer class="library-footer"><a href="panorama.html">新旧约全景读本</a><a href="reading-routes.html">跨卷研读路线</a><a href="study-paths.html">专题目录</a><a href="confessions.html">改革宗信条与原文</a></footer>
</main><div class="reader-settings" hidden></div>
<script src="assets/experience.js" defer></script><script src="assets/book-reader.js" defer></script><script src="assets/library-v2.js" defer></script></body></html>`;
await writeFile('index.html',html);
