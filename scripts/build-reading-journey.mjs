import {readFile,readdir} from 'node:fs/promises';
import {studyPage,esc} from './study-shell.mjs';
import {icon} from './icons.mjs';

const previous = await readFile('overview.html','utf8');
function readPart(id, tag) {
  const token = new RegExp(`<${tag}\\b[^>]*\\bid="${id}"[^>]*>`).exec(previous);
  if (!token) throw new Error('Missing overview section: '+id);
  const boundaries = new RegExp(`<\\/?${tag}\\b[^>]*>`,'g');
  boundaries.lastIndex = token.index + token[0].length;
  let depth = 1;
  for (const match of previous.matchAll(boundaries)) {
    depth += match[0].startsWith('</') ? -1 : 1;
    if (!depth) return previous.slice(token.index,match.index+match[0].length);
  }
  throw new Error('Unclosed overview section: '+id);
}

const phases = [
  {
    id:'creation', title:'创造与背约', step:'起初', where:'创世叙事 · 伊甸未定位',
    story:'神造人，使他们在祂面前生活并治理受造界。人背约，罪责、败坏和死亡进入人的历史。',
    covenant:'救恩必须解决人怎样再与神同住。女人后裔的应许开启后续故事。',
    refs:'创1:26–31；创3:8–24',
  },
  {
    id:'promise', title:'列祖与应许', step:'列祖时代', where:'哈兰、迦南、埃及',
    story:'亚伯拉罕蒙召寄居，雅各家因饥荒迁到埃及。家族、地业和迁徙构成应许展开的真实处境。',
    covenant:'神应许后裔、地与万族得福。应许的可靠性在赐应许的神。',
    refs:'创12:1–9；创15:1–6；创46:1–7',geo:'promise',
  },
  {
    id:'exodus', title:'出埃及与立约', step:'摩西时代', where:'埃及三角洲、旷野、西奈',
    story:'神先领百姓脱离奴役，后在西奈颁下诫命。旷野的粮水危机使倚靠和顺服成为具体问题。',
    covenant:'诫命刻画蒙救赎的群体怎样敬拜和生活。会幕与祭祀把同住和赎罪连在一起。',
    refs:'出16:1–8；出19:3–6；出20:1–6',geo:'exodus',
  },
  {
    id:'kingdoms', title:'君王、被掳与归回', step:'前一千纪', where:'耶路撒冷、撒马利亚、巴比伦',
    story:'王国分裂后，亚述攻陷北国，巴比伦毁耶路撒冷。波斯取巴比伦以后，归回与重建有了政治条件。',
    covenant:'列王纪按背约解释毁灭。归回开启敬拜复兴，先知所应许的赦罪与内心更新仍待成全。',
    refs:'撒下7:12–16；王下17:7–23；耶31:31–34；拉1:1–8',geo:'exile',
  },
  {
    id:'christ', title:'基督成全应许', step:'主后 1 世纪', where:'加利利、耶路撒冷',
    story:'耶稣在加利利传道，走向耶路撒冷，在罗马统治下受死并复活。福音书把这些事件放在先知与圣约的背景中。',
    covenant:'大卫之子的王权、赎罪的祭和中保的职分在基督身上会合。祂以自己的血立新约。',
    refs:'路22:19–20；路24:44–49；来8:6–13',geo:'galilee',
  },
  {
    id:'mission', title:'见证到万民，等候新造', step:'初代教会与将来', where:'耶路撒冷、安提阿、罗马',
    story:'圣灵差遣见证越过族群边界。安提阿成为差派基地，跨城旅行带来合一与接纳的考验。',
    covenant:'新约群体已得圣灵，仍盼望身体复活。圣经终点是神与百姓同住，新创造得以完成。',
    refs:'徒1:6–8；徒11:19–26；弗2:11–22；启21:1–5',geo:'mission',
  }
];

const oldWhole = readPart('whole','section');
const panorama = oldWhole.match(/<aside class="panorama-inline">[\s\S]*?<\/aside>/)?.[0];
if (!panorama) throw new Error('The linked panorama reader was removed');
const fullMemory = readPart('memory','section');
const oldCreeds = readPart('creeds','section');
const oldConfessions = readPart('confession-guide','section');
const legacySources = readPart('sources','section');
const withoutHeading = html => html.replace(/^<section\b[^>]+>[\s\S]*?<\/h2>/,'').replace(/<\/section>$/,'');
const fold = (label,html,options='') => `<details class="study-disclosure" ${options}><summary>${label}</summary><div class="study-disclosure-content">${html}</div></details>`;
const section = (id,label,body,extra='')=>`<section class="chapter journey-chapter ${extra}" id="${id}"><h2>${label}</h2>${body}</section>`;
const evidence=(refs,text)=>`<div><strong>经文</strong><p class="reference">${refs}</p><p>${text}</p></div>`;

