import {readFile, readdir, writeFile} from 'node:fs/promises';
import {sections} from './site-directory.mjs';

const BASE = 'dist/';
const manifest = [];
const names = new Map(sections.flatMap(([group,,pages])=>pages.map(([file,name])=>[file,{group,name}])));
names.set('index.html',{group:'书架',name:'66 卷概览'});
const entries = [
  ...(await readdir(BASE)).filter(file=>file.endsWith('.html')),
  ...(await readdir(BASE+'books/')).filter(file=>file.endsWith('.html')).map(file=>'books/'+file),
].sort();
const attr = (attributes,key) => new RegExp(`\\b${key}=["']([^"']+)["']`,'i').exec(attributes)?.[1];
const clean = value => value.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&nbsp;/g,' ').replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/\s+/g,' ').trim();

for (const file of entries) {
  const html = await readFile(BASE + file, 'utf8');
  const main = (/<main\b[^>]*>([\s\S]*?)<\/main>/i.exec(html)?.[1] || '')
    .replace(/<(template|script|nav)\b[^>]*>[\s\S]*?<\/\1>/gi,'');
  const pageTitle = clean(/<title>(.*?)<\/title>/is.exec(html)?.[1] || file).replace(/\s*[·|]\s*GTstudy.*$/i,'');
  const entry = names.get(file);
  const name = entry?.name || pageTitle;
  const group = entry?.group || (file.startsWith('books/') ? '逐卷精读' : file.startsWith('panorama-') ? '新旧约全景分篇' : '其他入口');
  const points = new Map();
  const stack = [];
  for (const match of main.matchAll(/<(section|article)\b([^>]*)>|<\/(section|article)>|<h([234])\b([^>]*)>([\s\S]*?)<\/h\4>/gi)) {
    const [,tag,attributes,close,level,headingAttributes,heading] = match;
    if (tag) {
      stack.push(attr(attributes,'id'));
      continue;
    }
    if (close) {
      stack.pop();
      continue;
    }
    const id = attr(headingAttributes,'id') || (level === '2' ? stack.at(-1) : null);
    const title = clean(heading);
    if (id && title && !points.has(id)) points.set(id,title.slice(0,80));
  }
  const reading = /^books\/\d{2}-/.test(file);
  const core = reading || !file.startsWith('panorama-');
  manifest.push({file,name,group,anchors:core?[...points]:[]});
}
await writeFile(BASE+'assets/site-directory.json', JSON.stringify(manifest));
console.log(`Site directory: ${manifest.length} pages, ${manifest.reduce((n,page)=>n+page.anchors.length,0)} section links.`);