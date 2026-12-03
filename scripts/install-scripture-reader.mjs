import {readFile, readdir, writeFile} from 'node:fs/promises';

const panorama = JSON.parse(await readFile('data/panorama-source.json', 'utf8'));
const byStart = new Map(panorama.entries.map(entry => [entry.start, entry.book]));
const books = (await readdir('books')).filter(file => file.endsWith('.html')).map(file => 'books/' + file);
const files = [...(await readdir('.')).filter(file => file.endsWith('.html') && !['bundle.html','preview.html'].includes(file)), ...books];
for (const file of files) {
  let html = await readFile(file, 'utf8');
  html = html.replace(/<link rel="stylesheet" href="(?:\.\.\/)?assets\/scripture-popup\.css(?:\?v=[^"]+)?">/g, '')
    .replace(/<script type="module" src="(?:\.\.\/)?assets\/scripture-popup\.js(?:\?v=[^"]+)?"><\/script>/g, '')
    .replace(/ data-scripture-book="\d+"/, '');
  const front = file.startsWith('books/') ? '../' : '';
  const book = Number(file.match(/^books\/(\d+)-/)?.[1]) || byStart.get(Number(file.match(/^panorama-(\d+)\.html$/)?.[1]));
  if (book) html = html.replace(/<html\b/, `<html data-scripture-book="${book}"`);
  html = html.replace(/<\/head>/i, `<link rel="stylesheet" href="${front}assets/scripture-popup.css?v=2.12.1"></head>`)
    .replace(/<\/body>/i, `<script type="module" src="${front}assets/scripture-popup.js?v=2.12.1"></script></body>`);
  await writeFile(file, html);
}
console.log(`Scripture reader installed on ${files.length} pages.`);
