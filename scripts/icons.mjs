const paths = {
  book:'M12 5c-3-2-6-2-9-1v14c3-1 6-1 9 1m0-14c3-2 6-2 9-1v14c-3-1-6-1-9 1m0-14v14',
  story:'M5 18h4a3 3 0 0 0 3-3v-6a3 3 0 0 1 3-3h4M6 15l-3 3 3 3m12-18 3 3-3 3',
  grid:'M3.5 3.5h7v7h-7zM13.5 3.5h7v7h-7zM3.5 13.5h7v7h-7zM13.5 13.5h7v7h-7z',
  compass:'M21 12a9 9 0 1 0-18 0 9 9 0 0 0 18 0Zm-5-4-2.5 5.5L8 16l2.5-5.5L16 8Z',
  crown:'M4 8l4.5 3L12 5l3.5 6L20 8l-2 11H6zM7 15h10',
  scales:'M12 4v16m-5 0h10M4 7h16m-13 0-4 7h8L7 7Zm10 0-4 7h8l-4-7Z',
  mark:'M6 4h12v16l-6-4-6 4z',
  notes:'M5 3.5h10.5l4 4V20H5zm10 0V8h4.5M8 12h8m-8 4h6',
  collapse:'m6 14 6-6 6 6',
  focus:'M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4m0-8a4 4 0 1 0-8 0 4 4 0 0 0 8 0Z',
  arrow:'M4 12h15m-6-6 6 6-6 6',
  search:'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Zm4.5-2 5 5',
};
export const icon = key => `<svg class="ui-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[key]}"/></svg>`;
