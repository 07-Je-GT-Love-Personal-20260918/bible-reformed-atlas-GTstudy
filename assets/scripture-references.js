const rows = `
GEN|創|50|创 创世记 創世記 Gen Genesis
EXO|出|40|出 出埃及记 出埃及記 Ex Exod Exodus
LEV|利|27|利 利未记 利未記 Lev Leviticus
NUM|民|36|民 民数记 民數記 Num Numbers
DEU|申|34|申 申命记 申命記 Deut Deuteronomy
JOS|書|24|书 约书亚记 約書亞記 Josh Joshua
JDG|士|21|士 士师记 士師記 Judg Judges
RUT|得|4|得 路得记 路得記 Ruth
1SA|撒上|31|撒上 撒母耳记上 撒母耳記上 1_Sam 1_Samuel
2SA|撒下|24|撒下 撒母耳记下 撒母耳記下 2_Sam 2_Samuel
1KI|王上|22|王上 列王纪上 列王纪上 列王記上 列王紀上 1_Kgs 1_Kings
2KI|王下|25|王下 列王纪下 列王記下 列王紀下 2_Kgs 2_Kings
1CH|代上|29|代上 历代志上 歷代志上 1_Chr 1_Chronicles
2CH|代下|36|代下 历代志下 歷代志下 2_Chr 2_Chronicles
EZR|拉|10|拉 以斯拉记 以斯拉記 Ezra
NEH|尼|13|尼 尼希米记 尼希米記 Neh Nehemiah
EST|斯|10|斯 以斯帖记 以斯帖記 Esth Esther
JOB|伯|42|伯 约伯记 約伯記 Job
PSA|詩|150|诗 诗篇 詩篇 Ps Psa Psalm Psalms
PRO|箴|31|箴 箴言 Prov Proverbs
ECC|傳|12|传 传道书 傳道書 Eccl Ecclesiastes
SNG|歌|8|歌 雅歌 Song_of_Songs Song_of_Solomon
ISA|賽|66|赛 以赛亚书 以賽亞書 Isa Isaiah
JER|耶|52|耶 耶利米书 耶利米書 Jer Jeremiah
LAM|哀|5|哀 耶利米哀歌 Lam Lamentations
EZK|結|48|结 以西结书 以西結書 Ezek Ezekiel
DAN|但|12|但 但以理书 但以理書 Dan Daniel
HOS|何|14|何 何西阿书 何西阿書 Hos Hosea
JOL|珥|3|珥 约珥书 約珥書 Joel
AMO|摩|9|摩 阿摩司书 阿摩司書 Amos
OBA|俄|1|俄 俄巴底亚书 俄巴底亞書 Obad Obadiah
JON|拿|4|拿 约拿书 約拿書 Jon Jonah
MIC|彌|7|弥 弥迦书 彌迦書 Mic Micah
NAM|鴻|3|鸿 那鸿书 那鴻書 Nah Nahum
HAB|哈|3|哈 哈巴谷书 哈巴谷書 Hab Habakkuk
ZEP|番|3|番 西番雅书 西番雅書 Zeph Zephaniah
HAG|該|2|该 哈该书 哈該書 Hag Haggai
ZEC|亞|14|亚 撒迦利亚书 撒迦利亞書 Zech Zechariah
MAL|瑪|4|玛 玛拉基书 瑪拉基書 Mal Malachi
MAT|太|28|太 马太 马太福音 馬太 馬太福音 Matt Matthew
MRK|可|16|可 马可 马可福音 馬可 馬可福音 Mark
LUK|路|24|路 路加 路加福音 Luke
JHN|約|21|约 约翰福音 約翰福音 John
ACT|徒|28|徒 使徒行传 使徒行傳 Acts
ROM|羅|16|罗 罗马书 羅馬書 Rom Romans
1CO|林前|16|林前 哥林多前书 哥林多前書 1_Cor 1_Corinthians
2CO|林後|13|林后 哥林多后书 哥林多後書 2_Cor 2_Corinthians
GAL|加|6|加 加拉太书 加拉太書 Gal Galatians
EPH|弗|6|弗 以弗所书 以弗所書 Eph Ephesians
PHP|腓|4|腓 腓立比书 腓立比書 Phil Philippians
COL|西|4|西 歌罗西书 歌羅西書 Col Colossians
1TH|帖前|5|帖前 帖撒罗尼迦前书 帖撒羅尼迦前書 1_Thess 1_Thessalonians
2TH|帖後|3|帖后 帖撒罗尼迦后书 帖撒羅尼迦後書 2_Thess 2_Thessalonians
1TI|提前|6|提前 提摩太前书 提摩太前書 1_Tim 1_Timothy
2TI|提後|4|提后 提摩太后书 提摩太後書 2_Tim 2_Timothy
TIT|多|3|多 提多书 提多書 Titus
PHM|門|1|门 腓利门书 腓利門書 Phlm Philemon
HEB|來|13|来 希伯来书 希伯來書 Heb Hebrews
JAS|雅|5|雅 雅各书 雅各書 Jas James
1PE|彼前|5|彼前 彼得前书 彼得前書 1_Pet 1_Peter
2PE|彼後|3|彼后 彼得后书 彼得後書 2_Pet 2_Peter
1JN|約壹|5|约一 约壹 約一 约翰一书 約翰一書 1_John
2JN|約貳|1|约二 约贰 約二 约翰二书 約翰二書 2_John
3JN|約參|1|约三 约叁 約三 约翰三书 約翰三書 3_John
JUD|猶|1|犹 犹大书 猶大書 Jude
REV|啟|22|启 启示录 啟示錄 Rev Revelation
`.trim().split('\n');

