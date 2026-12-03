import {readFile, writeFile} from 'node:fs/promises';
import {esc, studyPage} from './study-shell.mjs';
import {icon} from './icons.mjs';

const routes = JSON.parse(await readFile('data/reading-routes.json', 'utf8'));

const link = ([label, href]) => `<a href="${esc(href)}">${esc(label)} ${icon('arrow')}</a>`;

const index = `<section class="route-index" aria-label="选择研读路线">
  <div class="route-chooser">
    ${routes.map(route => `<a class="route-choice" href="#${route.id}" data-tone="${route.theme}">
      <span class="route-icon">${icon(route.icon)}</span>
      <span><strong>${esc(route.category)}</strong><small>${esc(route.question)}</small></span>
      ${icon('arrow')}
    </a>`).join('')}
  </div>
  <output class="route-progress" id="routeProgress" hidden></output>
</section>`;

const councils = `<details class="route-context route-councils">
  <summary>${icon('compass')} 两次会议的地点</summary>
  <figure>
    <svg viewBox="0 0 410 158" role="img" aria-label="方位示意：君士坦丁堡在尼西亚西北方，两城分处马尔马拉海两侧" width="410" height="158">
      <rect x="1" y="1" width="408" height="156" rx="13" fill="var(--paper)" stroke="var(--line)"/>
      <path d="M100 61c49 6 61-9 123 1 53 9 38 31 103 26-39 9-29 36-89 27-59-8-96-25-137-38z" fill="var(--blue)" opacity=".17"/>
      <text x="185" y="92" fill="var(--blue)" font-size="14">马尔马拉海</text>
      <path d="M122 49l164 72" stroke="var(--route-tone)" stroke-dasharray="3 6" fill="none"/>
      <circle cx="122" cy="49" r="5" fill="var(--route-tone)"/>
      <circle cx="286" cy="121" r="5" fill="var(--route-tone)"/>
      <text x="115" y="35" fill="var(--ink)" font-size="14" text-anchor="middle">君士坦丁堡 · 381 年</text>
      <text x="274" y="143" fill="var(--ink)" font-size="14" text-anchor="middle">尼西亚 · 325 年</text>
      <path d="M376 49V26m-5 5 5-5 5 5" fill="none" stroke="var(--muted)" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="376" y="19" fill="var(--muted)" text-anchor="middle" font-size="11">北</text>
    </svg>
    <figcaption>按两城相对方位绘制。虚线连接会址，海岸为概略示意。</figcaption>
  </figure>
  <div class="route-links" aria-label="对照现代底图">
    ${link(['伊兹尼克 · OpenStreetMap', 'https://www.openstreetmap.org/?mlat=40.43&mlon=29.72#map=13/40.43/29.72'])}
    ${link(['伊斯坦布尔 · Google 地图', 'https://www.google.com/maps/search/?api=1&query=41.009%2C28.978'])}
  </div>
</details>`;

function renderStop(stop, routeId, index) {
  return `<li class="route-stop">
    <span class="route-dot" aria-hidden="true">${index + 1}</span>
    <div class="route-stop-copy">
      <p class="route-meta"><span>${esc(stop.era)}</span><span>${icon('compass')}${esc(stop.place)}</span></p>
      <h3 id="${routeId}-${index + 1}">${esc(stop.heading)}</h3>
      <p class="route-reference">${esc(stop.reference)}</p>
      <p>${esc(stop.text)}</p>
      <details class="route-context">
        <summary>${icon('compass')} 历史与文化</summary>
        <p>${esc(stop.context)}</p>
      </details>${routeId === 'son' && index === 2 ? councils : ''}
      <div class="route-links">${stop.links.map(link).join('')}</div>
    </div>
  </li>`;
}

function renderRoute(route) {
  return `<section class="chapter route-lesson" id="${route.id}" data-tone="${route.theme}">
    <header class="route-section-heading">
      <span class="route-icon">${icon(route.icon)}</span>
      <div><p class="route-category">${esc(route.category)}</p><h2>${esc(route.question)}</h2></div>
    </header>
    <p class="route-answer"><strong>${esc(route.answer)}</strong></p>
    <nav class="evidence-flow" aria-label="本路线证据线">
      ${route.thread.map((label, i) => `<a href="#${route.id}-${i + 1}"><span>${String(i + 1).padStart(2, '0')}</span><strong>${esc(label)}</strong></a>`).join('')}
    </nav>
    <ol class="route-rail" aria-label="研读节点">${route.stops.map((stop, i) => renderStop(stop, route.id, i)).join('')}</ol>
    <aside class="route-synthesis"><strong>连起来看</strong><p>${esc(route.contrast)}</p></aside>
    <div class="route-practice">
      <h3>合上正文，自己说一遍</h3>
      <ol>${route.recall.map(([question, answer]) => `<li><details>
        <summary>${esc(question)}</summary><p>${esc(answer)}</p>
      </details></li>`).join('')}</ol>
      <button class="route-complete" type="button" data-route-complete="${route.id}" aria-pressed="false" hidden>标记已复述</button>
    </div>
  </section>`;
}

const sources = `<details class="reader-source-note route-sources">
  <summary>信条核对与历史资料</summary>
  <p>各路线为编辑释读。站内弹窗提供公版简体和合本，修订版可另行打开。信条译文请按题号、条号查看 CCI 原文。</p>
  <dl>${routes.map(route => `<div><dt>${esc(route.category)}</dt><dd class="route-links">${route.check.map(link).join('')}</dd></div>`).join('')}</dl>
  <p><a href="confessions.html">三大信经与三项联合信条索引 ${icon('arrow')}</a></p>
</details>`;
await studyPage(
  'reading-routes',
  '沿着经文，读懂五个关键问题',
  '先看证据线，再读各段经文怎样推进，最后用自己的话把它们连起来。',
  index + routes.map(renderRoute).join('') + sources,
  {bodyClass: 'routes-page'}
);
const routePage = await readFile('reading-routes.html', 'utf8');
await writeFile('reading-routes.html', routePage
  .replace('</head>', '<link rel="stylesheet" href="assets/reading-routes.css?v=2.12.1"></head>')
  .replace('</body>', '<script src="assets/reading-routes.js?v=2.12.1" defer></script></body>'));

const returnLinks = new Map();
for (const route of routes) {
  for (const stop of route.stops) {
    for (const [, href] of stop.links) {
      if (!href.startsWith('books/')) continue;
      if (!returnLinks.has(href)) returnLinks.set(href, new Set());
      returnLinks.get(href).add(route);
    }
  }
}
for (const [href, relatedRoutes] of returnLinks) {
  const html = await readFile(href, 'utf8');
  const entry = `<p class="geo-related"><strong>跨卷研读</strong> · ${[...relatedRoutes].map(route =>
    `<a href="../reading-routes.html#${route.id}">${esc(route.category)}</a>`
  ).join(' · ')}</p>`;
  await writeFile(href, html.replace('<section id="response"', entry + '<section id="response"'));
}