import {esc} from './study-shell.mjs';
import {icon} from './icons.mjs';

export const sections = [
  ['全景与读法', 'story', [
    ['overview.html','救赎主线'], ['reading-routes.html','跨卷研读路线'],
    ['reading-lab.html','圣约读经台'], ['preaching.html','从研经到讲道'],
  ]],
  ['地图与历史', 'compass', [
    ['geography.html','地理、历史与文化'], ['kings-chronicles.html','列王纪与历代志'],
    ['jesus-life.html','耶稣生平'], ['nt-history.html','使徒行传与新约历史'],
  ]],
  ['体裁与书卷比较', 'book', [
    ['pentateuch.html','摩西五经'], ['historical-books.html','旧约历史书'],
    ['wisdom-books.html','诗歌智慧书'], ['prophets.html','先知书'],
    ['gospels.html','四福音'], ['gospel-harmony.html','四福音合参'],
    ['epistles.html','新约书信'], ['book-relations.html','书卷关联与统计'],
  ]],
  ['教义、信条与背诵', 'mark', [
    ['doctrine.html','律法与救恩'], ['confessions.html','信经与三项联合信条'],
    ['creeds.html','三份信经净读与背诵'],
  ]],
  ['原书与其他资料', 'layers', [
    ['panorama.html','刘道顺《新旧约全景》'],
    ['books/index.html','66 卷逐卷精读索引'],
  ]],
];

export function siteDirectory(prefix = '', local = '') {
  return `<header class="home-directory"><details id="homeDirectory" data-base="${prefix}">
    <summary aria-label="全站目录" aria-controls="homeDirectoryPanel" title="全站目录">${icon('list')}</summary>
    <div class="home-directory-panel" id="homeDirectoryPanel">
      <nav class="directory-current" data-directory-current aria-label="当前板块" hidden></nav>
      <div class="directory-global-tools">
        <label for="allStudySearch">${icon('search')} <input type="search" id="allStudySearch" autocomplete="off" placeholder="找书卷、专题或小节" aria-label="搜索全站目录"></label>
      </div>
      <nav class="directory-results" data-directory-results aria-label="全站搜索结果" hidden></nav>
      <div class="directory-sections" data-directory-sections>
        <a href="${prefix}index.html#books">${icon('book')} 66 卷概览</a>${local}
        <nav data-directory-topics aria-label="全站专题">${sections.map(([title,kind,pages])=>`<details>
          <summary>${icon(kind)} ${esc(title)}</summary>
          <div class="directory-topic-links">${pages.map(([file,label])=>`<a href="${prefix}${file}">${esc(label)}</a>`).join('')}</div>
        </details>`).join('')}</nav>
        <details data-directory-every><summary>${icon('grid')} 完整页面索引</summary><div data-directory-every-list></div></details>
      </div>
    </div>
  </details></header>`;
}