const aliases = new Map();
export const scriptureBooks = rows.map(row => {
  const [code, fhl, count, labels] = row.split('|');
  const names = labels.replaceAll('_', '\u00a0').split(' ').map(name => name.replaceAll('\u00a0', ' '));
  const book = {code, fhl: names[0], chapters: +count, name: names.find(name => /[书记纪志篇音录歌言]/.test(name)) || names[0]};
  for (const name of [fhl, ...names]) aliases.set(name.toLowerCase(), book);
  return book;
});
const books = [...aliases.keys()].sort((a, b) => b.length - a.length).join('|');
const number = '[0-9一二三四五六七八九十廿卅零〇百]{1,3}';
const dash = '[-~～–—－至到]';
const locate = `(?=${number})`;
const explicit = new RegExp(`(?<![a-z])(?:${books})(?:[ \t]*\\.?[ \t]*第?[ \t]*)${locate}`, 'gi');
const part = new RegExp(`^(${number})(\\s*[章篇])?(?:\\s*[:：.∶]\\s*(\\d{1,3})(?:[ab](?![a-z]))?)?`, 'i');
const endOfRange = new RegExp(`^\\s*${dash}{1,2}\\s*${locate}`);
const continuation = new RegExp(`^\\s*([,，、;；])\\s*${locate}`);
const contextual = new RegExp(`(?<![0-9:：.\\p{Script=Latin}])${number}(?=\\s*(?:[:：∶]\\s*\\d|[章篇]|${dash}\\s*${number}\\s*[章篇]))`, 'gu');

function numeral(string) {
  if (/^\d+$/.test(string)) return +string;
  const digits = '零一二三四五六七八九';
  const input = string.replace('〇', '零').replace('廿', '二十').replace('卅', '三十');
  if (!/[百十]/.test(input)) return +[...input].map(char => digits.indexOf(char)).join('');
  return (input.includes('百') ? 100 * (digits.indexOf(input[0]) || 1) : 0)
    + (input.includes('十') ? 10 * (Math.max(0, digits.indexOf(input[input.indexOf('十') - 1])) || 1) : 0)
    + Math.max(0, digits.indexOf(input.at(-1)));
}

function readPart(text, index) {
  const match = part.exec(text.slice(index));
  if (!match) return null;
  return {chapter: numeral(match[1]), namedChapter: !!match[2], verse: +match[3] || 0, end: index + match[0].length};
}

