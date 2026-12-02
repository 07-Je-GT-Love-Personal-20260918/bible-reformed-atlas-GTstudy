"""Create the same-origin CUV reader data from the public-domain eBible VPL archive."""
import argparse
import json
import re
from collections import defaultdict
from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('archive', type=Path, help='cmn-cu89s_vpl.zip from eBible.org')
args = parser.parse_args()
root = Path(__file__).resolve().parent.parent
output = root / 'assets' / 'scripture-cuv'
output.mkdir(exist_ok=True)

codes = {'SOL':'SNG', 'EZE':'EZK', 'JOE':'JOL', 'NAH':'NAM', 'MAR':'MRK', 'JOH':'JHN',
         'PHI':'PHP', 'JAM':'JAS', '1JO':'1JN', '2JO':'2JN', '3JO':'3JN'}
format_row = re.compile(r'^(\w{3}) (\d+):(\d+(?:-\d+)?) (.+)$')
books = defaultdict(lambda: defaultdict(dict))
with ZipFile(args.archive) as archive:
    rows = archive.read('cmn-cu89s_vpl.txt').decode('utf-8-sig').splitlines()

for row in rows:
    parsed = format_row.fullmatch(row)
    if not parsed:
        raise ValueError(f'Unrecognized verse row: {row[:25]}')
    source_code, chapter, verse, text = parsed.groups()
    code = codes.get(source_code, source_code)
    if verse in books[code][chapter]:
        raise ValueError(f'Duplicate: {code} {chapter}:{verse}')
    books[code][chapter][verse] = text

canon = (root / 'assets' / 'scripture-references.js').read_text(encoding='utf-8')
counts = {code: int(chapters) for code, chapters in re.findall(r'^([A-Z0-9]{3})\|[^|]+\|(\d+)\|', canon, re.M)}
if books.keys() != counts.keys():
    raise ValueError('Archive and site must contain the same 66 canonical book codes')
for code, chapters in books.items():
    if set(map(int, chapters)) != set(range(1, counts[code] + 1)):
        raise ValueError(f'Incomplete chapter coverage: {code}')
    target = output / f'{code}.json'
    target.write_text(json.dumps(chapters, ensure_ascii=False, separators=(',', ':'))+'\n', encoding='utf-8')

(output / 'source.json').write_text(json.dumps({
    'id': 'cmn-cu89s', 'title': '新标点和合本（简体）', 'license': 'Public Domain',
    'source': 'https://ebible.org/bible/details.php?id=cmn-cu89s',
    'archive': 'https://ebible.org/Scriptures/cmn-cu89s_vpl.zip',
    'archiveSha256': sha256(args.archive.read_bytes()).hexdigest(),
    'books': {code: sum(len(verses) for verses in chapters.values()) for code, chapters in books.items()}
}, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
print(f'{len(books)} books, {len(rows)} verse records.')