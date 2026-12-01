import {icon} from './icons.mjs';

export function v2nav(prefix = '', page = 'index.html') {
  const section = page.startsWith('books/') || page === 'index.html' ? 'library'
    : ['overview.html','study.html'].includes(page) ? 'story'
    : page === 'creeds.html' || page === 'confessions.html' ? 'creeds'
    : 'topics';
  const nav = [
    ['story','overview.html','救赎主线','story'],
    ['library','index.html#books','66 卷','book'],
    ['topics','study-paths.html','专题','grid'],
    ['creeds','creeds.html','信经','mark'],
  ];
  return `<header class="atlas-header"><a class="atlas-brand" href="${prefix}index.html"><span class="brand-symbol">${icon('book')}</span><span>圣经研读<span class="brand-sub">GTstudy</span></span></a>
  <nav class="atlas-navigation" aria-label="全站主导航">${nav.map(([key,href,label,image])=>`<a href="${prefix}${href}"${key===section?' aria-current="page"':''}>${icon(image)}<span>${label}</span></a>`).join('')}</nav>
  <div class="atlas-header-tools">
  <button type="button" id="atlasHeaderHide" title="收起顶部导航" aria-label="收起顶部导航">${icon('collapse')}</button>
  <button type="button" id="atlasFocus" aria-pressed="false" title="专注阅读" aria-label="切换专注阅读">${icon('focus')}</button>
  <button type="button" id="atlasNotes" title="主题与笔记" aria-label="主题与笔记">${icon('notes')}</button></div></header>`;
}
