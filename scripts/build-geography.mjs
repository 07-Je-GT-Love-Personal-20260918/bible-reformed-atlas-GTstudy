import {readFile} from 'node:fs/promises';
import {esc, studyPage} from './study-shell.mjs';

const scenes = JSON.parse((await readFile('data/geo-scenes.json', 'utf8')).replace(/^\uFEFF/, ''));
const cases = JSON.parse(await readFile('data/geo-study-cases.json', 'utf8'));
const land = JSON.parse(await readFile('data/geo-land.json', 'utf8'));
const basemap = JSON.parse(await readFile('data/geo-basemap.json', 'utf8'));
const mapIndex = scenes.map(({id,title,places,color,era,refs})=>({id,title,places,color,era,refs}));
const escape = esc;
const sceneOptions = scenes.map(s => `<option value="${s.id}">${s.icon} ${s.title}</option>`).join('');

function diagram(scene) {
  const lats = scene.places.map(([,lat]) => lat);
  const lons = scene.places.map(([, ,lon]) => lon);
  const latSpan = Math.max(...lats) - Math.min(...lats);
  const lonSpan = Math.max(...lons) - Math.min(...lons);
  const midLat = (Math.max(...lats) + Math.min(...lats)) / 2;
  const midLon = (Math.max(...lons) + Math.min(...lons)) / 2;
  const correction = Math.cos(midLat * Math.PI / 180);
  const scale = Math.min(440 / Math.max(.5, lonSpan * correction), 154 / Math.max(.5, latSpan));
  const project = (lon, lat) => [290 + (lon - midLon) * scale * correction, 133 - (lat - midLat) * scale];
  const dots = scene.places.map(([name, lat, lon]) => [name, ...project(lon, lat)]);
  const coast = land.map(polygon => polygon.map(ring =>
    'M' + ring.map(([lon,lat]) => project(lon,lat).map(n=>n.toFixed(1)).join(',')).join('L') + 'Z'
  ).join('')).join('');
  const line = dots.map(([,x,y]) => `${x},${y}`).join(' ');
  return `<svg class="geo-diagram" viewBox="0 0 580 265" role="img" aria-label="${escape(scene.title)}，按现代坐标排列的经文地点示意">
    <defs><pattern id="grid-${scene.id}" width="29" height="29" patternUnits="userSpaceOnUse"><path d="M29 0H0V29" fill="none" stroke="currentColor" stroke-opacity=".13"/></pattern></defs>
    <path d="${coast}" fill="var(--geo-land)" fill-rule="evenodd"/>
    <rect width="580" height="265" rx="14" fill="url(#grid-${scene.id})"/>
    <text x="22" y="35" class="geo-compass">↑ 北</text>
    <text x="516" y="244" class="geo-compass">东 →</text>
    <polyline class="geo-path" pathLength="1" points="${line}" fill="none" stroke="var(--scene)" stroke-width="4" stroke-linejoin="round" stroke-dasharray=".015 .01"/>
    ${dots.map(([,x,y],i) => `<g><circle cx="${x}" cy="${y}" r="13" fill="var(--scene)"/><text x="${x}" y="${y+5}" text-anchor="middle" fill="white" font-size="14" font-weight="700">${i+1}</text></g>`).join('')}
  </svg>`;
}

