import {siteDirectory} from './site-directory.mjs';
import {readFile,writeFile,readdir} from 'node:fs/promises';import {v2nav} from './v2-shell.mjs';
const {books,groups}=JSON.parse(await readFile('assets/books.json','utf8'));const relations=(await readFile('data/book-links-v2.tsv','utf8')).trim().split(/\r?\n/).map(x=>x.split('|'));const history=JSON.parse(await readFile('data/book-context.json','utf8'));const focus=JSON.parse(await readFile('data/canon-comparisons-v17.json','utf8')).focus;const files=(await readdir('books')).sort();const url=i=>files.find(f=>f.startsWith(String(i+1).padStart(2,'0')+'-'));const e=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const authors=Array(66).fill('作者未在正文明确署名');for(let i=0;i<5;i++)authors[i]='摩西为核心的五经传统；末段编辑与成书讨论需区分';authors[5]='作者未署名；约书亚是关键见证人物';authors[6]='作者未署名；传统归属不等于卷内明示';authors[7]='作者未署名';authors[8]=authors[9]='作者未署名；综合王权与先知见证';authors[10]=authors[11]='作者未署名；以先知话语解释王国结局';authors[12]=authors[13]='作者未署名；归回群体的身份与敬拜关切';authors[14]=authors[15]='叙事含第一人称材料与文献；编纂过程需区分';authors[17]='作者与写作年代未明；勿将故事背景等同成书年';authors[18]='多位诗人；诗题、诗歌与整卷编排均须留意';authors[19]='所罗门文集及其他智慧传统；见箴1、25、30–31';authors[20]='传道者；所罗门式自述与作者判断应区别';authors[21]='与所罗门相关的爱情诗集；标题关系及结构有讨论';for(let i=22;i<39;i++)authors[i]='卷首所指先知与相关见证传统；勿将书名直接当现代作者简历';authors[24]='正文未署名；传统与耶利米相连';authors[26]='但以理为核心见证人物；传统归于但以理';authors[31]='作者未在叙事中明示；约拿为先知主人公';authors[39]='正文未署名；早期教会传统归于马太';authors[40]='正文未署名；早期传统归于马可';authors[41]='正文未署名；早期传统归于路加，序言说明查考';authors[42]='所爱的门徒之见证；传统归于使徒约翰';authors[43]='与路加福音衔接；传统归于路加';for(let i=44;i<=56;i++)authors[i]='保罗；卷首署名及同工、收信群体需一同查考';authors[57]='作者未明，不因分类而断定为保罗';authors[58]='雅各；传统理解为主的弟兄';authors[59]=authors[60]='彼得；卷首署名，须按全信目的理解';authors[61]='正文未署名；传统归于使徒约翰';authors[62]=authors[63]='“长老”署名；传统归于约翰';authors[64]='犹大，雅各的弟兄；卷首自述';authors[65]='约翰；传统归于使徒约翰，身份讨论与经文权威区分';
for(const f of files.filter(f=>/^\d\d-.*\.html$/.test(f))){const i=+f.slice(0,2)-1,b=books[i],h=history[i],r=relations[i];let html=await readFile('books/'+f,'utf8');const edges=[[+r[1]-1,r[2],r[3]],[+r[4]-1,r[5],r[6]]];const center=''+b.name;const network=`<div class="book-network" role="img" aria-label="${e(b.name)}与${edges.map(([j])=>books[j].name).join('、')}的经文关联"><div class="network-center"><span>本卷</span><b>${e(center)}</b></div><div class="network-edges">${edges.map(([j,ref,reason])=>`<a href="${url(j)}"><span>🔗 ${e(books[j].name)} ↗</span><small>${e(ref)}</small></a>`).join('')}</div></div>`;
const essential=`<div class="book-v2-essentials"><div><span>核心问题</span><b>${e(focus[b.name]?.question||h.argument.split('。')[0]+'？')}</b></div><div><span>论证</span><p>${e(h.argument)}</p></div><div><span>辨析</span><p>${e(h.caution)}</p></div></div><div class="book-authorship"><span>✍ 作者与成书边界</span><p>${e(authors[i])}</p></div>`;
html=html.replace('<div class="argument-ribbon"',essential+'<div class="argument-ribbon"');
const related=`<section id="links" class="chapter"><h2>07 · 🔗 跨卷关联：同一真理怎样推进？</h2>${network}<div class="paired-arguments">${edges.map(([j,ref,reason],k)=>`<article><p class="eyebrow">${k?'02 / COMPARE':'01 / CONNECT'}</p><h3 id="related-${k+1}">${e(books[j].name)}</h3><p class="reference">${e(ref)}</p><p class="compare-synthesis"><strong>${e(reason)}</strong></p><a href="${url(j)}">读这一卷的处境与论证 →</a></article>`).join('')}</div><p class="note">以上为经文关联与编辑解释；相似主题不意味着每个细节都是直接预言。连读时先说明两处经文各自的问题，再解释正典怎样推进。</p></section>`;
html=html.replace('<section id="response"',related+'<section id="response"').replace('07 · ❧','08 · ❧').replace('08 · ☷','09 · ☷').replace('09 · ✦','10 · ✦');
const navStart=html.indexOf('<nav id="bookToc"'),navEnd=html.indexOf('</nav>',navStart);const nav=html.slice(navStart,navEnd);html=html.slice(0,navStart)+nav.replace('<a href="#response">','<a href="#links"><small>07</small><span>🔗 跨卷关联与对读</span></a><a href="#response">').replace('<small>07</small><span>❧','<small>08</small><span>❧').replace('<small>08</small><span>☷','<small>09</small><span>☷').replace('<small>09</small><span>✦','<small>10</small><span>✦')+html.slice(navEnd);
html=html.replace(/(<h2\b[^>]*>)\d{2}\s*·\s*(?:[^\p{L}\p{N}<]+)?/gu, '$1');
html=html.replace('← 圣经全景','← 66卷圣经').replace('返回全景中的本卷','返回66卷中的本卷');await writeFile('books/'+f,html);}
const home=await readFile('index.html','utf8'),homeIds=new Set([...home.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]));const pages=[...(await readdir('.')).filter(f=>f.endsWith('.html')&&!['layout-check.html','bundle.html','preview.html','bible-66-overview.html','bible_66_quick_frontend_guide.html','reformed-bible-66-study.html'].includes(f)),...files.filter(f=>f.endsWith('.html')).map(f=>'books/'+f)];
for(const f of pages){let html=await readFile(f,'utf8');html=html.replace(/<header class="atlas-header">[\s\S]*?<\/header>/g,'').replace(/<link rel="stylesheet" href="(?:\.\.\/)?assets\/atlas-v2\.css">/g,'').replace(/<script src="(?:\.\.\/)?assets\/atlas-v2\.js" defer><\/script>/g,'').replace(/class="atlas-v2 /g,'class="');const prefix=f.startsWith('books/')?'../':'';html=html.replace(/<meta name="atlas-version" content="[^"]+">/,'<meta name="atlas-version" content="2.0.0">').replace(/GTstudy v1\.\d/g,'GTstudy v2.0').replace(/\| v1\.\d/g,'| v2.0').replace(/v1\.7(?:\.0)? · 2026-10-22/g,'v2.0.0 · 2026-10-23').replace(/v1\.5 GTstudy/g,'v2.0 GTstudy').replace(/66 BOOKS · v1\.5/g,'66 BOOKS · v2.0');
html=html.replace('2026-10-22 · v2.0','2026-10-23 · v2.0').replace('<a href="index.html">全景</a>','<a href="overview.html">全景</a>');
html=html.replace(/href="((?:\.\.\/)?index\.html)#([^"]+)"/g,(m,path,id)=>homeIds.has(id)?m:`href="${path.replace('index.html','overview.html')}#${id}"`);
if(f==='overview.html'||f==='study.html'){html=html.replace('<body>','<body class="overview-v2">');}
html=html.replace(/<body([^>]*)>/,(m,attrs)=>attrs.includes('class=')?m.replace('class="','class="atlas-v2 '):`<body class="atlas-v2"${attrs}>`);
if(f!=='index.html') html=html.replace(/<header class="home-directory">[\s\S]*?<\/header>/g,'').replace(/<script src="(?:\.\.\/)?assets\/site-directory\.js\?v=[^"]+" defer><\/script>/g,'');
html=html.replace(/(<body[^>]*>)/,`$1${f==='index.html'?'':v2nav(prefix,f)+siteDirectory(prefix)}`).replace('</head>',`<link rel="stylesheet" href="${prefix}assets/atlas-v2.css"></head>`).replace('</body>',`${['gospel-harmony.html','nt-history.html'].includes(f)?`<script src="${prefix}assets/nt-atlas-v2.js" defer></script>`:''}<script src="${prefix}assets/atlas-v2.js" defer></script></body>`);
if(['gospel-harmony.html','nt-history.html'].includes(f))html=html.replace('<main class="book-reader"','<main class="book-reader nt-reader"');
const mapEntries = {
  'overview.html': ['geography', 'exile', '古代近东、帝国与归回'],
  'study.html': ['geography', 'exile', '古代近东、帝国与归回'],
  'jesus-life.html': ['lifeRange', 'galilee', '加利利到耶路撒冷'],
  'nt-history.html': ['ntRange', 'mission', '使徒行程与今日地理'],
  'kings-chronicles.html': [null, 'kingdoms', '南北国、亚述和被掳归回']
};
if (mapEntries[f]) {
  const [anchor, scene, title] = mapEntries[f];
  const link = `<p class="geo-related"><a href="geography.html?scene=${scene}#live-map">⌖ ${title}：图解与实时地图 →</a></p>`;
  if (anchor === 'geography') html = html.replace(/(<section[^>]*id="geography"[^>]*>[\s\S]*?<\/h2>)/, '$1'+link);
  else if (anchor) html = html.replace(new RegExp('(<input[^>]*id="'+anchor+'"[^>]*>)'), '$1'+link);
  else html = html.replace(/(<header class="reader-hero"[\s\S]*?<\/header>)/, '$1'+link);
}
html = html.replace(/<meta name="atlas-version" content="[^"]+">/, '<meta name="atlas-version" content="2.12.1">')
  .replaceAll('v2.0.0 · 2026-10-23','v2.12.1 · 2026-12-03')
  .replaceAll('2026-10-23 · v2.0','2026-12-03 · v2.12')
  .replace(/GTstudy v2\.0(?!\d)/g, 'GTstudy v2.12');
if(f==='geography.html') html=html.replace('</head>','<link rel="stylesheet" href="assets/geo/atlas.css?v=2.12.1"></head>').replace('</body>','<script type="module" src="assets/geo/maps.js?v=2.12.1"></script></body>');
else if(mapEntries[f]||f==='index.html') html=html.replace('</head>','<link rel="stylesheet" href="assets/geo/atlas.css?v=2.12.1"></head>');
html=html.replace('</head>',`<link rel="stylesheet" href="${prefix}assets/navigation.css"></head>`).replace('</body>',`<script src="${prefix}assets/navigation.js?v=2.12.1" defer></script></body>`);
const provenance = [];
if(html.includes('data-source-block=')){
  provenance.push(`<p>刘道顺牧师《新旧约圣经全景》。本站按篇章连续排版，核对段落、原书页码和原始文件。<a href="${prefix}assets/panorama/original.pdf">阅读原始 PDF ↗</a></p>`);
}
if(f==='creeds.html'){
  html=html.replace(/<p class="creed-source">[\s\S]*?<\/p>/g, source=>{provenance.push(source);return '';});
}
if(['overview.html','study.html'].includes(f)){
  html=html.replace(/<p(?: class="editor-note")?>[^<]*(?:逐字引文|全文转载授权)[^<]*<\/p>/g, source=>{provenance.push(source);return '';});
}
if(provenance.length) html=html.replace('</main>', '<details class="reader-source-note"><summary>关于本页原文与来源</summary>'+provenance.join('')+'</details></main>');
const map = `<details class="reading-map" data-reading-map><summary><span aria-hidden="true">⌘</span> 复习本页 · 记忆地图</summary></details>`;
const mainIndex = html.indexOf('<main');
if(mainIndex !== -1){
  const end = html.indexOf('</main>',mainIndex);
  const inside = html.slice(mainIndex,end);
  const footer = inside.lastIndexOf('<footer');
  const source = inside.indexOf('<details class="reader-source-note"');
  const at = mainIndex + (footer>=0 ? footer : source>=0 ? source : inside.length);
  html = html.slice(0,at)+map+html.slice(at);
}
html=html.replace('</head>',`<link rel="stylesheet" href="${prefix}assets/reading-upgrade.css?v=2.12.1"><link rel="stylesheet" href="${prefix}assets/reading-room.css?v=2.12.1"></head>`)
  .replace('</body>',`<script src="${prefix}assets/reading-map.js?v=2.12.1" defer></script><script src="${prefix}assets/site-directory.js?v=2.12.1" defer></script></body>`);
html=html.replace(/assets\/(atlas-v2|experience|book-reader|library-v2|clean-reader)\.js" defer/g, 'assets/$1.js?v=2.12.1" defer');
await writeFile(f,html);
}
console.log('v2 shell applied: unified ordered navigation, 66 enriched readers and132 evidence links.');