const canonical = JSON.parse(await readFile('assets/books.json','utf8'));
const bookFiles = await readdir('books');
const bookIndex = canonical.groups.map(group=> {
  const cards=canonical.books.flatMap((book,i)=>{
    if(book.group!==group.id)return [];
    const number=String(i+1).padStart(2,'0');
    const file=bookFiles.find(name=>name.startsWith(number+'-'));
    return [`<li id="book-${number}"><a href="books/${file}">${esc(book.name)}</a></li>`];
  });
  return `<div class="journey-bookgroup" id="${group.id}"><h3>${esc(group.name)}</h3><ul>${cards.join('')}</ul></div>`;
}).join('');

const geography = section('geography','历史发生在哪里？',`<p>迁徙、帝国和港口提供事件的处境。古代路线会有争议，本站地图注明示意范围，并可和现代底图对照。</p><a class="text-action" href="geography.html">进入地理、历史与文化 ${icon('arrow')}</a>`);
const extended = section('comparative-study','继续深读',`<div class="journey-next">
  <a href="panorama.html">${icon('book')}<strong>新旧约全景</strong><span>读刘道顺牧师分卷导读与完整材料。</span></a>
  <a href="reading-lab.html">${icon('layers')}<strong>并排读两段经文</strong><span>循会幕、圣殿与基督读神同住的五个转折。</span></a>
  <a href="doctrine.html">${icon('scales')}<strong>律法与救恩</strong><span>比较称义与成圣、恩典与感恩顺服。</span></a>
  <a href="confessions.html">${icon('mark')}<strong>用信经与信条核读</strong><span>按经文和条文检查自己的理解。</span></a>
</div><div id="creeds"><a href="confessions.html#creeds">三份信经的历史比较</a> · <a href="creeds.html#creed-apostles">打开干净版</a></div><div id="confession-guide"><a href="confessions.html#confession-guide">三项联合信条原文入口</a></div><div id="creed-reading"><a href="creeds.html">原文与逐段背诵</a></div>`);