const chapters = scenes.map((s) => `
<section class="chapter geo-chapter" id="${s.id}" style="--scene:${s.color}">
  <h2><span aria-hidden="true">${s.icon}</span> ${s.title}</h2>
  <p class="geo-era">${s.era}</p>
  <div class="geo-detail-grid">
    <figure class="geo-figure">${diagram(s)}
      <figcaption>区域与选点示意。箭线串联经文场景，古代路线与国界未绘。</figcaption>
      <ol class="geo-stops">${s.places.map(([name], j) => `<li><a href="#live-map" data-geo-stop="${s.id}:${j}">${escape(name)}</a></li>`).join('')}</ol>
    </figure>
    <dl class="geo-lenses">
      <div><dt>▸ 故事</dt><dd><p>${escape(s.story)}</p></dd></div>
      <div><dt>⌖ 地理与文化</dt><dd><p>${escape(s.culture)}</p></dd></div>
      <div><dt>✦ 圣约与成全</dt><dd><p>${escape(s.covenant)}</p></dd></div>
    </dl>
  </div>
  <p class="reference">${escape(s.refs)} · <a href="${s.read}">进入专题精读 →</a></p>
  <details class="geo-recall"><summary>复述练习 · ${escape(s.question)}</summary><p>${escape(s.answer)}</p></details>
</section>`).join('');

const caseCards = cases.map((item, index) => `
<article class="geo-case" id="${item.id}" style="--scene:${item.color}">
  <h3><span aria-hidden="true">${item.icon}</span> ${escape(item.title)}</h3>
  <p class="geo-case-time">${escape(item.era)}</p>
  <ol class="geo-case-trail" aria-label="地点顺序">${item.trail.map(place=>`<li>${escape(place)}</li>`).join('')}</ol>
  <p class="geo-case-question"><strong>${escape(item.question)}</strong></p>
  <details class="geo-case-details" name="geo-case-details"${index===0?' open':''}>
    <summary>展开历史、对读与信条</summary>
    <dl>
      <div><dt>⌖ 历史与文化</dt><dd>${escape(item.history)}</dd></div>
      <div><dt>↔ 经文论证</dt><dd>${escape(item.reading)}</dd></div>
      <div><dt>◇ 圣约与信条</dt><dd>${escape(item.depth)}</dd></div>
    </dl>
    <p class="geo-case-links"><a href="#live-map" data-geo-stop="${item.scene}">在实时地图定位 ↗</a>${item.sources.map(([label,link])=>`<a href="${escape(link)}">${escape(label)} ↗</a>`).join('')}</p>
  </details>
  <details class="geo-recall"><summary>合上笔记，试着用一句话复述</summary><p>${escape(item.recall)}</p></details>
</article>`).join('');

