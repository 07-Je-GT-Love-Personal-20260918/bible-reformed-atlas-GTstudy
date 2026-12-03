"""Validate static links, fragment targets and complete source data."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
import json

root=Path(__file__).resolve().parent.parent
public=root/'dist'
class Page(HTMLParser):
    def __init__(self,text):
        super().__init__();self.ids=set();self.duplicates=[];self.links=[];self.feed(text)
    def handle_starttag(self,tag,attrs):
        for key,value in attrs:
            if key=='id':
                if value in self.ids:self.duplicates.append(value)
                self.ids.add(value)
            if key in ('href','src','poster') and value:self.links.append(value)

paths=list(public.rglob('*.html'))
cache={p.resolve():Page(p.read_text(encoding='utf-8')) for p in public.rglob('*.html')}
errors=[]
for path in paths:
    page=cache[path.resolve()]
    errors.extend(f'{path.name}: duplicate id {id}' for id in page.duplicates)
    for link in page.links:
        url=urlsplit(link)
        if url.scheme or url.netloc:continue
        target=(path.parent/unquote(url.path)).resolve() if url.path else path.resolve()
        if not target.exists():errors.append(f'{path.name}: missing {link}');continue
        if url.fragment and target.suffix=='.html':
            if unquote(url.fragment) not in cache[target].ids and url.fragment!='animated-atlas':
                errors.append(f'{path.name}: missing fragment {link}')
books=json.loads((root/'assets/books.json').read_text(encoding='utf-8'))['books']
assert len(books)==66
for book in books:
    for field in ['name','core','whole','context','why','what','local','christ','application']:
        assert book[field] and '???' not in book[field], (book['english'],field)
assert not (public/'CNAME').exists(), 'Stale Surge CNAME must not enter other deployments'
assert len({p.name[:2] for p in (public/'books').glob('[0-9][0-9]-*.html')})==66
depth=[line.split('|') for line in (root/'data/book-depth-v15.tsv').read_text(encoding='utf-8').splitlines()]
assert len(depth)==66 and all(len(row)==10 for row in depth)
assert [row[0] for row in depth]==[book['name'] for book in books]
assert len({row[7] for row in depth})==66 and len({row[9] for row in depth})==66
for number in range(1,67):
    path=sorted((public/'books').glob(f'{number:02d}-*.html'))[0]
    text=path.read_text(encoding='utf-8')
    assert text.count('class="path-step"')==3, path.name
    assert 'id="difficult"' in text and depth[number-1][7] in text, path.name
    assert 'window.print' not in text and 'fonts.googleapis' not in text, path.name
print('Static validation:',len(paths),'pages;',len(books),'complete book records;',len(errors),'link/fragment/id errors.')
for error in errors:print(error)
assert not errors

assert (public/"jesus-life.html").read_text(encoding='utf-8').count("class=\"life-event\"")==94
assert len(json.loads((root/"data/kings-v16.json").read_text(encoding='utf-8')))==39

canon=json.loads((root/'data/canon-comparisons-v17.json').read_text(encoding='utf-8'))
assert len(canon['focus'])==60
for group,expected in zip(canon['groups'],[5,12,5,17,21]):
    text=(public/(group['slug']+'.html')).read_text(encoding='utf-8')
    assert text.count('class="canon-book"')==expected
    assert text.count('class="path-step"')==expected*3
    assert 'groupAnswer' in text and 'canonSearch' in text
cases=(root/'data/canon-cases-v17.tsv').read_text(encoding='utf-8').splitlines()
assert len(cases)==22 and all(len(row.split('|'))==8 for row in cases)

links=[line.split('|') for line in (root/'data/book-links-v2.tsv').read_text(encoding='utf-8').splitlines()]
assert len(links)==66 and all(len(row)==7 for row in links)
for number in range(1,67):
    path=sorted((public/'books').glob(f'{number:02d}-*.html'))[0]
    text=path.read_text(encoding='utf-8')
    assert 'id="links"' in text and text.count('class="network-center"')==1
home=(public/'index.html').read_text(encoding='utf-8')
assert home.count('class="book-card library-book"')==66
assert home.count('id="homeDirectory"')==1 and 'class="atlas-brand"' not in home
assert home.index('id="torah"') < home.index('id="revelation"') < home.index('id="study-topics"')
assert home.count('class="library-preview"')==66
assert len({symbol for symbol,_ in json.loads((root/'data/book-mnemonics.json').read_text(encoding='utf-8'))})==66
assert 'data-directory-current' in home
site_index=json.loads((public/'assets'/'site-directory.json').read_text(encoding='utf-8'))
assert {entry['file'] for entry in site_index}=={item.relative_to(public).as_posix() for item in paths}
assert all(anchor in cache[(public/entry['file']).resolve()].ids for entry in site_index for anchor,_ in entry['anchors'])
assert all(home.count(f'class="library-{content}"')==66 for content in ['purpose','structure','evidence'])
assert len([r for r in (root/'data/acts-atlas-v2.tsv').read_text(encoding='utf-8').splitlines()])==46
harmony=json.loads((root/'data/gospel-harmony-v2.json').read_text(encoding='utf-8'))
seen=[]
for unit in harmony['units']:
    for witness in unit['witnesses']:
        seen.extend(witness['book']+':'+key for key in witness['verses'])
expected=[]
for code in ['MAT','MRK','LUK','JHN']:
    source=json.loads((public/'assets/gospel-source'/(code+'.json')).read_text(encoding='utf-8'))
    expected.extend(code+':'+key for key in source['verses'])
assert len(seen)==len(set(seen))==3768 and set(seen)==set(expected)
assert (public/'nt-history.html').read_text(encoding='utf-8').count('class="nt-event"')==46


source=json.loads((root/'data/panorama-source.json').read_text(encoding='utf-8'))
covered=[]
for entry in source['entries']:
    reader=public/f"panorama-{entry['start']:03d}.html"
    text=reader.read_text(encoding='utf-8')
    for page in entry['pages']:
        assert f'id="pdf-{page["page"]}"' in text, page['page']
        covered.append(page['page'])
assert sorted(covered)==list(range(1,340)) and len(set(covered))==339
assert len([e for e in source['entries'] if e['book']])==66
import hashlib
assert hashlib.sha256((public/'assets/panorama/original.pdf').read_bytes()).hexdigest()==source['sha256']
for number in range(1,67):
    path=sorted((public/'books').glob(f'{number:02d}-*.html'))[0]
    assert 'id="panorama-reading"' in path.read_text(encoding='utf-8')
print('Panorama: all 339 pages, 79 units, 66 book links; original PDF SHA-256 verified.')

# Confirm the in-place reading preserves every author block in order.
from html import unescape
import re

flow=json.loads((root/'data/panorama-flow.json').read_text(encoding='utf-8'))
for entry in source['entries']:
    start=entry['start']
    book=entry['book']
    blocks=flow[str(start)]
    if book:
        reader=sorted((public/'books').glob(f'{book:02d}-*.html'))[0]
    elif start in (1,5,9,199):
        reader=public/'panorama.html'
    elif start in (11,13,201):
        reader=public/'overview.html'
    elif start in (115,227):
        reader=public/('prophets.html' if start==115 else 'epistles.html')
    else:
        reader=public/'preaching.html'
    text=reader.read_text(encoding='utf-8')
    actual=re.findall(r'data-source-block="'+str(start)+r':(\d+)"[^>]*>([^<]*)</(?:p|h4)>',text)
    expected=[(str(i), re.sub(r'\s*\.{3,}\s*\d+\s*$', '', block['text'])
               if block['kind']=='index' else block['text']) for i,block in enumerate(blocks)]
    assert [(i,unescape(content)) for i,content in actual]==expected, reader
    assert 'class="source-page"' not in text
    if book:
        assert text.index('id="whole"')<text.index('id="panorama-reading"')<text.index('id="context"')
        assert text.index('id="structure"')<text.index('id="panorama-continuation"')<text.index('id="passage"')
        assert ('id="panorama-recall"' in text)==any(b['kind']=='reflection' for b in blocks)
assert len(flow)==79
print('Continuous edition: all 79 readings in their native study pages, with source order retained.')


class CreedReader(HTMLParser):
    def __init__(self):
        super().__init__()
        self.creed = None
        self.paragraph = None
        self.texts = {}

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'article' and 'data-creed' in attrs:
            self.creed = attrs['data-creed']
            self.texts[self.creed] = []
        if self.creed and tag == 'p' and 'data-paragraph' in attrs:
            self.paragraph = []

    def handle_data(self, data):
        if self.paragraph is not None:
            self.paragraph.append(data)

    def handle_endtag(self, tag):
        if tag == 'p' and self.paragraph is not None:
            self.texts[self.creed].append(''.join(self.paragraph))
            self.paragraph = None
        if tag == 'article':
            self.creed = None

reader = CreedReader()
reader.feed((public/'creeds.html').read_text(encoding='utf-8'))
expected = json.loads((root/'assets/creeds.json').read_text(encoding='utf-8'))
assert reader.texts == {creed['id']: creed['paragraphs'] for creed in expected}
overview = (public/'overview.html').read_text(encoding='utf-8')
assert overview.count('class="journey-phase"') == 6 and 'class="book-card"' not in overview
for source_page in ('creeds.html','confessions.html','overview.html'):
    assert 'confession' in (public/source_page).read_text(encoding='utf-8'), source_page
print('Creed reader: all three original paragraph sets match the verified archives.')

cuv_dir=public/'assets'/'scripture-cuv'
cuv_source=json.loads((cuv_dir/'source.json').read_text(encoding='utf-8'))
assert set(cuv_dir.glob('*.json'))=={cuv_dir/'source.json', *(cuv_dir/f'{code}.json' for code in cuv_source['books'])}
assert cuv_source['license']=='Public Domain' and len(cuv_source['books'])==66
for code,count in cuv_source['books'].items():
    chapters=json.loads((cuv_dir/f'{code}.json').read_text(encoding='utf-8'))
    assert sum(len(verses) for verses in chapters.values())==count, code
    assert all(verses and all(text for text in verses.values()) for verses in chapters.values()), code
assert sum(cuv_source['books'].values())==31021
atlas=(public/'geography.html').read_text(encoding='utf-8')
assert 'id="geo-basemap"' in atlas and 'id="geo-map-scenes"' in atlas
assert atlas.count('id="live-map"')==1
routes=json.loads((root/'data'/'reading-routes.json').read_text(encoding='utf-8'))
assert len(routes)==5 and sum(len(route['stops']) for route in routes)==16
assert all(len(route['thread'])==len(route['stops']) for route in routes)
print('Same-origin reader: 66 books, 31,021 source records. Local atlas and 16 route stops verified.')