const overview =
  section('whole','用一个问题抓住全局',`<p class="journey-thesis"><strong>背约的人怎样重新在神面前生活？</strong></p><p>三一神在历史中应许并成就救赎。基督担当罪、成就义，圣灵使人有分于基督，直到神与祂的百姓在新创造里完全同住。</p>
    <div class="journey-method" id="method"><p><strong>读一段经文</strong> 先问它在当时要解决什么。再问这段经文怎样推进应许，以及读者今天怎样回应。</p></div>`) +
  section('arc','沿着六个转折读完整本圣经',`<ol class="journey-steps">${phases.map(phase=>`<li><a href="#journey-${phase.id}"><span>${phase.step}</span><strong>${phase.title}</strong></a></li>`).join('')}</ol>
  <div class="journey-phases">${phases.map((phase,i)=>`<article class="journey-phase" id="journey-${phase.id}">
    <div class="journey-date"><span>${String(i+1).padStart(2,'0')}</span><small>${phase.step}</small></div>
    <div><h3 data-map-key="${esc(phase.title)}">${esc(phase.title)}</h3><p class="journey-place">${icon('compass')} ${esc(phase.where)}</p><p>${esc(phase.story)}</p>
    <div class="journey-covenant"><strong>圣约怎样推进</strong><p>${esc(phase.covenant)}</p></div>
    <p class="reference">${phase.refs}</p>
    ${phase.geo?`<a class="text-action" href="geography.html?scene=${phase.geo}#${phase.geo}">对照地点与地图 ${icon('arrow')}</a>`:''}</div></article>`).join('')}</div>`) +
  section('covenants','应许、律法与新约如何相连？',`<p>亚伯拉罕之约聚焦应许，西奈之约塑造被救出的群体，大卫之约聚焦君王。先知在背约与被掳的处境里宣告赦罪和更新。基督以中保身份成全这些应许。</p>
    <div class="journey-evidence">${evidence('创15:1–6；加3:15–18','比较应许与后来颁下的律法。留意保罗为什么把承受产业系于应许。')}${evidence('耶31:31–34；来8:6–13','对读写在心里、认识神与赦罪。说出基督的中保职分怎样回答三项应许。')}</div>
    <p><a class="text-action" href="reading-routes.html#king">对读大卫之约与基督掌权 ${icon('arrow')}</a></p>
    <p><a class="text-action" href="reading-lab.html?case=mediator#passages">对读约翰福音与希伯来书 ${icon('arrow')}</a></p>
    ${fold('查阅圣约全表',withoutHeading(readPart('covenants','section')),'data-outline-ignore')}`) +
  section('timeline','把王国的转折放进年代',`<p>先记顺序。北国亡于亚述，犹大陷于巴比伦，归回发生在波斯统治下。</p><div class="journey-chronology" id="history-story">
    <div><span>约前 722／721</span><strong>撒马利亚陷落</strong><p>北国覆亡。读王下17:7–23怎样解释背约。</p></div>
    <div><span>约前 587／586</span><strong>耶路撒冷被毁</strong><p>圣殿被毁。读哀1:1–7怎样为城哀哭。</p></div>
    <div><span>前 539 以后</span><strong>波斯治下归回</strong><p>古列取巴比伦后局势转变。对读拉1:1–8。</p></div>
    </div><p class="journey-fine">年代采用近似重建。出埃及时间与路线另在地图页标注。</p>
    <p id="animated-atlas"><a href="geography.html#geo-start">看历史地点及图解</a> · <a href="nt-history.html">看使徒行传动态地图</a></p>
    <div id="era-memory"><a href="kings-chronicles.html">对读列王纪与历代志</a></div><div id="kings"></div>`) +
  geography +
  section('memory','合上页面，先自己复述',`<div class="journey-recall">${fold('西奈的诫命为什么从出埃及开始？','<p>出20:1–2先说神已经救出百姓，再进入诫命。先有拯救，顺服是被救群体的回应。</p>')}${fold('归回耶路撒冷为何还需要新约？','<p>归回让城与敬拜复兴。耶31:31–34的应许深入到认识神、内心更新与赦罪，来8:6–13以基督的中保职分解释它。</p>')}${fold('用三个词讲出圣经主线。','<p>应许、成全、新造。再为每一词举一个事件和一处经文。</p>')}</div>
    ${fold('展开记忆路线与练习',withoutHeading(fullMemory),'data-outline-ignore')}`) +
  extended +
  section('books','查找一卷书',fold('展开 66 卷索引',`<div class="journey-booklist">${bookIndex}</div>`,'data-outline-ignore'), 'journey-index') +
  section('sources','出处和延伸',`<p>经文释读为本站编辑内容。帝国背景参见 <a href="https://www.metmuseum.org/essays/the-achaemenid-persian-empire-550-330-b-c">大都会艺术博物馆的波斯帝国资料</a>。信经与信条核读见 <a href="confessions.html">原文入口与条文坐标</a>。</p>
    ${fold('展开刘道顺牧师全景序论',panorama,'data-outline-ignore')}${fold('展开其他参考资料',withoutHeading(legacySources),'data-outline-ignore')}
    <div id="core-depth"><a href="doctrine.html">从核心问题进入救恩专题</a></div>`);

await studyPage('overview','救赎主线','六个转折串起圣经。每站读事件、圣约意义和相关经文。', overview, {bodyClass:'journey-page'});
await studyPage('study','救赎主线','六个转折串起圣经。每站读事件、圣约意义和相关经文。', overview, {bodyClass:'journey-page'});
await studyPage('confessions','信经与改革宗信条','从经文进入共同告白，按教义问题核读原文。', `
<section class="chapter" id="originals"><h2>先选原文</h2><div class="journey-next">
<a href="creeds.html">${icon('book')}<strong>三份信经 · 干净阅读</strong><span>使徒信经、尼西亚信经、亚他那修信经。</span></a>
<a href="https://ccifellowship.org/books/book-of-praise/confessions/heidelberg-catechism">${icon('mark')}<strong>海德堡要理问答</strong><span>罪、救赎与感恩。</span></a>
<a href="https://www.ccifellowship.org/index.php/books/book-of-praise/confessions/the-belgic-confession">${icon('mark')}<strong>比利时信条</strong><span>教会所信、所行与所盼望。</span></a>
<a href="https://ccifellowship.org/books/book-of-praise/confessions/canons-of-dort">${icon('mark')}<strong>多特信经</strong><span>拣选、救赎、归正与坚忍。</span></a></div></section>${oldCreeds}${oldConfessions}`, {bodyClass:'journey-page'});