const body = `
<section class="chapter" id="geo-start">
  <h2>循着六个场景读全书</h2>
  <p class="geo-jump"><a href="#live-map">⌖ 打开互动地图 ↓</a> · <a href="#geo-deep-study">✦ 按故事线研读案例 ↓</a></p>
  <div class="geo-hero">
    <div><p>先用地点记住故事，再问地理和文化怎样影响人物的选择，最后用经文解释神如何守约。</p>
    <ol class="geo-timeline">${scenes.map(s=>`<li style="--scene:${s.color}"><a href="#${s.id}"><span aria-hidden="true">${s.icon}</span><strong>${s.title}</strong><small>${s.era}</small></a></li>`).join('')}</ol>
    </div>
    <figure class="geo-hero-image"><img src="assets/geo/galilee.webp" width="960" height="320" alt="加利利湖边的木船、渔网与村落示意" decoding="async"><figcaption>加利利湖的渔业场景 · 想象复原</figcaption></figure>
  </div>
</section>
<section class="chapter geo-live" id="live-map">
  <h2>地图上读救赎历史</h2>
  <p>选一个时代，沿编号看迁徙、归回或宣教的地点。站内地理底图随页打开，街道和卫星图可另行加载。</p>
  <div class="geo-fields">
    <label>历史场景<select id="geo-scene">${sceneOptions}</select></label>
    <label>定位<select id="geo-place">${scenes[0].places.map(([name],i)=>`<option value="${i}">${name}</option>`).join('')}</select></label>
    <label>联网底图<select id="geo-provider"><option value="auto">自动选择</option><option value="street">Esri 街道地形</option><option value="esri">Esri 卫星影像</option><option value="carto">CARTO 浅色地图</option><option value="osm">OpenStreetMap 街道</option></select></label>
  </div>
  <div class="geo-map-summary"><p id="geo-location">哈兰 · 36.86°N, 39.03°E</p><a id="geo-local" href="#promise">读该场景的历史与经文</a></div>
  <div class="geo-actions geo-connection" aria-label="切换底图"><button type="button" id="geo-load">联网加载底图</button><button type="button" id="geo-close" hidden>切回站内底图</button></div>
  <div class="geo-online" id="geo-online">
    <div class="geo-tiles" id="geo-tiles" tabindex="0" role="region" aria-label="地图，可用方向键平移">
      <svg id="geo-basemap" viewBox="36600 23800 4000 2600" aria-hidden="true">
        <path class="geo-land" d="${basemap.paths.land}" fill-rule="evenodd"/>
        <path class="geo-lakes" d="${basemap.paths.lakes}" fill-rule="evenodd"/>
        <path class="geo-rivers" d="${basemap.paths.rivers}"/>
      </svg>
      <div id="geo-layer" aria-hidden="true"></div>
      <svg id="geo-markers" aria-hidden="true"></svg>
      <span class="geo-north" aria-hidden="true">↑ 北</span>
    </div>
    <div class="geo-map-reading"><strong id="geo-era">${escape(scenes[0].era)}</strong><p id="geo-references" class="reference">${escape(scenes[0].refs)}</p></div>
    <ol id="geo-marker-list" aria-label="地图编号对应的地点"></ol>
    <div class="geo-actions" aria-label="地图工具">
      <button type="button" id="geo-minus" aria-label="缩小地图">−</button><output id="geo-zoom" aria-label="缩放级别">6</output><button type="button" id="geo-plus" aria-label="放大地图">＋</button>
      <button type="button" id="geo-fit">显示整段路线</button>
    </div>
    <p id="geo-status" role="status">正在显示站内区域地图。</p>
    <p id="geo-credit" class="geo-credit"><a href="https://www.naturalearthdata.com/downloads/50m-physical-vectors/">底图数据 · Natural Earth</a> · 编号表示经文地点，路线与古代边界以专题说明为准。</p>
  </div>
  <script id="geo-map-scenes" type="application/json">${JSON.stringify(mapIndex).replaceAll('<', '\u003c')}</script>
  <div class="geo-external"><a id="geo-osm" href="https://www.openstreetmap.org/?mlat=36.86&amp;mlon=39.03#map=9/36.86/39.03" target="_blank" rel="noopener">OpenStreetMap ↗</a><a id="geo-google" href="https://www.google.com/maps/search/?api=1&amp;query=36.86%2C39.03" target="_blank" rel="noopener">Google Maps ↗</a><a id="geo-esri" href="https://www.arcgis.com/apps/instant/basic/index.html?appid=10df2279f9684e4a9f6a7f08febac2a9" target="_blank" rel="noopener">Esri World Imagery ↗</a></div>
</section>

${chapters}
<section class="chapter" id="geo-deep-study">
  <h2>用四个案例核对读法</h2>
  <p>每组先钉住地点与时代，再比较经文怎样解释事件。点带虚线的经文可就地读原文。</p>
  <div class="geo-case-list">${caseCards}</div>
</section>
<section class="chapter" id="geo-compare">
  <h2>同一片土地，三个读法</h2>
  <div class="geo-compare">${[
    ['⌖ 地理','哈兰、迦南、埃及','寄居与饥荒解释迁徙的压力。先看人从哪里来，向哪里去。'],
    ['♜ 历史','亚述、巴比伦、波斯','区分北国陷落、犹大被掳和波斯治下归回。三次权力变动对应不同经文处境。'],
    ['✦ 神学','西奈、耶路撒冷、万民','把拯救、立约、基督成全与普世见证连起来。具体地点承载故事，经文解释故事的意义。']
  ].map(([h,loc,desc])=>`<article><h3>${h}</h3><strong>${loc}</strong><p>${desc}</p></article>`).join('')}</div>
  <h3>三次帝国变动怎么区分</h3>
  <div class="table-wrap geo-table" tabindex="0" role="region" aria-label="亚述、巴比伦和波斯对照表">
    <table><thead><tr><th scope="col">时期与地点</th><th scope="col">历史事件</th><th scope="col">读经抓手</th></tr></thead>
    <tbody><tr><th scope="row">亚述 · 撒马利亚<br>约前722/721</th><td>北国首都陷落</td><td>王下17 · 背约与驱逐</td></tr>
    <tr><th scope="row">巴比伦 · 耶路撒冷<br>约前587/586</th><td>犹大城破，圣殿毁坏</td><td>王下25；耶29 · 被掳中的生活</td></tr>
    <tr><th scope="row">波斯 · 巴比伦与耶路撒冷<br>前539以后</th><td>帝国易手，归回与重建开始</td><td>拉1、6；来8 · 归回与新约盼望</td></tr></tbody></table>
  </div>
  <h3>读图到释经的流程</h3>
  <ol class="geo-process"><li>找地点</li><li>排事件</li><li>查文化</li><li>读上下文</li><li>用自己的话复述</li></ol>
</section>
<section class="chapter" id="geo-video">
  <h2>一分钟复习 · 从迁徙到万民</h2>
  <video class="geo-video" controls preload="none" playsinline poster="assets/geo/galilee.webp" width="960" height="540" aria-label="带中文图解与字幕的六幕地理故事">
    <source src="assets/geo/story.mp4" type="video/mp4">
    <track kind="captions" label="中文说明" srclang="zh" src="assets/geo/story.vtt">
    <a href="assets/geo/story.mp4">打开复习视频</a>
  </video>
  <div class="geo-video-chapters" aria-label="跳到视频章节">
    ${scenes.map((s,i)=>`<button type="button" data-video-start="${i*10}"><span aria-hidden="true">${s.icon}</span> ${escape(s.title)}</button>`).join('')}
  </div>
  <details class="geo-recall"><summary>阅读视频讲解稿</summary><ol>${scenes.map(s=>`<li><b>${s.title}</b><p>${escape(s.story)}</p></li>`).join('')}</ol></details>
</section>
<section class="chapter" id="geo-sources">
  <h2>原文与历史资料</h2>
  <p>地名旁的坐标用于今日定位。区域、事件纪年和争议地点的判断以相应经文与标注为准。</p>
  <ul>
    <li>站内海岸轮廓 · <a href="https://www.naturalearthdata.com/about/terms-of-use/">Natural Earth 公共领域资料</a></li>
    <li>历史背景 · <a href="https://www.metmuseum.org/exhibitions/listings/2014/assyria-to-iberia">大都会艺术博物馆：从亚述到伊比利亚</a> · <a href="https://www.metmuseum.org/essays/the-achaemenid-persian-empire-550-330-b-c">阿契美尼德波斯帝国</a> · <a href="https://www.metmuseum.org/essays/trade-between-the-romans-and-the-empires-of-asia">罗马与亚洲的贸易</a></li>
    <li>三份普世信经 · <a href="creeds.html">干净阅读与背诵</a> · <a href="overview.html#creeds">三份信经深度对比</a></li>
    <li>CCI 三项联合信条原文 · <a href="https://ccifellowship.org/books/book-of-praise/confessions/heidelberg-catechism">海德堡要理问答</a> · <a href="https://www.ccifellowship.org/index.php/books/book-of-praise/confessions/the-belgic-confession">比利时信条</a> · <a href="https://ccifellowship.org/books/book-of-praise/confessions/canons-of-dort">多特信经</a> · <a href="overview.html#confession-guide">本站条文导读</a></li>
  </ul>
</section>`;

await studyPage('geography', '圣经地理、历史与文化', '从列祖迁徙到使徒入罗马。用历史场景、站内互动地图和经文，追踪六段救赎历史。', body);