function readBounds(text, index, chapterHint, isSingleChapter) {
  const first = readPart(text, index);
  if (!first) return null;
  let {chapter, verse, end} = first;
  if (!first.namedChapter && !verse && chapterHint) {
    verse = chapter;
    chapter = chapterHint;
  } else if (isSingleChapter && !first.namedChapter && !verse && chapter !== 1) {
    verse = chapter;
    chapter = 1;
  }
  let lastChapter = chapter;
  let lastVerse = verse;
  const dashMatch = endOfRange.exec(text.slice(end));
  if (dashMatch) {
    const last = readPart(text, end + dashMatch[0].length);
    if (last.verse || last.namedChapter || !verse) {
      lastChapter = last.chapter;
      lastVerse = last.verse;
    } else {
      lastVerse = last.chapter;
    }
    end = last.end;
  }
  const suffix = /^\s*[章节節篇]/.exec(text.slice(end));
  if (suffix) end += suffix[0].length;
  return {chapter, verse, lastChapter, lastVerse, end, namedChapter:first.namedChapter};
}

function boundsValid(range, book) {
  return range && range.chapter > 0 && range.chapter <= range.lastChapter &&
    range.lastChapter <= book.chapters && range.verse <= 176 && range.lastVerse <= 176 &&
    (range.chapter < range.lastChapter || range.lastVerse >= range.verse);
}

export function findScriptures(original, context) {
  if (!/[0-9０-９一二三四五六七八九十廿卅百]/.test(original)) return [];
  const text = original.replace(/[０-９]/g, char => String(char.charCodeAt(0) - 0xff10));
  const hits = [];
  function collect(match, book, numberIndex) {
    const range = readBounds(text, numberIndex, 0, book.chapters === 1);
    if (!boundsValid(range, book)) return;
    if (/^[0-9]/.test(text.slice(range.end))) return;
    if (!range.verse && !range.namedChapter && /^[年月日个個倍吨噸岁歲点點代时時％%]/.test(text.slice(range.end))) return;
    if (!range.verse && !range.namedChapter && range.chapter === range.lastChapter &&
      /[\p{L}\p{N}]/u.test(text[range.end] || '') && !/节|節/.test(text[range.end])) return;
    const hit = {book, ranges:[range], start:match.index, end:range.end};
    for (let previous = range, next; (next = continuation.exec(text.slice(hit.end)));) {
      const following = readBounds(text, hit.end + next[0].length, previous.verse && next[1] !== ';' && next[1] !== '；' ? previous.lastChapter : 0, book.chapters === 1);
      if (!boundsValid(following, book) || /^[0-9年月日个個倍歲岁]/.test(text.slice(following.end))) break;
      hit.ranges.push(following);
      hit.end = following.end;
      previous = following;
    }
    hits.push(hit);
  }
  for (const match of text.matchAll(explicit)) {
    if (match.index < (hits.at(-1)?.end ?? 0)) continue;
    const name = match[0].replace(/[.\s第]+$/, '').toLowerCase();
    const book = aliases.get(name);
    if (book) collect(match, book, match.index + match[0].length);
  }
  if (context) for (const match of text.matchAll(contextual)) {
    if (!hits.some(hit => hit.start <= match.index && hit.end > match.index))
      collect(match, context, match.index);
  }
  return hits.sort((a, b) => a.start - b.start);
}

export function readingSegments(hit) {
  const segments = [];
  for (const range of hit.ranges) {
    for (let chapter = range.chapter; chapter <= range.lastChapter; chapter++) {
      const first = chapter === range.chapter ? range.verse : 0;
      const last = chapter === range.lastChapter ? range.lastVerse : 0;
      const cited = first || last;
      const section = cited ? first === last ? String(first) : `${first || 1}-${last || 176}` : '';
      const label = !cited ? `第 ${chapter} 章` : chapter === range.chapter && chapter < range.lastChapter
        ? `${chapter}:${first} 至章末`
        : first === last ? `${chapter}:${first}` : `${chapter}:${first || 1}–${last}`;
      const query = new URLSearchParams({VERSION1:'rcuv', strongflag:'0', chineses:hit.book.fhl, chap:String(chapter)});
      if (section) query.set('sec', section);
      segments.push({
        label,
        compact: Boolean(first && first === last),
        licensed: 'https://bible.fhl.net/gbdoc/new/read.php?' + query + '#' + chapter + ':' + (first || 1),
        simplified: `https://www.bible.com/zh-CN/bible/140/${hit.book.code}.${chapter}${section ? '.' + section : ''}`,
      });
    }
  }
  return segments;
}
