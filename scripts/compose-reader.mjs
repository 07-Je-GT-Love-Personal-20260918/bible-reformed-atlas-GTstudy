import {studyPages} from './study-shell.mjs';
import {readFile,writeFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const {groups,books}=JSON.parse(await readFile('assets/books.json','utf8'));
const depth=(await readFile('data/book-depth-v15.tsv','utf8')).trim().split(/\r?\n/).map(line=>line.split('|'));
const creeds=JSON.parse(await readFile('assets/creeds.json','utf8'));
const esc=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
if(books.length!==66||creeds.length!==3)throw Error('Incomplete source data');
for(const creed of creeds){const digest=createHash('sha256').update(creed.paragraphs.join('\n\n')).digest('hex');if(digest!==creed.sha256)throw Error('Creed text verification failed: '+creed.id);}
const files=(await readdir('books')).filter(f=>f.endsWith('.html')).sort();
const bookId=i=>`book-${String(i+1).padStart(2,'0')}`;
const bookLink=i=>`books/${files.find(f=>f.startsWith(String(i+1).padStart(2,'0')+'-'))}`;
const field=(label,text)=>`<div class="book-field"><h5>${label}</h5><p>${esc(text)}</p></div>`;
const rendered=groups.map(group=>{
 const items=books.map((b,i)=>({...b,index:i})).filter(b=>b.group===group.id);
 return `<section class="book-group" id="${group.id}" data-testament="${group.testament}"><div class="group-heading"><p class="eyebrow">${group.testament}</p><h3>${group.name}<span>${items.length}卷</span></h3><p>${group.summary}</p></div><div class="book-grid">${items.map(b=>`<article class="book-card" id="${bookId(b.index)}" data-testament="${group.testament}" data-tags="${esc((b.tags||[]).join(' '))}" style="--book-color:${group.color}"><header><span class="book-number">${String(b.index+1).padStart(2,'0')}</span><div><h4>${esc(b.name)}</h4><p class="book-english">${esc(b.english)} · ${b.chapters}章</p></div></header><p class="book-core">${esc(b.core)}</p><div class="book-depth-pills">${[1,3,5].map(k=>`<span>${esc(depth[b.index][k].split(' · ')[0])}</span>`).join('')}</div>${field('整本圣经中的位置',b.whole)}<div class="book-fields">${field('处境：前因后果',b.context)}${field('目的：为什么写',b.why)}${field('结构：写了什么',b.what)}${field('局部：释经关键',b.local)}${field('成全：如何指向基督',b.christ)}${field('应用：今天怎样回应',b.application)}${field('专属难点：'+depth[b.index][7],depth[b.index][8])}</div><p class="book-recall"><b>本周的一步：</b>${esc(depth[b.index][9])}</p><a class="book-deep-link" href="${bookLink(b.index)}">独立书卷页 · 延伸阅读 ↗</a></article>`).join('')}</div></section>`;
}).join('\n');
const topic=(href,label)=>`<li><a href="#${href}">${label}</a></li>`;
const branch=(label,children,open=false)=>`<li><details${open?' open':''}><summary>${label}</summary><ul>${children}</ul></details></li>`;
const toc=`<ol class="toc-root">${branch('01 全景与圣约',topic('whole','本质核心')+topic('core-depth','救赎的六个核心问题')+topic('method','五步读法')+topic('arc','六阶段故事线')+topic('covenants','圣约与基督成全'),true)}${branch('02 历史与地理',topic('timeline','六个年代锚点')+topic('era-memory','诸王与时代记忆')+topic('animated-atlas','动态历史图谱')+topic('history-story','时代因果')+topic('kings','南北列王全表')+topic('geography','区域与文化'),true)}${branch('03 分组与跨卷对读',`<li><a href="study-paths.html">03.0 全部专题与学习路径</a></li>`+['旧约','新约','综合'].map((g,i)=>branch(`03.${i+1} ${g}专题`,studyPages.filter(p=>p[2]===g).map(([url,title],j)=>`<li><a href="${url}.html">03.${i+1}.${j+1} ${title}</a></li>`).join(''),true)).join(''),true)}${branch('04 信经与信条',topic('creed-why','为什么需要三份')+topic('creed-compare','深度比较表')+topic('creed-difficult','三个核心难点')+topic('three-forms','三项联合信条')+topic('confession-guide','条文定位与深读')+branch('原文阅读与背诵',topic('creed-reading','背诵工具')+creeds.map(c=>topic('creed-'+c.id,c.title)).join(''),true),true)}${branch('05 圣经66卷',topic('books','搜索与筛选')+['旧约','新约'].map(t=>branch(t,groups.filter(g=>g.testament===t).map(g=>branch(g.name,topic(g.id,'本组概览')+books.map((b,i)=>b.group===g.id?topic(bookId(i),b.name):'').join(''))).join(''),true)).join(''),true)}${branch('06 记忆与复习',topic('memory-map','四条记忆路径')+topic('memory-cards','主动回忆卡')+topic('memory-plan','五分钟复习法'),true)}${topic('sources','07 来源与编辑说明')}</ol>`;
const creedArticles=(clean=false)=>creeds.map(c=>`<article class="creed-text" id="creed-${c.id}" data-creed="${c.id}"><header><p class="eyebrow">${c.id.toUpperCase()} CREED</p><h3>${esc(c.title)}</h3></header><div class="creed-paragraphs">${c.paragraphs.map((p,i)=>`<p data-paragraph="${i}" tabindex="0">${esc(p)}</p>`).join('')}</div><p class="creed-source">来源：<a href="${esc(c.source)}" target="_blank" rel="noopener noreferrer">ccifellowship.org · ${esc(c.title)}</a> · 提取日期 ${c.retrieved}${clean?'':`<br><span class="hash">SHA-256 ${c.sha256}</span>`}</p>${c.id==='athanasian'?'<p class="editor-note">版本提示：来源正文编号止于42，本阅读版保留其编号；未按其他版本重编号。</p>':''}</article>`).join('\n');
let history=await readFile('content/history.html','utf8');
history=history.replaceAll('<section id=','<section class="chapter" id=');
const depthHTML=await readFile('content/core-depth.html','utf8');
const section=(html,id)=>html.match(new RegExp('<section\\b[^>]*\\bid="'+id+'"[\\s\\S]*?</section>'))?.[0]||'';
const hub=`<section class="chapter" id="comparative-study"><p class="eyebrow">03 / GROUPS · COMPARISON</p><h2>分组深读，再跨卷对读</h2><p>先定位全组，再追踪每卷三段推进；比较相同问题怎样在不同处境得到回应，最后回到基督与实际生活。</p><p><a class="button" href="study-paths.html">▦ 打开全部专题与分层学习目录 →</a></p>${['旧约','新约','综合'].map((group,i)=>`<h3>${['03.1','03.2','03.3'][i]} ${group}专题</h3><div class="comparison-hub">${studyPages.filter(p=>p[2]===group).map(([url,title])=>`<a href="${url}.html"><strong>${title} ↗</strong><p>${({'pentateuch':'5卷：应许、拯救、同住、试验与更新。','historical-books':'12卷：入地、王权、被掳、归回与离散。','wisdom-books':'5卷：苦难、祷告、分辨、有限与爱情。','prophets':'17卷：时代背景、背约控诉、审判与新约盼望。','epistles':'21卷：真实处境、福音论证、群体生活与坚忍。','gospels':'四卷结构、横向矩阵、52项经文索引与叙事差异。','jesus-life':'52个主要事件／阶段；时间、地点、经文联动。','kings-chronicles':'39位南北统治者、年代锚点与平行叙事。','book-relations':'跨卷比较、章数与统计口径。'})[url]}</p></a>`).join('')}</div>`).join('')}</section>`;
history=section(depthHTML,'era-memory')+section(history,'kings')+section(history,'geography')+hub;
let template=await readFile('content/reader.html','utf8');
const recallData=books.map(b=>({question:`《${b.name}》为什么写？怎样指向基督？`,answer:`核心：${b.core}\n目的：${b.why}\n成全：${b.christ}`}));
template=template.replace('{{TOC}}',toc).replace('{{HISTORY}}',history).replace('{{DEPTH}}',section(depthHTML,'core-depth')+section(await readFile('content/history.html','utf8'),'covenants')).replace('{{BOOKS}}',rendered).replace('{{CREEDS}}',creedArticles()).replace('</body>',`<script id="recallData" type="application/json">${JSON.stringify(recallData).replaceAll('<','\\u003c')}</script></body>`);
template=template.replace('<section id="creed-reading" class="chapter">',section(depthHTML,'confession-guide')+'<section id="creed-reading" class="chapter">');
await writeFile('overview.html',template);await writeFile('study.html',template);
const clean=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="atlas-version" content="1.7.0"><title>三份信经 · 干净阅读</title>
<script src="assets/theme-init.js"></script><link rel="stylesheet" href="assets/reader.css"><link rel="stylesheet" href="assets/experience.css"></head>
<body class="clean-reader"><a class="skip-link" href="#cleanMain">跳至正文</a><main id="cleanMain">
<header class="creed-cover"><h1>三份信经</h1><p>选择一份，从头阅读或逐段背诵。</p></header>
<div class="creed-choices" role="tablist" aria-label="选择信经" hidden>${creeds.map(c=>`<button id="choose-${c.id}" type="button" role="tab" aria-controls="creed-${c.id}" data-creed-tab>${esc(c.title)}</button>`).join('')}</div>
<div class="creed-practice" hidden><button type="button" id="maskCleanCreed" aria-pressed="false">遮住正文</button><button type="button" id="revealCleanCreed" disabled>揭示下一段</button><output id="cleanCreedProgress" aria-live="polite"></output></div>
${creedArticles(true)}
<footer class="creed-crosslinks"><a href="confessions.html#creeds">比较三份信经</a><a href="confessions.html#confession-guide">三项联合信条</a></footer>
</main><div class="clean-tools" aria-label="阅读设置"></div><script src="assets/experience.js" defer></script><script src="assets/clean-reader.js" defer></script></body></html>`;
await writeFile('creeds.html',clean);
console.log('Composed v1.5: unified homepage, study alias, 66 expanded book guides, 3 verified creed texts.');
