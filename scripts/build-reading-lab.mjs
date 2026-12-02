import {readFile, writeFile} from 'node:fs/promises';
import {esc} from './study-shell.mjs';
import {findScriptures, readingSegments} from '../assets/scripture-references.js';

const read = (file) => readFile(file, 'utf8');
const [lab, sourceIndex, geo, basemap, styling, references, actions, pkg] = await Promise.all([
  read('data/reading-lab.json').then(JSON.parse),
  read('assets/scripture-cuv/source.json').then(JSON.parse),
  read('data/geo-scenes.json').then(JSON.parse),
  read('data/geo-basemap.json').then(JSON.parse),
  read('assets/reading-lab.css'),
  read('assets/scripture-references.js'),
  read('assets/reading-lab.js'),
  read('package.json').then(JSON.parse),
]);

const books = Object.fromEntries(await Promise.all(Object.keys(sourceIndex.books).map(async code =>
  [code, JSON.parse(await read(`assets/scripture-cuv/${code}.json`))]
)));
const mapScenes = Object.fromEntries(geo.map(({id, places}) => [id, places]));
for (const entry of lab) {
  if (!mapScenes[entry.scene]) throw new Error('Unknown lab scene: ' + entry.scene);
  for (const ref of [entry.left, entry.right]) {
    const ranges = findScriptures(ref).flatMap(readingSegments);
    if (!ranges.length || ranges.some(range => !books[range.code][range.chapter])) {
      throw new Error('Lab verse missing: ' + ref);
    }
  }
}
const shapes = {
  tent: 'M2 19h20M5 19l7-14 7 14m-11 0 4-8 4 8',
  house: 'M3 8l9-5 9 5M4 9h16m-15 9h14m-16 3h18M7 10v7m5-7v7m5-7v7',
  path: 'M4 18h5a3 3 0 0 0 3-3V9a3 3 0 0 1 3-3h5m-4-4 4 4-4 4',
  cross: 'M12 3v18M5.5 9.5h13',
  city: 'M3 21V8l4-2v4l5-4v4l5-4v4l4-2v13zM9 21v-4h6v4',
};
const json = value => JSON.stringify(value).replaceAll('<','\\u003c');
const card = (step, i) => `<button type="button" class="station" data-key="${step.id}" aria-pressed="${i === 0}">
<svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true"><path d="${shapes[step.shape]}" /></svg>
<span>${esc(step.label)}</span><small>${esc(step.date)}</small></button>`;
const forms = [['left','左栏经文',lab[0].left], ['right','右栏经文',lab[0].right]].map(([side,label,ref]) =>
  `<article class="passage"><form data-passage="${side}">
  <label for="ref-${side}">${label}</label><div class="lookup"><input id="ref-${side}" value="${esc(ref)}" autocomplete="off" autocapitalize="off" maxlength="100" required><button type="submit">打开</button></div>
  </form><div id="body-${side}" class="verse-body" role="region" aria-label="${label}正文" tabindex="0"></div><div id="links-${side}" class="version-links" hidden></div></article>`
).join('');
const html = `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="atlas-version" content="${pkg.version}"><meta name="description" content="单文件经文对读与圣约研读，可在断网时打开。">
<title>圣约读经台 · GTstudy</title><style>${styling}</style></head>
<body>
<a class="skip" href="#lesson">跳至经文对读</a>
<header class="lab-header"><a href="https://07-je-gt-love-personal-20260918.github.io/bible-reformed-atlas-GTstudy/">GTstudy</a>
<nav aria-label="页内导航"><a href="#timeline">时间线</a><a href="#passages">对读</a><a href="#map">地图</a><a href="#recall">复述</a></nav>
<button type="button" id="theme" aria-pressed="false">夜读</button></header>
<main>
  <header class="lab-hero">
    <h1>圣约读经台</h1>
    <p>从旷野的会幕到新耶路撒冷，追踪圣洁的神怎样与祂的百姓同住。</p>
    <a id="download" href="reading-lab.html" download="GTstudy-圣约读经台.html">下载单文件</a><small>保存后可直接用浏览器打开。地图与公版经文均在文件内。</small>
  </header>
  <section id="timeline"><h2>同住的五个转折</h2>
    <div class="stations" aria-label="研读场景">${lab.map(card).join('')}</div>
  </section>
  <section id="lesson" aria-labelledby="question">
    <div class="lesson-head"><p class="lesson-era" id="era">${esc(lab[0].date)}</p><h2 id="question">${esc(lab[0].question)}</h2>
    <p class="key-point" id="point">${esc(lab[0].point)}</p></div>
    <div class="lab-workspace">
      <section id="passages" aria-labelledby="passage-title">
        <h3 id="passage-title">经文对读 <small>公版简体《新标点和合本》</small></h3>
        <div class="passages">${forms}</div><p class="lookup-help">可更换任一栏经文。例：约1:14–18、罗8:31–9:5。</p>
      </section>
      <section id="map" aria-labelledby="map-title">
        <h3 id="map-title">把经文放回地点</h3>
        <div class="lab-map">
          <svg id="lab-map" viewBox="36900 25200 2500 1600" role="img" aria-label="历史地点区域地图">
            <path class="land" d="${basemap.paths.land}" fill-rule="evenodd"/><path class="water" d="${basemap.paths.lakes}"/><path class="river" d="${basemap.paths.rivers}"/>
            <polyline id="lab-trail"/><g id="lab-pins"></g>
          </svg>
          <span class="north" aria-hidden="true">↑ 北</span>
        </div>
        <p class="place-list" id="places"></p>
        <p class="context" id="context">${esc(lab[0].history)}</p>
        <a id="live-map" href="https://07-je-gt-love-personal-20260918.github.io/bible-reformed-atlas-GTstudy/geography.html?scene=exodus#live-map">联网对照现代地图 ↗</a>
      </section>
    </div>
    <p class="analysis" id="analysis">${esc(lab[0].contrast)}</p>
    <section id="recall"><h3>先自己说一遍</h3><details><summary>${esc(lab[0].recall)}</summary><p>${esc(lab[0].answer)}</p></details></section>
  </section>
  <section id="discernment" class="lab-discern">
    <h2>分清四个容易混淆的地方</h2>
    <div class="lab-matrix" role="region" tabindex="0" aria-label="读经辨析表">
      <table><thead><tr><th scope="col">问题</th><th scope="col">经文证据</th><th scope="col">读出什么？</th></tr></thead>
      <tbody>
        <tr><th scope="row">神在哪里？</th><td><a href="#passages" data-verse="王上8:27–30">王上8:27–30</a></td><td>天地容不下神。祂借着立名，应许垂听百姓向祂的祷告。圣殿是祂主动赐下的相遇之处。</td></tr>
        <tr><th scope="row">有殿就有保障吗？</th><td><a href="#passages" data-verse="耶7:1–11">耶7:1–11</a></td><td>耶利米把敬拜和公义放在一处。口中称圣殿为保障，却欺压邻舍，是借神的礼仪掩盖破坏圣约的生活。</td></tr>
        <tr><th scope="row">献祭如何有效？</th><td><a href="#passages" data-verse="来10:1–14">来10:1–14</a></td><td>律法下的祭礼指向将来；基督一次献上自己。信徒亲近神所凭的是这位中保和祂成就的献祭。</td></tr>
        <tr><th scope="row">新约教会现在哪里？</th><td><a href="#passages" data-verse="弗2:13–22">弗2:13–22</a></td><td>基督拆去隔绝，两下同在一位圣灵里进到父面前。神将人建造为祂的居所，合一是十字架所带来的果效。</td></tr>
      </tbody></table>
    </div>
  </section>
  <footer><details><summary>原文与历史出处</summary><ul>
    <li>站内简体经文：<a href="https://ebible.org/bible/details.php?id=cmn-cu89s">eBible 公版《新标点和合本》</a>。每栏下方另有 2010 《和合本修订版》的授权阅读入口。</li>
    <li>史地：<a href="https://www.naturalearthdata.com/downloads/50m-physical-vectors/">Natural Earth</a>、<a href="https://www.metmuseum.org/art/collection/search/786829">大都会艺术博物馆的所罗门圣殿复原模型</a>、<a href="https://www.metmuseum.org/essays/the-achaemenid-persian-empire-550-330-b-c">波斯帝国史</a>。地图连线为地点示意。</li>
    <li>认信核对：<a href="https://ccifellowship.org/books/book-of-praise/confessions/heidelberg-catechism">海德堡要理问答第 31、49 问</a>、<a href="https://www.ccifellowship.org/index.php/books/book-of-praise/confessions/the-belgic-confession">比利时信条第 21、25–26 条</a>。</li>
  </ul></details><small>GTstudy v${pkg.version}</small></footer>
</main>
<script type="application/json" id="lab-cases">${json(lab)}</script>
<script type="application/json" id="lab-locations">${json(mapScenes)}</script>
<script type="application/json" id="lab-bible">${json(books)}</script>
<script>(() => {'use strict';\n${references.replace(/^export /gm,'')}\n${actions}\n})();</script>
</body></html>`;
await writeFile('dist/reading-lab.html', html);
console.log(`Single-file reading lab built (${Buffer.byteLength(html).toLocaleString('en')} bytes).`);